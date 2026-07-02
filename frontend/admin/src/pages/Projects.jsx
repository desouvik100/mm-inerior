import React, { useState, useEffect } from 'react';
import api from '../lib/axios';
import { Plus, Trash, X, ArrowRight, Sparkles } from '../components/Icons';
import ImageUploader from '../components/ImageUploader';

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    budgetRange: '',
    timeline: '',
  });

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const res = await api.get('/projects');
      setProjects(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenAdd = () => {
    setFormData({
      title: '',
      description: '',
      location: '',
      budgetRange: '',
      timeline: '',
    });
    setThumbnailFile(null);
    setUploadProgress(0);
    setIsDrawerOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this case study from portfolio?')) return;
    try {
      await api.delete(`/projects/${id}`);
      setProjects(prev => prev.filter(p => p._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.description) return;
    setSubmitting(true);
    setUploadProgress(0);
    try {
      const fd = new FormData();
      fd.append('title', formData.title);
      fd.append('description', formData.description);
      fd.append('location', formData.location);
      fd.append('budgetRange', formData.budgetRange);
      fd.append('timeline', formData.timeline);
      if (thumbnailFile) {
        fd.append('thumbnail', thumbnailFile);
      }
      const res = await api.post('/projects', fd, {
        // No Content-Type override — axios sets multipart boundary automatically
        onUploadProgress: (evt) => {
          if (evt.total) {
            setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
          }
        },
      });
      const added = res.data;
      setProjects(prev => [...prev, added]);
      console.log('✓ Frontend cache updated: Project added successfully.');
      setIsDrawerOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="flex flex-col gap-8 font-sans">
      {/* Control Bar */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-stone-grey text-xs">Manage client-facing portfolio case studies with timeline and budget metrics.</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="px-5 py-2.5 rounded-xl bg-soft-gold hover:bg-soft-gold-hover text-matte-black text-xs uppercase tracking-widest font-bold flex items-center gap-2 transform active:scale-95 transition-all shadow-[0_4px_12px_rgba(212,175,55,0.2)]"
        >
          <Plus className="w-4 h-4" />
          <span>Add Case Study</span>
        </button>
      </div>

      {/* Projects list */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {projects.map((project) => (
          <div key={project._id} className="glass-card overflow-hidden flex flex-col justify-between border border-gray-200/60 dark:border-warm-white/10 group">
            <div className="relative h-48 border-b border-gray-200/60 dark:border-warm-white/10 overflow-hidden">
              <img src={project.thumbnail} alt={project.title} className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500" />
              <button
                onClick={() => handleDelete(project._id)}
                className="absolute top-4 right-4 z-10 w-8 h-8 rounded-xl bg-white/85 dark:bg-matte-black/80 hover:bg-red-50 dark:hover:bg-red-950 border border-gray-200 dark:border-warm-white/15 hover:border-red-500/20 text-stone-grey hover:text-red-500 flex items-center justify-center transition-all"
                aria-label="Delete project"
              >
                <Trash className="w-4 h-4" />
              </button>
            </div>
            
            <div className="p-6 flex flex-col gap-4 flex-grow justify-between">
              <div>
                <h3 className="font-serif text-lg text-charcoal dark:text-warm-white mb-2 font-semibold">{project.title}</h3>
                <p className="text-stone-grey text-xs leading-relaxed line-clamp-3">{project.description}</p>
              </div>

              <div className="pt-4 border-t border-gray-200/50 dark:border-warm-white/5 grid grid-cols-3 gap-2 text-[10px]">
                <div>
                  <span className="text-stone-grey block">Location</span>
                  <span className="text-charcoal dark:text-warm-white font-medium truncate block">{project.location.split(',')[0]}</span>
                </div>
                <div>
                  <span className="text-stone-grey block">Timeline</span>
                  <span className="text-charcoal dark:text-warm-white font-medium">{project.timeline}</span>
                </div>
                <div>
                  <span className="text-stone-grey block">Budget</span>
                  <span className="text-charcoal dark:text-warm-white font-medium truncate block">{project.budgetRange.replace('INR ', '')}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Drawer */}
      {isDrawerOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 flex justify-end">
          <div className="flex-grow" onClick={() => setIsDrawerOpen(false)} />
          <div className="w-full max-w-xl bg-[#FDFBF7] dark:bg-luxury-black border-l border-gray-200/50 dark:border-warm-white/10 p-8 overflow-y-auto flex flex-col gap-6 animate-slideLeft text-charcoal dark:text-warm-white transition-colors duration-300">
            <div className="flex items-center justify-between border-b border-gray-200/60 dark:border-warm-white/10 pb-4">
              <h3 className="font-serif text-xl text-soft-gold font-semibold">Register Portfolio Project</h3>
              <button onClick={() => setIsDrawerOpen(false)} className="text-stone-grey hover:text-charcoal dark:hover:text-warm-white">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5 text-xs">
              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] uppercase tracking-wider text-stone-grey font-semibold">Project Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. DLF Gilded Residence"
                  className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 transition-colors duration-300"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] uppercase tracking-wider text-stone-grey font-semibold">Narrative Overview *</label>
                <textarea
                  rows={4}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe the styling, wood types, stone matching, linear layouts..."
                  className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl p-4 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 resize-none transition-colors duration-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] uppercase tracking-wider text-stone-grey font-semibold">Detailed Location *</label>
                  <input
                    type="text"
                    required
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g. Golf Course Road, Gurugram"
                    className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 transition-colors duration-300"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] uppercase tracking-wider text-stone-grey font-semibold">Budget Range *</label>
                  <input
                    type="text"
                    required
                    value={formData.budgetRange}
                    onChange={(e) => setFormData({ ...formData, budgetRange: e.target.value })}
                    placeholder="e.g. INR 45 Lakhs"
                    className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 transition-colors duration-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] uppercase tracking-wider text-stone-grey font-semibold">Timeline Duration *</label>
                  <input
                    type="text"
                    required
                    value={formData.timeline}
                    onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}
                    placeholder="e.g. 4 Months"
                    className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 transition-colors duration-300"
                  />
                </div>
              </div>

              <ImageUploader
                label="Project Thumbnail"
                multiple={false}
                maxFiles={1}
                onChange={(files) => setThumbnailFile(files[0] || null)}
                uploading={submitting}
                progress={uploadProgress}
              />

              <button
                type="submit"
                disabled={submitting}
                className="w-full mt-4 py-3 bg-soft-gold hover:bg-soft-gold-hover disabled:bg-stone-grey text-matte-black rounded-xl text-xs uppercase tracking-widest font-bold flex items-center justify-center gap-2 shadow-[0_4px_12px_rgba(212,175,55,0.25)] transition-all"
              >
                {submitting ? 'Creating project...' : 'Add to Portfolio'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
