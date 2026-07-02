import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../lib/axios';
import useSettings from '../hooks/useSettings';
import MetaTags from '../components/common/MetaTags';
import PremiumImage from '../components/common/PremiumImage';
import { ChevronLeft, MapPin, Calendar, DollarSign, MessageCircle, Sparkles } from '../components/Icons';

export default function ProjectDetails() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const { data: settings } = useSettings();

  useEffect(() => {
    setLoading(true);
    api.get(`/projects/${id}`)
      .then(res => {
        setProject(res.data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, [id]);

  const formatDate = (dateStr) => {
    if (!dateStr) return null;
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  const getTimelineDisplay = () => {
    if (project.startDate && project.endDate) {
      return `${formatDate(project.startDate)} – ${formatDate(project.endDate)}`;
    }
    if (project.startDate) {
      return `From ${formatDate(project.startDate)}`;
    }
    return project.budgetRange || '—';
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-12 h-12 border-2 border-soft-gold border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-6">
        <h1 className="text-4xl font-serif">Project Not Found</h1>
        <Link to="/projects" className="px-6 py-2 bg-soft-gold text-matte-black text-xs font-sans tracking-widest uppercase font-bold rounded-full">
          Back to Projects
        </Link>
      </div>
    );
  }

  const whatsappHref = settings?.whatsapp
    ? `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(`I'd like to discuss a project like ${project.title}`)}`
    : '#';

  return (
    <div className="py-12">
      <MetaTags
        title={`${project.title} | MM Interior`}
        description={project.description}
        image={project.thumbnail}
      />

      {/* Editorial Navigation Back */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 mb-8">
        <Link to="/projects" className="inline-flex items-center gap-2 text-stone-grey hover:text-soft-gold text-xs font-sans uppercase tracking-widest transition-colors duration-300">
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Portfolios</span>
        </Link>
      </div>

      {/* Project Banner Hero */}
      <section className="relative h-[65vh] w-full flex items-end mb-24 overflow-hidden border-b border-gray-200/50 dark:border-warm-white/10">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 dark:from-matte-black via-charcoal/45 dark:via-matte-black/55 to-black/20 z-10" />
          <PremiumImage
            src={project.thumbnail}
            alt={project.title}
            aspectRatio="h-full w-full"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="relative z-20 max-w-7xl mx-auto px-6 md:px-12 w-full pb-16">
          <span className="text-xs uppercase tracking-widest text-soft-gold font-sans font-bold mb-4 block flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            Case Study Portfolio
          </span>
          <h1 className="text-4xl md:text-6xl tracking-tight max-w-3xl text-white">
            {project.title}
          </h1>
        </div>
      </section>

      {/* Case Details */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-3 gap-16 mb-24">
        {/* Scope and info left */}
        <div className="lg:col-span-2 flex flex-col gap-8">
          <h2 className="text-2xl font-serif text-soft-gold">Architectural Scope &amp; Narrative</h2>
          <p className="text-stone-grey font-sans font-light leading-relaxed text-base">
            {project.description}
          </p>

          {/* Project Images list */}
          {Array.isArray(project?.images) && project.images.length > 0 && (
            <div className="flex flex-col gap-6 mt-6">
              <h3 className="text-xl font-serif text-charcoal dark:text-warm-white">Spatial Photographs</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {project.images.map((img, index) => (
                  <div key={index} className="rounded-2xl overflow-hidden border border-gray-200/50 dark:border-warm-white/10 shadow-lg bg-neutral-800">
                    <PremiumImage
                      src={img}
                      alt={`${project.title} room view ${index + 1}`}
                      aspectRatio="aspect-[4/3] w-full"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* WhatsApp CTA */}
          <div className="mt-8 p-6 rounded-2xl border border-warm-white/10 glass-panel flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h4 className="text-base font-serif text-warm-white mb-1">Inspired by this project?</h4>
              <p className="text-stone-grey font-sans font-light text-sm">Let's talk about bringing a similar vision to your space.</p>
            </div>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-soft-gold text-matte-black text-xs font-sans tracking-widest uppercase font-bold rounded-full whitespace-nowrap hover:bg-soft-gold/90 transition-colors duration-300"
            >
              <MessageCircle className="w-4 h-4" />
              Chat on WhatsApp
            </a>
          </div>
        </div>

        {/* Project details card right */}
        <div className="relative">
          <div className="sticky top-32 glass-panel p-8 rounded-2xl border-warm-white/10 flex flex-col gap-6 font-sans">
            <h3 className="text-lg font-serif text-soft-gold pb-4 border-b border-warm-white/10">Project Specs</h3>

            {project.location && (
              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-stone-grey uppercase tracking-widest flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-soft-gold" />
                  Location
                </span>
                <span className="text-sm text-warm-white font-medium">{project.location}</span>
              </div>
            )}

            <div className="flex flex-col gap-1">
              <span className="text-[10px] text-stone-grey uppercase tracking-widest flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-soft-gold" />
                Timeline
              </span>
              <span className="text-sm text-warm-white font-medium">{getTimelineDisplay()}</span>
            </div>

            {project.budgetRange && (
              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-stone-grey uppercase tracking-widest flex items-center gap-1.5">
                  <DollarSign className="w-3.5 h-3.5 text-soft-gold" />
                  Budget Range
                </span>
                <span className="text-sm text-warm-white font-medium">{project.budgetRange}</span>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
