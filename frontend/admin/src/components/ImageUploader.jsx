import { useState, useRef, useCallback } from 'react';
import { Upload, X, Check, AlertCircle } from './Icons';

/**
 * ImageUploader — production-ready drag-and-drop file upload component.
 *
 * Props:
 *   label         {string}    Field label
 *   multiple      {boolean}   Allow multiple files (default false)
 *   maxFiles      {number}    Max files (default 1, or 10 if multiple)
 *   maxSizeMB     {number}    Max size per file in MB (default 5)
 *   accept        {string[]}  Accepted MIME types (default jpg/jpeg/png/webp)
 *   value         {string[]}  Currently saved image URLs (for preview)
 *   onChange      {function}  Called with File[] when files are selected
 *   onRemoveUrl   {function}  Called with index when an existing URL is removed
 *   uploading     {boolean}   Show progress bar
 *   progress      {number}    Upload progress 0-100
 */

const ACCEPTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const ACCEPTED_EXT   = '.jpg,.jpeg,.png,.webp';

export default function ImageUploader({
  label = 'Upload Image',
  multiple = false,
  maxFiles = null,
  maxSizeMB = 5,
  value = [],      // existing image URLs saved in DB
  onChange,        // (files: File[]) => void
  onRemoveUrl,     // (index: number) => void
  uploading = false,
  progress = 0,
  className = '',
}) {
  const [dragOver,      setDragOver]      = useState(false);
  const [previews,      setPreviews]      = useState([]);   // local File previews
  const [errors,        setErrors]        = useState([]);
  const inputRef = useRef(null);

  const effectiveMax = maxFiles ?? (multiple ? 10 : 1);

  // ── Validation ──────────────────────────────────────────────────────────────
  const validate = useCallback((files) => {
    const valid = [];
    const errs  = [];

    Array.from(files).forEach((file) => {
      if (!ACCEPTED_TYPES.includes(file.type)) {
        errs.push(`"${file.name}" — unsupported format. Use JPG, PNG, or WebP.`);
        return;
      }
      if (file.size > maxSizeMB * 1024 * 1024) {
        errs.push(`"${file.name}" exceeds ${maxSizeMB} MB limit.`);
        return;
      }
      valid.push(file);
    });

    const totalAfterAdd = previews.length + value.length + valid.length;
    if (totalAfterAdd > effectiveMax) {
      errs.push(`Maximum ${effectiveMax} image${effectiveMax > 1 ? 's' : ''} allowed.`);
      const allowed = effectiveMax - previews.length - value.length;
      return { valid: valid.slice(0, Math.max(0, allowed)), errs };
    }

    return { valid, errs };
  }, [previews.length, value.length, effectiveMax, maxSizeMB]);

  // ── Process selected files ──────────────────────────────────────────────────
  const processFiles = useCallback((files) => {
    const { valid, errs } = validate(files);
    setErrors(errs);

    if (valid.length === 0) return;

    // Generate local preview URLs
    const newPreviews = valid.map((file) => ({
      file,
      url: URL.createObjectURL(file),
      name: file.name,
    }));

    const updated = multiple ? [...previews, ...newPreviews] : newPreviews.slice(0, 1);
    setPreviews(updated);
    onChange?.(updated.map((p) => p.file));
  }, [multiple, previews, onChange, validate]);

  // ── Drag handlers ───────────────────────────────────────────────────────────
  const handleDragOver  = (e) => { e.preventDefault(); setDragOver(true);  };
  const handleDragLeave = ()  => setDragOver(false);
  const handleDrop      = (e) => {
    e.preventDefault();
    setDragOver(false);
    processFiles(e.dataTransfer.files);
  };

  // ── Click to browse ──────────────────────────────────────────────────────────
  const handleClick  = () => inputRef.current?.click();
  const handleChange = (e) => processFiles(e.target.files);

  // ── Remove local preview ─────────────────────────────────────────────────────
  const removePreview = (idx) => {
    const updated = previews.filter((_, i) => i !== idx);
    setPreviews(updated);
    onChange?.(updated.map((p) => p.file));
    setErrors([]);
  };

  const hasContent = value.length > 0 || previews.length > 0;
  const canAddMore  = (value.length + previews.length) < effectiveMax;

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      {/* Label */}
      <label className="text-[9px] uppercase tracking-wider text-stone-grey font-semibold">
        {label}
        {effectiveMax > 1 && (
          <span className="ml-1 text-stone-grey/60 normal-case tracking-normal font-normal">
            (up to {effectiveMax})
          </span>
        )}
      </label>

      {/* Existing URL previews */}
      {value.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {value.map((url, idx) => (
            <div key={idx} className="relative w-20 h-20 rounded-xl overflow-hidden border border-gray-200 dark:border-warm-white/10 group">
              <img src={url} alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => onRemoveUrl?.(idx)}
                  className="w-7 h-7 rounded-full bg-red-500/90 text-white flex items-center justify-center hover:bg-red-600 transition-colors"
                  aria-label="Remove image"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <span className="absolute bottom-0 left-0 right-0 text-[8px] text-white bg-black/60 px-1 py-0.5 text-center truncate">
                Saved
              </span>
            </div>
          ))}
        </div>
      )}

      {/* New file previews */}
      {previews.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {previews.map((p, idx) => (
            <div key={idx} className="relative w-20 h-20 rounded-xl overflow-hidden border border-soft-gold/40 group">
              <img src={p.url} alt={p.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => removePreview(idx)}
                  className="w-7 h-7 rounded-full bg-red-500/90 text-white flex items-center justify-center hover:bg-red-600 transition-colors"
                  aria-label="Remove image"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <span className="absolute bottom-0 left-0 right-0 text-[8px] text-white bg-soft-gold/80 px-1 py-0.5 text-center truncate">
                Ready
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Upload progress */}
      {uploading && (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-[10px] text-stone-grey">
            <span>Uploading to Cloudinary…</span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 w-full bg-gray-200 dark:bg-warm-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-soft-gold rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Drop zone — only show when more images can be added */}
      {canAddMore && (
        <div
          role="button"
          tabIndex={0}
          aria-label="Upload image — click or drag and drop"
          onClick={handleClick}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onKeyDown={(e) => e.key === 'Enter' && handleClick()}
          className={`
            relative flex flex-col items-center justify-center gap-3 p-6 rounded-2xl
            border-2 border-dashed cursor-pointer select-none transition-all duration-300
            focus:outline-none focus-visible:ring-2 focus-visible:ring-soft-gold
            ${dragOver
              ? 'border-soft-gold bg-soft-gold/5 scale-[1.01]'
              : 'border-gray-300/50 dark:border-warm-white/15 hover:border-soft-gold/50 hover:bg-soft-gold/[0.03]'
            }
          `}
        >
          <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-300 ${
            dragOver ? 'bg-soft-gold/20 text-soft-gold' : 'bg-gray-100 dark:bg-warm-white/5 text-stone-grey'
          }`}>
            <Upload className="w-5 h-5" />
          </div>

          <div className="text-center">
            <p className="font-semibold text-charcoal dark:text-warm-white text-xs mb-1">
              {dragOver ? 'Drop to upload' : hasContent ? 'Add more images' : 'Click or drag & drop'}
            </p>
            <p className="text-[10px] text-stone-grey">
              JPG, PNG, WebP · Max {maxSizeMB} MB{effectiveMax > 1 ? ` · Up to ${effectiveMax} files` : ''}
            </p>
            <p className="text-[10px] text-stone-grey mt-0.5">
              Works on mobile — tap to open camera or photo library
            </p>
          </div>

          {/* Hidden native input */}
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED_EXT}
            multiple={multiple}
            onChange={handleChange}
            className="sr-only"
            aria-hidden="true"
          />
        </div>
      )}

      {/* Validation errors */}
      {errors.length > 0 && (
        <div className="flex flex-col gap-1">
          {errors.map((err, i) => (
            <div key={i} className="flex items-start gap-2 px-3 py-2 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-500/20">
              <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />
              <span className="text-[10px] text-red-600 dark:text-red-400 font-medium">{err}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
