import React, { useState, useEffect } from 'react';
import api from '../lib/axios';
import { Plus, X, Star, Check } from '../components/Icons';
import ImageUploader from '../components/ImageUploader';

export default function Testimonials() {
  const [testimonials, setTestimonials] = useState([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [customerImageFile, setCustomerImageFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Form State
  const [formData, setFormData] = useState({
    customerName: '',
    rating: 5,
    reviewText: '',
    videoUrl: ''
  });

  useEffect(() => {
    loadTestimonials();
  }, []);

  const loadTestimonials = async () => {
    try {
      const data = await api.get('/testimonials').then(r => r.data);
      setTestimonials(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenAdd = () => {
    setFormData({
      customerName: '',
      rating: 5,
      reviewText: '',
      videoUrl: ''
    });
    setCustomerImageFile(null);
    setUploadProgress(0);
    setIsDrawerOpen(true);
  };

  const handleToggleActive = async (review) => {
    try {
      const formPayload = new FormData();
      formPayload.append('isActive', !review.isActive);
      const updated = await api.put(`/testimonials/${review._id}`, formPayload, {
        // No Content-Type override — axios sets multipart boundary automatically
      }).then(r => r.data);
      setTestimonials(prev => prev.map(t => t._id === review._id ? updated : t));
      console.log('✓ Frontend cache updated: Testimonial active state toggled successfully.');
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.customerName || !formData.reviewText) return;
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('customerName', formData.customerName);
      fd.append('rating', Number(formData.rating));
      fd.append('reviewText', formData.reviewText);
      fd.append('videoUrl', formData.videoUrl || '');
      fd.append('isActive', 'true');
      if (customerImageFile) {
        fd.append('customerImage', customerImageFile);
      }
      const added = await api.post('/testimonials', fd, {
        // No Content-Type override — axios sets multipart boundary automatically
        onUploadProgress: (e) => setUploadProgress(Math.round((e.loaded * 100) / e.total)),
      }).then(r => r.data);
      setTestimonials(prev => [...prev, added]);
      console.log('✓ Frontend cache updated: Testimonial published successfully.');
      setIsDrawerOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 font-sans">
      {/* Control Bar */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-stone-grey text-xs">Manage client-facing review entries and video testimonials.</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="px-5 py-2.5 rounded-xl bg-soft-gold hover:bg-soft-gold-hover text-matte-black text-xs uppercase tracking-widest font-bold flex items-center gap-2 transform active:scale-95 transition-all shadow-[0_4px_12px_rgba(212,175,55,0.2)]"
        >
          <Plus className="w-4 h-4" />
          <span>Add Review</span>
        </button>
      </div>

      {/* Grid Reviews */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {testimonials.map((review) => (
          <div key={review._id} className="glass-card p-6 border border-gray-200/60 dark:border-warm-white/10 flex flex-col justify-between gap-6 relative">
            <div className="flex flex-col gap-4">
              <div className="flex justify-between items-start">
                <div className="flex gap-0.5 text-soft-gold">
                  {[...Array(review.rating)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-soft-gold" />
                  ))}
                </div>
                
                {/* Active Toggle Switch */}
                <button
                  onClick={() => handleToggleActive(review)}
                  className={`px-2.5 py-0.5 rounded text-[8px] uppercase tracking-widest font-semibold border ${
                    review.isActive
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                      : 'bg-stone-500/10 text-stone-600 dark:text-stone-400 border-stone-500/20'
                  }`}
                >
                  {review.isActive ? 'Active' : 'Draft'}
                </button>
              </div>

              <blockquote className="text-stone-grey text-xs leading-relaxed italic">
                "{review.reviewText}"
              </blockquote>
            </div>

            <div className="pt-4 border-t border-gray-200/50 dark:border-warm-white/5 flex items-center gap-3">
              {review.customerImage && (
                <img 
                  src={review.customerImage} 
                  alt={review.customerName} 
                  className="w-8 h-8 rounded-full object-cover border border-gray-200 dark:border-warm-white/10"
                />
              )}
              <div>
                <p className="font-semibold text-charcoal dark:text-warm-white text-xs">{review.customerName}</p>
                <span className="text-[9px] text-stone-grey uppercase tracking-widest font-sans">Verified Client</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Review Drawer */}
      {isDrawerOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 flex justify-end">
          <div className="flex-grow" onClick={() => setIsDrawerOpen(false)} />
          <div className="w-full max-w-xl bg-[#FDFBF7] dark:bg-luxury-black border-l border-gray-200/50 dark:border-warm-white/10 p-8 overflow-y-auto flex flex-col gap-6 animate-slideLeft text-charcoal dark:text-warm-white transition-colors duration-300">
            <div className="flex items-center justify-between border-b border-gray-200/60 dark:border-warm-white/10 pb-4">
              <h3 className="font-serif text-xl text-soft-gold font-semibold">Register Client Review</h3>
              <button onClick={() => setIsDrawerOpen(false)} className="text-stone-grey hover:text-charcoal dark:hover:text-warm-white">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] uppercase tracking-wider text-stone-grey font-semibold">Client Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.customerName}
                    onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                    placeholder="e.g. Aditya Sen"
                    className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 transition-colors duration-300"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] uppercase tracking-wider text-stone-grey font-semibold">Rating Score (1-5)</label>
                  <select
                    value={formData.rating}
                    onChange={(e) => setFormData({ ...formData, rating: Number(e.target.value) })}
                    className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 transition-colors duration-300"
                  >
                    <option value={5}>5 Stars</option>
                    <option value={4}>4 Stars</option>
                    <option value={3}>3 Stars</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[9px] uppercase tracking-wider text-stone-grey font-semibold">Review Text *</label>
                <textarea
                  rows={4}
                  required
                  value={formData.reviewText}
                  onChange={(e) => setFormData({ ...formData, reviewText: e.target.value })}
                  placeholder="Review comments..."
                  className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl p-4 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 resize-none transition-colors duration-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <ImageUploader
                    label="Client Photo (Optional)"
                    multiple={false}
                    maxFiles={1}
                    onChange={(files) => setCustomerImageFile(files[0] || null)}
                    uploading={submitting}
                    progress={uploadProgress}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] uppercase tracking-wider text-stone-grey font-semibold">Video Walkthrough URL</label>
                  <input
                    type="text"
                    value={formData.videoUrl}
                    onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                    placeholder="e.g. https://domain.com/walkthrough.mp4"
                    className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 transition-colors duration-300"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full mt-4 py-3 bg-soft-gold hover:bg-soft-gold-hover disabled:bg-stone-grey text-matte-black rounded-xl text-xs uppercase tracking-widest font-bold flex items-center justify-center gap-2 shadow-[0_4px_12px_rgba(212,175,55,0.25)] transition-all"
              >
                {submitting ? 'Creating review...' : 'Publish Review'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
