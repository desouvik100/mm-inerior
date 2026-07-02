import React, { useState, useEffect } from 'react';
import api from '../lib/axios';
import { Plus, Trash, X, Upload, Sparkles } from '../components/Icons';
import ImageUploader from '../components/ImageUploader';

const CATEGORIES = [
  { id: 'false-ceiling', label: 'False Ceiling' },
  { id: 'modular-kitchen', label: 'Modular Kitchen' },
  { id: 'wardrobe-design', label: 'Wardrobes' },
  { id: 'pvc-panel', label: 'PVC Panel' },
  { id: 'wallpaper', label: 'Wallpaper' },
  { id: 'tv-unit', label: 'TV Unit' },
  { id: 'bedroom', label: 'Bedroom' },
  { id: 'living-room', label: 'Living Room' },
  { id: 'office', label: 'Office' }
];

export default function Gallery() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('all');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Form State
  const [formData, setFormData] = useState({
    category: 'living-room',
    alt: ''
  });

  useEffect(() => {
    loadGallery();
  }, []);

  const loadGallery = async () => {
    try {
      const data = await api.get('/gallery').then(r => r.data);
      setItems(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCloseDrawer = async () => {
    setIsDrawerOpen(false);
    await loadGallery();
  };

  const handleOpenAdd = () => {
    setFormData({
      category: 'living-room',
      alt: ''
    });
    setSelectedFiles([]);
    setUploadProgress(0);
    setIsDrawerOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this image from visual library?')) return;
    try {
      await api.delete(`/gallery/${id}`);
      setItems(prev => prev.filter(item => item._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selectedFiles.length === 0) return;
    setSubmitting(true);
    setUploadProgress(0);
    try {
      for (const file of selectedFiles) {
        const fd = new FormData();
        fd.append('images', file);
        fd.append('category', formData.category);
        fd.append('alt', formData.alt || formData.category.replace('-', ' '));
        const res = await api.post('/gallery', fd, {
          // Do NOT set Content-Type manually — axios sets it automatically with
          // the correct multipart boundary. Overriding it strips the boundary
          // and breaks multer's file parsing on the server.
          onUploadProgress: (e) => setUploadProgress(Math.round((e.loaded * 100) / e.total)),
        });
        // res.data is an array of created items
        const created = Array.isArray(res.data) ? res.data : [res.data];
        setItems(prev => [...prev, ...created]);
        console.log('✓ Frontend cache updated: Gallery items published successfully.');
      }
      await handleCloseDrawer();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredItems = filter === 'all'
    ? items
    : items.filter(item => item.category === filter);

  return (
    <div className="flex flex-col gap-8 font-sans">
      {/* Control bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Filters */}
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-xl text-[10px] uppercase tracking-widest border transition-all duration-300 font-semibold ${
              filter === 'all'
                ? 'bg-soft-gold text-matte-black border-soft-gold shadow-[0_4px_10px_rgba(212,175,55,0.15)]'
                : 'bg-transparent text-stone-grey border-gray-200 dark:border-warm-white/10 hover:text-charcoal dark:hover:text-warm-white hover:bg-black/5 dark:hover:bg-warm-white/5'
            }`}
          >
            All Spaces
          </button>
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setFilter(cat.id)}
              className={`px-4 py-2 rounded-xl text-[10px] uppercase tracking-widest border transition-all duration-300 font-semibold ${
                filter === cat.id
                  ? 'bg-soft-gold text-matte-black border-soft-gold shadow-[0_4px_10px_rgba(212,175,55,0.15)]'
                  : 'bg-transparent text-stone-grey border-gray-200 dark:border-warm-white/10 hover:text-charcoal dark:hover:text-warm-white hover:bg-black/5 dark:hover:bg-warm-white/5'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Add Trigger */}
        <button
          onClick={handleOpenAdd}
          className="px-5 py-2.5 rounded-xl bg-soft-gold hover:bg-soft-gold-hover text-matte-black text-xs uppercase tracking-widest font-bold flex items-center gap-2 shrink-0 transform active:scale-95 transition-all shadow-[0_4px_12px_rgba(212,175,55,0.2)]"
        >
          <Plus className="w-4 h-4" />
          <span>Upload Asset</span>
        </button>
      </div>

      {/* Grid gallery */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
        {filteredItems.map((item) => (
          <div key={item._id} className="glass-card aspect-square overflow-hidden border border-gray-200/50 dark:border-warm-white/10 group relative">
            <img src={item.imageUrl} alt={item.alt} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-4 z-10">
              <span className="text-[9px] uppercase tracking-widest text-soft-gold font-sans font-semibold">
                {item.category.replace('-', ' ')}
              </span>
              <button
                onClick={() => handleDelete(item._id)}
                className="w-8 h-8 rounded-xl bg-red-950/80 border border-red-500/20 text-red-400 flex items-center justify-center self-end hover:bg-red-950 transition-colors"
                aria-label="Delete image"
              >
                <Trash className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
        {filteredItems.length === 0 && (
          <div className="col-span-full text-center py-20 text-stone-grey font-light">
            No visual assets in this category.
          </div>
        )}
      </div>

      {/* Upload Drawer */}
      {isDrawerOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 flex justify-end">
          <div className="flex-grow" onClick={handleCloseDrawer} />
          <div className="w-full max-w-xl bg-[#FDFBF7] dark:bg-luxury-black border-l border-gray-200/50 dark:border-warm-white/10 p-8 overflow-y-auto flex flex-col gap-6 animate-slideLeft text-charcoal dark:text-warm-white transition-colors duration-300">
            <div className="flex items-center justify-between border-b border-gray-200/60 dark:border-warm-white/10 pb-4">
              <h3 className="font-serif text-xl text-soft-gold font-semibold">Upload Design Asset</h3>
              <button onClick={handleCloseDrawer} className="text-stone-grey hover:text-charcoal dark:hover:text-warm-white">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5 text-xs">
              <ImageUploader
                label="Gallery Images"
                multiple={true}
                maxFiles={10}
                onChange={(files) => setSelectedFiles(files)}
                uploading={submitting}
                progress={uploadProgress}
              />

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] uppercase tracking-wider text-stone-grey font-semibold">Space Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 transition-colors duration-300"
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.label}</option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] uppercase tracking-wider text-stone-grey font-semibold">Alt Label Description</label>
                  <input
                    type="text"
                    value={formData.alt}
                    onChange={(e) => setFormData({ ...formData, alt: e.target.value })}
                    placeholder="e.g. Living room gold paneling view"
                    className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 transition-colors duration-300"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || selectedFiles.length === 0}
                className="w-full mt-4 py-3 bg-soft-gold hover:bg-soft-gold-hover disabled:bg-stone-grey text-matte-black rounded-xl text-xs uppercase tracking-widest font-bold flex items-center justify-center gap-2 shadow-[0_4px_12px_rgba(212,175,55,0.25)] transition-all"
              >
                {submitting ? 'Uploading...' : 'Publish Asset'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
