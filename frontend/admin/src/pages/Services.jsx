import React, { useState, useEffect } from 'react';
import api from '../lib/axios';
import { Plus, Edit, Trash, X, Check, Sparkles } from '../components/Icons';
import ImageUploader from '../components/ImageUploader';

export default function Services() {
  const [services, setServices] = useState([]);
  const [editingService, setEditingService] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [heroBannerFiles, setHeroBannerFiles] = useState([]);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    category: 'living-room',
    shortDescription: '',
    fullDescription: '',
    pricingRange: '',
    benefitsText: '', // split by line
    heroBanner: ''
  });

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    try {
      const res = await api.get('/services/admin');
      setServices(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenAdd = () => {
    setEditingService(null);
    setHeroBannerFiles([]);
    setUploadProgress(0);
    setFormData({
      title: '',
      category: 'living-room',
      shortDescription: '',
      fullDescription: '',
      pricingRange: '',
      benefitsText: '',
      heroBanner: ''
    });
    setIsDrawerOpen(true);
  };

  const handleOpenEdit = (service) => {
    setEditingService(service);
    setHeroBannerFiles([]);
    setUploadProgress(0);
    setFormData({
      title: service.title,
      category: service.category,
      shortDescription: service.shortDescription,
      fullDescription: service.fullDescription,
      pricingRange: service.pricingRange || '',
      benefitsText: service.benefits ? service.benefits.join('\n') : '',
      heroBanner: service.heroBanner || ''
    });
    setIsDrawerOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Confirm delete this service specialization?')) return;
    try {
      await api.delete(`/services/${id}`);
      setServices(prev => prev.filter(s => s._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.shortDescription) return;
    setSubmitting(true);
    setUploadProgress(0);

    const slug = formData.title
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '');

    const data = new FormData();
    data.append('title', formData.title);
    data.append('slug', slug);
    data.append('category', formData.category);
    data.append('shortDescription', formData.shortDescription);
    data.append('fullDescription', formData.fullDescription);
    data.append('pricingRange', formData.pricingRange);
    data.append('benefits', JSON.stringify(formData.benefitsText.split('\n').filter(Boolean)));
    if (heroBannerFiles[0]) {
      data.append('heroBanner', heroBannerFiles[0]);
    }

    const config = {
      // No Content-Type override — axios sets multipart boundary automatically
      onUploadProgress: (e) => setUploadProgress(Math.round((e.loaded * 100) / e.total)),
    };

    try {
      if (editingService) {
        const res = await api.put(`/services/${editingService._id}`, data, config);
        setServices(prev => prev.map(s => s._id === editingService._id ? res.data : s));
        console.log('✓ Frontend cache updated: Service updated successfully.');
      } else {
        const res = await api.post('/services', data, config);
        setServices(prev => [...prev, res.data]);
        console.log('✓ Frontend cache updated: Service created successfully.');
      }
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
      {/* Upper Control Bar */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-stone-grey text-xs">Catalog configuration for false ceilings, modular kitchens, wardrobes etc.</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="px-5 py-2.5 rounded-xl bg-soft-gold hover:bg-soft-gold-hover text-matte-black text-xs uppercase tracking-widest font-bold flex items-center gap-2 transform active:scale-95 transition-all shadow-[0_4px_12px_rgba(212,175,55,0.2)]"
        >
          <Plus className="w-4 h-4" />
          <span>Add Service</span>
        </button>
      </div>

      {/* Services List Table */}
      <div className="glass-card p-8 flex flex-col gap-6">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-xs font-light text-stone-grey border-collapse">
            <thead>
              <tr className="border-b border-warm-white/10 text-stone-grey uppercase tracking-widest text-[9px] font-semibold">
                <th className="py-4 px-2">Preview</th>
                <th className="py-4 px-2">Service Title</th>
                <th className="py-4 px-2">Category Badge</th>
                <th className="py-4 px-2">Estimate Price</th>
                <th className="py-4 px-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {services.map((service) => (
                <tr key={service._id} className="border-b border-warm-white/5 hover:bg-warm-white/5 transition-colors">
                  <td className="py-4 px-2">
                    <img 
                      src={service.heroBanner} 
                      alt={service.title} 
                      className="w-12 h-8 rounded object-cover border border-warm-white/10"
                    />
                  </td>
                  <td className="py-4 px-2">
                    <p className="font-semibold text-warm-white">{service.title}</p>
                    <p className="text-[10px] text-stone-grey truncate max-w-[250px]">{service.shortDescription}</p>
                  </td>
                  <td className="py-4 px-2 uppercase tracking-wider text-[9px] text-warm-white font-medium">
                    {service.category.replace('-', ' ')}
                  </td>
                  <td className="py-4 px-2 text-[10px]">
                    {service.pricingRange || 'Custom quote'}
                  </td>
                  <td className="py-4 px-2 text-right">
                    <div className="flex items-center justify-end gap-3">
                      <button 
                        onClick={() => handleOpenEdit(service)}
                        className="text-stone-grey hover:text-soft-gold p-1"
                        aria-label="Edit service"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(service._id)}
                        className="text-stone-grey hover:text-red-400 p-1"
                        aria-label="Delete service"
                      >
                        <Trash className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {services.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-stone-grey font-light">
                    No services in catalog.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-out Add/Edit Drawer overlay */}
      {isDrawerOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 flex justify-end">
          {/* Drawer backdrop close */}
          <div className="flex-grow" onClick={() => setIsDrawerOpen(false)} />
          
          {/* Drawer Body container */}
          <div className="w-full max-w-xl bg-[#FDFBF7] dark:bg-luxury-black border-l border-gray-200/50 dark:border-warm-white/10 p-8 overflow-y-auto flex flex-col gap-6 animate-slideLeft text-charcoal dark:text-warm-white transition-colors duration-300">
            <div className="flex items-center justify-between border-b border-gray-200/60 dark:border-warm-white/10 pb-4">
              <h3 className="font-serif text-xl text-soft-gold font-semibold">
                {editingService ? 'Modify Service Specialized' : 'Register New Specialization'}
              </h3>
              <button onClick={() => setIsDrawerOpen(false)} className="text-stone-grey hover:text-charcoal dark:hover:text-warm-white">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] uppercase tracking-wider text-stone-grey font-semibold">Service Title *</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. Wardrobe Design"
                    className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 transition-colors duration-300"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] uppercase tracking-wider text-stone-grey font-semibold">Category Type</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 transition-colors duration-300"
                  >
                    <option value="false-ceiling">False Ceiling</option>
                    <option value="modular-kitchen">Modular Kitchen</option>
                    <option value="wardrobe-design">Wardrobes</option>
                    <option value="pvc-panel">PVC Panel</option>
                    <option value="wallpaper">Wallpaper</option>
                    <option value="tv-unit">TV Unit</option>
                    <option value="bedroom">Bedroom</option>
                    <option value="living-room">Living Room</option>
                    <option value="office">Office</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] uppercase tracking-wider text-stone-grey font-semibold">Short Subtitle Description *</label>
                <input
                  type="text"
                  required
                  value={formData.shortDescription}
                  onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                  placeholder="e.g. Sculpted panels and cove lighting modules"
                  className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 transition-colors duration-300"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] uppercase tracking-wider text-stone-grey font-semibold">Full Concepts Narrative Details</label>
                <textarea
                  rows={4}
                  value={formData.fullDescription}
                  onChange={(e) => setFormData({ ...formData, fullDescription: e.target.value })}
                  placeholder="Write full detailed paragraphs about layout concepts..."
                  className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl p-4 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 resize-none transition-colors duration-300"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] uppercase tracking-wider text-stone-grey font-semibold">Standard Budgeting Range</label>
                <input
                  type="text"
                  value={formData.pricingRange}
                  onChange={(e) => setFormData({ ...formData, pricingRange: e.target.value })}
                  placeholder="e.g. INR 12 - 25 per sq. ft."
                  className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 transition-colors duration-300"
                />
              </div>

              <ImageUploader
                label="Hero Banner Image"
                multiple={false}
                maxFiles={1}
                value={formData.heroBanner ? [formData.heroBanner] : []}
                onChange={(files) => setHeroBannerFiles(files)}
                onRemoveUrl={() => setFormData({ ...formData, heroBanner: '' })}
                uploading={submitting}
                progress={uploadProgress}
              />

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] uppercase tracking-wider text-stone-grey font-semibold">Benefits Checkmarks (one per line)</label>
                <textarea
                  rows={3}
                  value={formData.benefitsText}
                  onChange={(e) => setFormData({ ...formData, benefitsText: e.target.value })}
                  placeholder="Waterproof BWR plywood cores&#10;Motion-sensing vertical LED lines"
                  className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl p-4 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 resize-none transition-colors duration-300"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full mt-4 py-3 bg-soft-gold hover:bg-soft-gold-hover disabled:bg-stone-grey text-matte-black rounded-xl text-xs uppercase tracking-widest font-bold flex items-center justify-center gap-2 shadow-[0_4px_12px_rgba(212,175,55,0.25)] transition-all"
              >
                {submitting ? 'Updating...' : editingService ? 'Update Specialty' : 'Confirm Specialty'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
