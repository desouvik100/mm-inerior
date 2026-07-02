import { useState } from 'react';
import { motion } from 'framer-motion';
import { Award, Shield, Users, Sparkles } from '../components/Icons';
import MetaTags from '../components/common/MetaTags';
import SkeletonLoader from '../components/common/SkeletonLoader';
import useSettings from '../hooks/useSettings';
import PremiumImage from '../components/common/PremiumImage';

const FALLBACK_ABOUT_TEXT =
  'MM Interior was established with a singular focus: to elevate residential and office spaces from simple utility to high-end sensory environments. We believe that true luxury resides in carefully chosen materials, clean lines, and deliberate lighting.';

const FALLBACK_MISSION =
  '"To build space experiences that feel calm, sophisticated, and complete. We aim to replace standard builders\' designs with premium, bespoke interior architectures."';

export default function About() {
  const { data: settings, loading } = useSettings();

  const aboutText = settings?.aboutText || FALLBACK_ABOUT_TEXT;
  const missionStatement = settings?.missionStatement || FALLBACK_MISSION;
  const aboutImages = Array.isArray(settings?.aboutImages) ? settings.aboutImages : [];

  return (
    <>
      <MetaTags title="About Us | MM Interior" />

      <div className="py-12">
        {/* ── Editorial Title Banner ── */}
        <section className="max-w-7xl mx-auto px-6 md:px-12 mb-20 text-center md:text-left mt-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-gray-200/50 dark:bg-warm-white/5 border border-gray-300/30 dark:border-warm-white/10 text-soft-gold text-xs tracking-widest uppercase font-sans mb-6 w-fit mx-auto md:mx-0 font-bold"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>The Atelier MM</span>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            className="text-5xl md:text-7xl font-serif tracking-tight leading-tight max-w-4xl text-charcoal dark:text-warm-white font-bold"
          >
            Uncompromising Craft. <br />
            <span className="italic font-normal text-gold-gradient">Sensory Living.</span>
          </motion.h1>
        </section>

        {/* ── Main Philosophy Split ── */}
        <section className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center mb-32">
          {/* Left: primary about image or skeleton */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
            className="relative rounded-2xl overflow-hidden border border-gray-200/50 dark:border-warm-white/10 shadow-xl"
          >
            {loading ? (
              <SkeletonLoader variant="hero" />
            ) : (
              <PremiumImage
                src={aboutImages[0] || "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=800&auto=format&fit=crop"}
                alt="MM Interior design studio"
                aspectRatio="aspect-[4/3] w-full"
                className="w-full h-full object-cover"
              />
            )}
          </motion.div>

          {/* Right: about text */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
            className="flex flex-col gap-6"
          >
            <h2 className="text-3xl font-serif text-soft-gold">Our Philosophy</h2>
            {loading ? (
              <div className="flex flex-col gap-3">
                <SkeletonLoader variant="text-line" count={5} />
              </div>
            ) : (
              <p className="text-stone-grey font-sans font-light leading-relaxed text-base whitespace-pre-line">
                {aboutText}
              </p>
            )}
            <div className="grid grid-cols-2 gap-6 mt-4">
              <div className="flex flex-col">
                <span className="font-serif text-3xl font-bold text-soft-gold">100%</span>
                <span className="font-sans text-xs text-stone-grey uppercase tracking-wider">Tolerances Enforced</span>
              </div>
              <div className="flex flex-col">
                <span className="font-serif text-3xl font-bold text-soft-gold">Lacquers</span>
                <span className="font-sans text-xs text-stone-grey uppercase tracking-wider">Premium Anti-Fingerprint</span>
              </div>
            </div>
          </motion.div>
        </section>

        {/* ── Mission Statement (Dark luxury block) ── */}
        <section className="bg-charcoal dark:bg-zinc-950 py-24 border-y border-white/5 dark:border-zinc-900/60 mb-32">
          <div className="max-w-5xl mx-auto px-6 text-center">
            <span className="text-xs uppercase tracking-widest text-soft-gold font-sans font-semibold mb-6 block">
              Our Mission
            </span>
            {loading ? (
              <div className="max-w-2xl mx-auto flex flex-col gap-3">
                <SkeletonLoader variant="text-line" count={3} />
              </div>
            ) : (
              <h2 className="font-serif text-3xl md:text-4xl leading-relaxed text-white italic">
                {missionStatement}
              </h2>
            )}
          </div>
        </section>

        {/* ── About Images Gallery (from settings) ── */}
        {(loading || aboutImages.length > 1) && (
          <section className="bg-sand-light dark:bg-zinc-900/10 py-24 border-y border-gray-200/50 dark:border-zinc-800/40 mb-32">
            <div className="max-w-7xl mx-auto px-6 md:px-12">
              <div className="text-center max-w-3xl mx-auto mb-16">
                <span className="text-xs uppercase tracking-widest text-soft-gold font-sans font-bold mb-3 block">
                  Our Studio
                </span>
                <h2 className="text-4xl md:text-5xl tracking-tight text-charcoal dark:text-warm-white">
                  A Glimpse Into{' '}
                  <span className="italic font-normal text-gold-gradient">Our World</span>
                </h2>
              </div>

              {loading ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  <SkeletonLoader variant="card" count={6} />
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  {aboutImages.slice(1).map((src, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: idx * 0.08 }}
                      className="relative rounded-2xl overflow-hidden border border-gray-200/50 dark:border-warm-white/10 aspect-square shadow-md"
                    >
                      <PremiumImage
                        src={src}
                        alt={`MM Interior studio image ${idx + 2}`}
                        aspectRatio="aspect-square"
                        className="w-full h-full object-cover"
                      />
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ── Values Grid ── */}
        <section className="max-w-7xl mx-auto px-6 md:px-12 mb-32">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs uppercase tracking-widest text-soft-gold font-sans font-bold mb-3 block">
              Core Values
            </span>
            <h2 className="text-4xl md:text-5xl tracking-tight text-charcoal dark:text-warm-white">
              What We{' '}
              <span className="italic font-normal text-gold-gradient">Stand For</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                Icon: Award,
                title: 'Excellence',
                desc: 'Every detail is considered, measured, and perfected before sign-off.',
              },
              {
                Icon: Shield,
                title: 'Integrity',
                desc: 'Transparent pricing, honest timelines, and no hidden charges.',
              },
              {
                Icon: Users,
                title: 'Collaboration',
                desc: 'We work with clients, not for them — your vision drives every decision.',
              },
              {
                Icon: Sparkles,
                title: 'Innovation',
                desc: 'Blending contemporary design trends with timeless craftsmanship.',
              },
            ].map(({ Icon, title, desc }, idx) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: idx * 0.1 }}
                className="glass-panel p-8 rounded-2xl flex flex-col gap-4 gold-border-hover"
              >
                <div className="w-10 h-10 rounded-full bg-soft-gold/10 border border-soft-gold/30 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-soft-gold" />
                </div>
                <h3 className="font-serif text-xl text-charcoal dark:text-warm-white">{title}</h3>
                <p className="font-sans text-sm text-stone-grey font-light leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
