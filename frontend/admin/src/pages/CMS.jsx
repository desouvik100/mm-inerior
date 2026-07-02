import React, { useState, useEffect } from 'react';
import api from '../lib/axios';
import { Check, Sparkles } from '../components/Icons';
import ImageUploader from '../components/ImageUploader';

async function uploadImageToCloudinary(file, folder = 'gallery') {
  const fd = new FormData();
  fd.append('images', file);
  fd.append('category', folder);
  fd.append('alt', file.name);
  const res = await api.post('/gallery', fd, {
    // No Content-Type override — axios sets multipart boundary automatically
  });
  const items = Array.isArray(res.data) ? res.data : [res.data];
  console.log('✓ Frontend cache updated: Cloudinary asset uploaded and set successfully.');
  return items[0]?.imageUrl;
}

export default function CMS() {
  const [loading, setLoading] = useState(true);

  // ── Hero ────────────────────────────────────────────────────────────────────
  const [heroSlides, setHeroSlides] = useState([]);
  const [savingHero, setSavingHero] = useState(false);
  const [savedHero, setSavedHero] = useState(false);

  // ── About ───────────────────────────────────────────────────────────────────
  const [aboutText, setAboutText] = useState('');
  const [missionStatement, setMissionStatement] = useState('');
  const [aboutImages, setAboutImages] = useState([]);
  const [savingAbout, setSavingAbout] = useState(false);
  const [savedAbout, setSavedAbout] = useState(false);

  // ── Contact ─────────────────────────────────────────────────────────────────
  const [contact, setContact] = useState({
    phone: '',
    whatsapp: '',
    email: '',
    address: '',
    mapsEmbedUrl: '',
  });
  const [savingContact, setSavingContact] = useState(false);
  const [savedContact, setSavedContact] = useState(false);

  // ── Load all settings on mount ──────────────────────────────────────────────
  useEffect(() => {
    api.get('/settings').then(r => r.data)
      .then(data => {
        setHeroSlides(data.heroSlides || []);
        setAboutText(data.aboutText || '');
        setMissionStatement(data.missionStatement || '');
        setAboutImages(data.aboutImages || []);
        setContact({
          phone:        data.phone        || '',
          whatsapp:     data.whatsapp     || '',
          email:        data.email        || '',
          address:      data.address      || '',
          mapsEmbedUrl: data.mapsEmbedUrl || '',
        });
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  // ── Hero handlers ───────────────────────────────────────────────────────────
  const updateSlide = (idx, field, value) => {
    setHeroSlides(prev => prev.map((s, i) => i === idx ? { ...s, [field]: value } : s));
  };

  const addSlide = () => {
    setHeroSlides(prev => [...prev, { imageUrl: '', title: '', subtitle: '' }]);
  };

  const removeSlide = (idx) => {
    setHeroSlides(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSaveHero = async (e) => {
    e.preventDefault();
    setSavingHero(true);
    setSavedHero(false);
    try {
      await api.put('/settings', { heroSlides }).then(r => r.data);
      console.log('✓ Frontend cache updated: Hero slides saved successfully.');
      setSavedHero(true);
      setTimeout(() => setSavedHero(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSavingHero(false);
    }
  };

  // ── About handlers ──────────────────────────────────────────────────────────
  const removeAboutImage = (idx) => {
    setAboutImages(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSaveAbout = async (e) => {
    e.preventDefault();
    setSavingAbout(true);
    setSavedAbout(false);
    try {
      await api.put('/settings', { aboutText, missionStatement, aboutImages }).then(r => r.data);
      console.log('✓ Frontend cache updated: About section saved successfully.');
      setSavedAbout(true);
      setTimeout(() => setSavedAbout(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSavingAbout(false);
    }
  };

  // ── Contact handlers ─────────────────────────────────────────────────────────
  const handleSaveContact = async (e) => {
    e.preventDefault();
    setSavingContact(true);
    setSavedContact(false);
    try {
      await api.put('/settings', contact).then(r => r.data);
      console.log('✓ Frontend cache updated: Contact settings saved successfully.');
      setSavedContact(true);
      setTimeout(() => setSavedContact(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSavingContact(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-soft-gold border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl flex flex-col gap-8 font-sans text-xs">

      {/* ── Hero Editor ─────────────────────────────────────────────────────── */}
      <form onSubmit={handleSaveHero} className="flex flex-col gap-6">
        <div className="glass-card p-8 flex flex-col gap-6">
          <h3 className="font-serif text-lg text-soft-gold border-b border-gray-200/60 dark:border-warm-white/10 pb-3 flex items-center gap-2 font-semibold">
            <Sparkles className="w-4 h-4" />
            Hero Slides Editor
          </h3>

          {savedHero && (
            <div className="px-4 py-2.5 rounded-xl bg-emerald-950/20 border border-emerald-500/20 text-emerald-400 text-center font-medium flex items-center justify-center gap-2">
              <Check className="w-4 h-4" />
              <span>Hero slides updated successfully.</span>
            </div>
          )}

          {heroSlides.map((slide, idx) => (
            <div key={idx} className="flex flex-col gap-4 p-5 border border-gray-200/60 dark:border-warm-white/10 rounded-xl">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-wider text-stone-grey font-semibold">Slide {idx + 1}</span>
                <button
                  type="button"
                  onClick={() => removeSlide(idx)}
                  className="text-[10px] uppercase tracking-wider text-red-400 hover:text-red-300 font-semibold transition-colors"
                >
                  Remove
                </button>
              </div>

              <div className="flex flex-col gap-2">
                {slide.imageUrl && (
                  <img
                    src={slide.imageUrl}
                    className="w-full h-24 object-cover rounded-xl"
                    alt=""
                  />
                )}
                <ImageUploader
                  label={`Slide ${idx + 1} Image`}
                  multiple={false}
                  onChange={async (files) => {
                    if (files[0]) {
                      const url = await uploadImageToCloudinary(files[0]);
                      if (url) updateSlide(idx, 'imageUrl', url);
                    }
                  }}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] uppercase tracking-wider text-stone-grey font-semibold">Title</label>
                  <input
                    type="text"
                    value={slide.title}
                    onChange={(e) => updateSlide(idx, 'title', e.target.value)}
                    placeholder="Crafting Timeless Spaces"
                    className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 transition-colors duration-300"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] uppercase tracking-wider text-stone-grey font-semibold">Subtitle</label>
                  <input
                    type="text"
                    value={slide.subtitle}
                    onChange={(e) => updateSlide(idx, 'subtitle', e.target.value)}
                    placeholder="Luxury interior design atelier"
                    className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 transition-colors duration-300"
                  />
                </div>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addSlide}
            className="px-5 py-2.5 border border-soft-gold/40 text-soft-gold rounded-xl font-bold self-start uppercase tracking-widest text-[10px] hover:bg-soft-gold/10 transition-all"
          >
            + Add Slide
          </button>

          <button
            type="submit"
            disabled={savingHero}
            className="px-6 py-3.5 bg-soft-gold hover:bg-soft-gold-hover disabled:bg-stone-grey text-matte-black rounded-xl text-xs uppercase tracking-widest font-bold self-end shadow-[0_4px_15px_rgba(212,175,55,0.25)] transition-all transform active:scale-98"
          >
            {savingHero ? 'Saving...' : 'Save Hero Slides'}
          </button>
        </div>
      </form>

      {/* ── About Editor ────────────────────────────────────────────────────── */}
      <form onSubmit={handleSaveAbout} className="flex flex-col gap-6">
        <div className="glass-card p-8 flex flex-col gap-6">
          <h3 className="font-serif text-lg text-soft-gold border-b border-gray-200/60 dark:border-warm-white/10 pb-3 flex items-center gap-2 font-semibold">
            <Sparkles className="w-4 h-4" />
            About Section Editor
          </h3>

          {savedAbout && (
            <div className="px-4 py-2.5 rounded-xl bg-emerald-950/20 border border-emerald-500/20 text-emerald-400 text-center font-medium flex items-center justify-center gap-2">
              <Check className="w-4 h-4" />
              <span>About section updated successfully.</span>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase tracking-wider text-stone-grey font-semibold">About Text</label>
            <textarea
              rows={5}
              value={aboutText}
              onChange={(e) => setAboutText(e.target.value)}
              placeholder="MM Interior is a luxury design atelier..."
              className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl p-4 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 resize-none transition-colors duration-300"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase tracking-wider text-stone-grey font-semibold">Mission Statement</label>
            <textarea
              rows={3}
              value={missionStatement}
              onChange={(e) => setMissionStatement(e.target.value)}
              placeholder="Our mission is to transform spaces into bespoke sanctuaries..."
              className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl p-4 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 resize-none transition-colors duration-300"
            />
          </div>

          <div className="flex flex-col gap-3">
            <label className="text-[10px] uppercase tracking-wider text-stone-grey font-semibold">About Images</label>
            {aboutImages.map((img, idx) => img && (
              <div key={idx} className="flex items-center gap-3">
                <img src={img} className="w-16 h-16 object-cover rounded-xl" alt="" />
                <button
                  type="button"
                  onClick={() => removeAboutImage(idx)}
                  className="text-[10px] uppercase tracking-wider text-red-400 hover:text-red-300 font-semibold transition-colors shrink-0"
                >
                  Remove
                </button>
              </div>
            ))}
            <ImageUploader
              label="Add About Image"
              multiple={false}
              onChange={async (files) => {
                if (files[0]) {
                  const url = await uploadImageToCloudinary(files[0]);
                  if (url) setAboutImages(prev => [...prev, url]);
                }
              }}
            />
          </div>

          <button
            type="submit"
            disabled={savingAbout}
            className="px-6 py-3.5 bg-soft-gold hover:bg-soft-gold-hover disabled:bg-stone-grey text-matte-black rounded-xl text-xs uppercase tracking-widest font-bold self-end shadow-[0_4px_15px_rgba(212,175,55,0.25)] transition-all transform active:scale-98"
          >
            {savingAbout ? 'Saving...' : 'Save About Section'}
          </button>
        </div>
      </form>

      {/* ── Contact Info Editor ──────────────────────────────────────────────── */}
      <form onSubmit={handleSaveContact} className="flex flex-col gap-6">
        <div className="glass-card p-8 flex flex-col gap-6">
          <h3 className="font-serif text-lg text-soft-gold border-b border-gray-200/60 dark:border-warm-white/10 pb-3 flex items-center gap-2 font-semibold">
            <Sparkles className="w-4 h-4" />
            Atelier Contact Information
          </h3>

          {savedContact && (
            <div className="px-4 py-2.5 rounded-xl bg-emerald-950/20 border border-emerald-500/20 text-emerald-400 text-center font-medium flex items-center justify-center gap-2">
              <Check className="w-4 h-4" />
              <span>Contact information updated successfully.</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase tracking-wider text-stone-grey font-semibold">Corporate Phone</label>
              <input
                type="text"
                value={contact.phone}
                onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 transition-colors duration-300"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase tracking-wider text-stone-grey font-semibold">WhatsApp Number (Pre-format)</label>
              <input
                type="text"
                value={contact.whatsapp}
                onChange={(e) => setContact({ ...contact, whatsapp: e.target.value })}
                placeholder="+919876543210"
                className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 transition-colors duration-300"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase tracking-wider text-stone-grey font-semibold">Corporate Email Address</label>
            <input
              type="email"
              value={contact.email}
              onChange={(e) => setContact({ ...contact, email: e.target.value })}
              placeholder="design@mminterior.com"
              className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 transition-colors duration-300"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase tracking-wider text-stone-grey font-semibold">Showroom Address Text</label>
            <textarea
              rows={3}
              value={contact.address}
              onChange={(e) => setContact({ ...contact, address: e.target.value })}
              placeholder="S-45, Phase II, DLF Golf Course Road, Sector 54, Gurugram"
              className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl p-4 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 resize-none transition-colors duration-300"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase tracking-wider text-stone-grey font-semibold">Google Maps Embed URL</label>
            <input
              type="text"
              value={contact.mapsEmbedUrl}
              onChange={(e) => setContact({ ...contact, mapsEmbedUrl: e.target.value })}
              placeholder="https://www.google.com/maps/embed?pb=..."
              className="w-full bg-white dark:bg-matte-black border border-gray-200 dark:border-warm-white/10 rounded-xl px-4 py-2.5 text-xs text-charcoal dark:text-warm-white focus:outline-none focus:border-soft-gold/40 transition-colors duration-300"
            />
          </div>

          <button
            type="submit"
            disabled={savingContact}
            className="px-6 py-3.5 bg-soft-gold hover:bg-soft-gold-hover disabled:bg-stone-grey text-matte-black rounded-xl text-xs uppercase tracking-widest font-bold self-end shadow-[0_4px_15px_rgba(212,175,55,0.25)] transition-all transform active:scale-98"
          >
            {savingContact ? 'Saving...' : 'Save Contact Info'}
          </button>
        </div>
      </form>

    </div>
  );
}
