'use strict';

/**
 * resetAndSeed.js — Clears all collections and re-seeds fresh data.
 * Run with: node src/utils/resetAndSeed.js
 *
 * WARNING: This DELETES all existing data in the database.
 * Use only for development / demo setup.
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const Admin       = require('../models/Admin');
const Service     = require('../models/Service');
const Gallery     = require('../models/Gallery');
const Testimonial = require('../models/Testimonial');
const Settings    = require('../models/Settings');
const Project     = require('../models/Project');

async function run() {
  const uri = process.env.MONGODB_URI;
  if (!uri) { console.error('[reset] MONGODB_URI not set'); process.exit(1); }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 15000,
    connectTimeoutMS: 15000,
  });
  console.log('[reset] Connected to MongoDB');
  // ── Clear everything ──────────────────────────────────────────────────────
  await Promise.all([
    Admin.deleteMany({}),
    Service.deleteMany({}),
    Gallery.deleteMany({}),
    Testimonial.deleteMany({}),
    Settings.deleteMany({}),
    Project.deleteMany({}),
  ]);
  console.log('[reset] All collections cleared');

  // ── Admin ─────────────────────────────────────────────────────────────────
  const email    = process.env.SEED_ADMIN_EMAIL    || 'admin@mminterior.com';
  const password = process.env.SEED_ADMIN_PASSWORD || 'Admin@1234';
  await Admin.create({ name: 'Admin', email, passwordHash: await bcrypt.hash(password, 10) });
  console.log(`[seed] Admin: ${email} / ${password}`);

  // ── Services ──────────────────────────────────────────────────────────────
  await Service.insertMany([
    {
      title: 'False Ceiling', slug: 'false-ceiling', category: 'false-ceiling',
      shortDescription: 'Sculpted overhead architectures blending lights and minimalist coves.',
      fullDescription: 'Our bespoke false ceilings elevate horizontal spatial boundaries with coves, acoustic details, and flush linear diffusors.',
      pricingRange: '₹150 – ₹300 per sq ft',
      benefits: ['Seamless low-glare light integration', 'Enhanced acoustics', 'Concealed wiring'],
      heroBanner: 'https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?w=1200&q=80&auto=format&fit=crop',
      images: ['https://images.unsplash.com/photo-1600566752355-35792bedcfea?w=800&q=80&auto=format&fit=crop'],
      isActive: true, order: 1,
    },
    {
      title: 'Modular Kitchen', slug: 'modular-kitchen', category: 'modular-kitchen',
      shortDescription: 'High-performance culinary zones with premium soft-close mechanics.',
      fullDescription: 'Ergonomic modular kitchens with quartz worktops, lacquered acrylic doors, and custom hardware.',
      pricingRange: '₹2,50,000 – ₹8,00,000',
      benefits: ['Waterproof BWR marine ply', 'Soft-close hardware', 'Custom quartz countertops'],
      heroBanner: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1200&q=80&auto=format&fit=crop',
      images: ['https://images.unsplash.com/photo-1565183997392-2f6f122e5912?w=800&q=80&auto=format&fit=crop'],
      isActive: true, order: 2,
    },
    {
      title: 'Wardrobe Design', slug: 'wardrobe-design', category: 'wardrobe-design',
      shortDescription: 'Floor-to-ceiling storage units with tinted glass facings.',
      fullDescription: 'Custom closets with motion-sensor LEDs, leatherette lining, and soft-close profiles.',
      pricingRange: '₹1,20,000 – ₹4,50,000',
      benefits: ['Motion-sensor LEDs', 'Leatherette-lined organizers', 'Glass sliding systems'],
      heroBanner: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=1200&q=80&auto=format&fit=crop',
      images: ['https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800&q=80&auto=format&fit=crop'],
      isActive: true, order: 3,
    },
    {
      title: 'PVC Panel & Wall Flutes', slug: 'pvc-panel', category: 'pvc-panel',
      shortDescription: 'Contemporary fluted panels and WPC composites for architectural walls.',
      fullDescription: 'Textured focal walls using zero-maintenance fluted PVC and WPC panels in charcoal, oak, walnut and marble.',
      pricingRange: '₹80 – ₹180 per sq ft',
      benefits: ['Moisture & termite resistant', 'Vertical depth effect', 'Fast dry installation'],
      heroBanner: 'https://images.unsplash.com/photo-1618221381711-42ca8ab6e908?w=1200&q=80&auto=format&fit=crop',
      images: ['https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?w=800&q=80&auto=format&fit=crop'],
      isActive: true, order: 4,
    },
    {
      title: 'Wallpaper & Murals', slug: 'wallpaper', category: 'wallpaper',
      shortDescription: 'High-end fabric backings and custom textured wallpapers.',
      fullDescription: 'Premium woven fabric wallcoverings, linen textures, metallic gold leaf accents and bespoke murals.',
      pricingRange: '₹3,500 – ₹12,000 per roll',
      benefits: ['Eco-friendly breathable materials', 'Metallic leaf finishes', 'Joint-free alignment'],
      heroBanner: 'https://images.unsplash.com/photo-1615529182904-14819c35db37?w=1200&q=80&auto=format&fit=crop',
      images: ['https://images.unsplash.com/photo-1585412459212-8a06f42bae3d?w=800&q=80&auto=format&fit=crop'],
      isActive: true, order: 5,
    },
    {
      title: 'TV Unit & Media Consoles', slug: 'tv-unit', category: 'tv-unit',
      shortDescription: 'Suspended glass consoles with hidden cable management.',
      fullDescription: 'Custom media centers with sintered stone slabs, floating drawers, brass borders, and hidden wire channels.',
      pricingRange: '₹80,000 – ₹2,50,000',
      benefits: ['Zero-visibility wire routing', 'Sintered stone backing', 'Soft warm backlighting'],
      heroBanner: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?w=1200&q=80&auto=format&fit=crop',
      images: ['https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800&q=80&auto=format&fit=crop'],
      isActive: true, order: 6,
    },
    {
      title: 'Bedroom Interior', slug: 'bedroom', category: 'bedroom',
      shortDescription: 'Bespoke bedroom sanctuaries with custom headboards and sensory backlighting.',
      fullDescription: 'Premium resting spaces with upholstered headboards, integrated bedside tables, walk-in closets, and sensory lighting.',
      pricingRange: '₹4,00,000 – ₹10,00,000',
      benefits: ['Acoustic headboard padding', 'Sensor-controlled path lights', 'Custom vanity integrations'],
      heroBanner: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=1200&q=80&auto=format&fit=crop',
      images: ['https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&q=80&auto=format&fit=crop'],
      isActive: true, order: 7,
    },
    {
      title: 'Living Room Interior', slug: 'living-room', category: 'living-room',
      shortDescription: 'Luxury gathering halls styled with marble, warm brass and custom seating.',
      fullDescription: 'Custom sofa layouts, architectural media backdrops, decorative ceiling grids, and display shelving.',
      pricingRange: '₹5,00,000 – ₹15,00,000',
      benefits: ['Open-concept zoning', 'Curated material match sheets', 'Premium marble accent walls'],
      heroBanner: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1200&q=80&auto=format&fit=crop',
      images: ['https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800&q=80&auto=format&fit=crop'],
      isActive: true, order: 8,
    },
    {
      title: 'Office Interior', slug: 'office', category: 'office',
      shortDescription: 'Ergonomic workspace layouts with soundproof glass and high-end timber desks.',
      fullDescription: 'High-performance environments with custom desks, acoustic wood panels, library shelves, and multi-tier work lighting.',
      pricingRange: '₹3,50,000 – ₹12,00,000',
      benefits: ['Acoustic wood soundproofing', 'Height-adjustable desks', 'Library styling'],
      heroBanner: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=1200&q=80&auto=format&fit=crop',
      images: ['https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80&auto=format&fit=crop'],
      isActive: true, order: 9,
    },
    {
      title: 'Commercial Space', slug: 'commercial', category: 'commercial',
      shortDescription: 'End-to-end design for retail, hospitality and commercial environments.',
      fullDescription: 'Retail stores, restaurants, hotel lobbies — brand-aligned with high-traffic durable materials.',
      pricingRange: 'Custom quote',
      benefits: ['Brand-aligned design', 'High-traffic materials', 'Full project management'],
      heroBanner: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&q=80&auto=format&fit=crop',
      images: ['https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&q=80&auto=format&fit=crop'],
      isActive: true, order: 10,
    },
  ]);
  console.log('[seed] 10 services created with images');

  // ── Gallery ───────────────────────────────────────────────────────────────
  await Gallery.insertMany([
    { imageUrl: 'https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?w=600&q=80&auto=format&fit=crop', publicId: 'seed/g1', category: 'false-ceiling',   alt: 'Premium linear cove ceiling' },
    { imageUrl: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=600&q=80&auto=format&fit=crop', publicId: 'seed/g2', category: 'living-room',    alt: 'Luxury living room' },
    { imageUrl: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&q=80&auto=format&fit=crop', publicId: 'seed/g3', category: 'modular-kitchen', alt: 'Sleek modular kitchen' },
    { imageUrl: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=600&q=80&auto=format&fit=crop', publicId: 'seed/g4', category: 'wardrobe-design', alt: 'Tinted glass wardrobe' },
    { imageUrl: 'https://images.unsplash.com/photo-1618221381711-42ca8ab6e908?w=600&q=80&auto=format&fit=crop', publicId: 'seed/g5', category: 'pvc-panel',      alt: 'Fluted wall panel' },
    { imageUrl: 'https://images.unsplash.com/photo-1615529182904-14819c35db37?w=600&q=80&auto=format&fit=crop', publicId: 'seed/g6', category: 'wallpaper',      alt: 'Textured wallpaper' },
    { imageUrl: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?w=600&q=80&auto=format&fit=crop', publicId: 'seed/g7', category: 'tv-unit',        alt: 'Stone TV console' },
    { imageUrl: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=600&q=80&auto=format&fit=crop', publicId: 'seed/g8', category: 'bedroom',        alt: 'Master bedroom suite' },
    { imageUrl: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=600&q=80&auto=format&fit=crop', publicId: 'seed/g9', category: 'office',         alt: 'Executive office desk' },
    { imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&q=80&auto=format&fit=crop', publicId: 'seed/g10', category: 'commercial',     alt: 'Commercial restaurant' },
    { imageUrl: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=600&q=80&auto=format&fit=crop', publicId: 'seed/g11', category: 'living-room',  alt: 'Modern luxury living' },
    { imageUrl: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=600&q=80&auto=format&fit=crop', publicId: 'seed/g12', category: 'living-room',  alt: 'Contemporary lounge' },
  ]);
  console.log('[seed] 12 gallery items created');

  // ── Testimonials ──────────────────────────────────────────────────────────
  await Testimonial.insertMany([
    { customerName: 'Aditya Sen',     rating: 5, reviewText: 'MM Interior transformed our 3 BHK into a masterpiece. The false ceiling and glass wardrobes are stunning.', isActive: true },
    { customerName: 'Karan Malhotra', rating: 5, reviewText: 'Professional execution with clean lines and fluted wall accents. The kitchen exceeded expectations.', isActive: true },
    { customerName: 'Neha Vyas',      rating: 5, reviewText: 'The multi-level bedroom lighting changed how we relax. The upholstered wall is absolute luxury.', isActive: true },
    { customerName: 'Priya Sharma',   rating: 4, reviewText: 'Great team, very professional. Minor delays but the final result was worth every rupee.', isActive: true },
  ]);
  console.log('[seed] 4 testimonials created');

  // ── Settings ──────────────────────────────────────────────────────────────
  await Settings.create({
    heroSlides: [
      { imageUrl: 'https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?w=1920&q=80&auto=format&fit=crop', title: 'Luxury Interior Design',  subtitle: 'Transform your space into a masterpiece' },
      { imageUrl: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1920&q=80&auto=format&fit=crop', title: 'Modern Living Spaces',    subtitle: 'Elegance meets functionality in every corner' },
      { imageUrl: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1920&q=80&auto=format&fit=crop', title: 'Bespoke Designs',          subtitle: 'Crafted to reflect your unique style' },
    ],
    aboutText: 'MM Interior was established with a singular focus: to elevate residential and commercial spaces into high-end sensory environments. True luxury resides in carefully chosen materials, clean lines, and deliberate lighting.',
    missionStatement: '"To build space experiences that feel calm, sophisticated, and complete — replacing standard designs with premium, bespoke interior architectures."',
    aboutImages: [
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=800&q=80&auto=format&fit=crop',
    ],
    phone: '+91 98765 43210',
    whatsapp: '919876543210',
    email: 'design@mminterior.com',
    address: 'S-45, Phase II, DLF Golf Course Road, Sector 54, Gurugram, HR - 122002',
    mapsEmbedUrl: 'https://maps.google.com/maps?q=62JG+MFM,+Kargahir,+Kenduadihi,+Bankura,+West+Bengal+722102&t=&z=13&ie=UTF8&iwloc=&output=embed',
    footerTagline: 'Designing spaces, enriching lives.',
    copyrightText: `© ${new Date().getFullYear()} MM Interior. All rights reserved.`,
    socialLinks: { facebook: 'https://facebook.com', instagram: 'https://instagram.com', youtube: 'https://youtube.com', pinterest: 'https://pinterest.com' },
  });
  console.log('[seed] Settings created');

  // ── Projects ──────────────────────────────────────────────────────────────
  await Project.insertMany([
    {
      title: 'The Gilded Residence',
      description: 'A luxurious penthouse renovation featuring sintered stone slabs, custom linear lighting coves, and premium glass wardrobes.',
      location: 'Gurugram, DLF Phase 5', budgetRange: '₹45,00,000',
      startDate: new Date('2025-10-01'), endDate: new Date('2026-02-15'),
      thumbnail: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800&q=80&auto=format&fit=crop',
      images: ['https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?w=800&q=80&auto=format&fit=crop', 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800&q=80&auto=format&fit=crop'],
    },
    {
      title: 'Minimalist Monolith Villa',
      description: 'A study in matte blacks, raw concrete tiles, and warm-white accents achieving the ultimate editorial feel.',
      location: 'New Delhi, Vasant Vihar', budgetRange: '₹65,00,000',
      startDate: new Date('2025-06-15'), endDate: new Date('2025-12-20'),
      thumbnail: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80&auto=format&fit=crop',
      images: ['https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=800&q=80&auto=format&fit=crop'],
    },
    {
      title: 'The Skywood Penthouse',
      description: 'Natural oak wood cladding paired with modular storage solutions, framing a panoramic sky overlook.',
      location: 'Noida, Sector 150', budgetRange: '₹35,00,000',
      startDate: new Date('2025-08-01'), endDate: new Date('2025-11-05'),
      thumbnail: 'https://images.unsplash.com/photo-1600566752355-35792bedcfea?w=800&q=80&auto=format&fit=crop',
      images: ['https://images.unsplash.com/photo-1618221381711-42ca8ab6e908?w=800&q=80&auto=format&fit=crop'],
    },
  ]);
  console.log('[seed] 3 projects created');

  console.log('\n✅ Reset & seed complete!');
  console.log(`   Login: ${email} / ${password}`);

  await mongoose.disconnect();
  process.exit(0);
}

run().catch(err => { console.error('[reset] Fatal:', err.message); process.exit(1); });
