'use strict';

/**
 * seedAll.js — Standalone seed script for MM Interior.
 *
 * Run manually with:  npm run seed
 * This script NEVER runs automatically on server startup.
 *
 * Seeds:
 *   - Default admin user
 *   - Sample services (all 10 categories)
 *   - Sample gallery items
 *   - Sample testimonials
 *   - Default site settings
 *
 * Safe to re-run: each collection is only seeded if empty.
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Models
const Admin       = require('../models/Admin');
const Service     = require('../models/Service');
const Gallery     = require('../models/Gallery');
const Testimonial = require('../models/Testimonial');
const Settings    = require('../models/Settings');
const Project     = require('../models/Project');

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function connect() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('[seed] MONGODB_URI is not set. Copy .env.example to .env and fill in the values.');
    process.exit(1);
  }
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 15000,
    connectTimeoutMS: 15000,
  });
  console.log('[seed] Connected to MongoDB');
}

async function disconnect() {
  await mongoose.disconnect();
  console.log('[seed] Disconnected from MongoDB');
}

// ─── Seed functions ───────────────────────────────────────────────────────────

async function seedAdmin() {
  const count = await Admin.countDocuments();
  if (count > 0) {
    console.log('[seed] Admin already exists — skipping');
    return;
  }

  const email    = process.env.SEED_ADMIN_EMAIL    || 'admin@mminterior.com';
  const password = process.env.SEED_ADMIN_PASSWORD || 'Admin@1234';
  const hash     = await bcrypt.hash(password, 10);

  await Admin.create({ name: 'Admin', email, passwordHash: hash });
  console.log(`[seed] Admin created: ${email}`);
}

async function seedServices() {
  const count = await Service.countDocuments();
  const force = process.argv.includes('--force');
  if (count > 0 && !force) {
    console.log(`[seed] Services already exist (${count}) — skipping (use --force to re-seed)`);
    return;
  }
  if (force && count > 0) {
    await Service.deleteMany({});
    console.log('[seed] Existing services cleared (--force)');
  }

  const services = [
    {
      title: 'False Ceiling',
      slug: 'false-ceiling',
      category: 'false-ceiling',
      shortDescription: 'Sculpted overhead architectures blending architectural lights and minimalist coves.',
      fullDescription: 'Our bespoke false ceilings elevate horizontal spatial boundaries. We design coves, acoustic details, and flush linear slot diffusors for a premium result.',
      pricingRange: '₹150 – ₹300 per sq ft',
      benefits: ['Seamless integration of low-glare lights', 'Enhanced acoustics & sound insulation', 'Concealed smart wiring and conduits'],
      heroBanner: 'https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?w=1200&q=80&auto=format&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?w=800&q=80&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1600566752355-35792bedcfea?w=800&q=80&auto=format&fit=crop',
      ],
      isActive: true, order: 1,
    },
    {
      title: 'Modular Kitchen',
      slug: 'modular-kitchen',
      category: 'modular-kitchen',
      shortDescription: 'High-performance culinary zones with premium soft-close mechanics.',
      fullDescription: 'Designed with ergonomic flow in mind, our modular kitchens use premium quartz worktops, lacquered acrylic doors, and custom hardware.',
      pricingRange: '₹2,50,000 – ₹8,00,000',
      benefits: ['Waterproof BWR marine ply cores', 'Soft-close hardware with lifetime warranty', 'Custom quartz countertops'],
      heroBanner: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1200&q=80&auto=format&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&q=80&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1565183997392-2f6f122e5912?w=800&q=80&auto=format&fit=crop',
      ],
      isActive: true, order: 2,
    },
    {
      title: 'Wardrobe Design',
      slug: 'wardrobe-design',
      category: 'wardrobe-design',
      shortDescription: 'Floor-to-ceiling storage units with tinted glass facings and modular drawers.',
      fullDescription: 'Custom closets engineered to optimize space. Motion-sensor LEDs, leatherette lining, and sliding soft-close profiles.',
      pricingRange: '₹1,20,000 – ₹4,50,000',
      benefits: ['Integrated motion-sensor LEDs', 'Premium leatherette-lined organizers', 'Glass sliding systems'],
      heroBanner: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=1200&q=80&auto=format&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=800&q=80&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800&q=80&auto=format&fit=crop',
      ],
      isActive: true, order: 3,
    },
    {
      title: 'PVC Panel & Wall Flutes',
      slug: 'pvc-panel',
      category: 'pvc-panel',
      shortDescription: 'Contemporary fluted panels and WPC composites for architectural walls.',
      fullDescription: 'Create textured focal walls using zero-maintenance fluted PVC and WPC panels. Available in charcoal, oak, walnut and marble finishes.',
      pricingRange: '₹80 – ₹180 per sq ft',
      benefits: ['100% moisture and termite resistant', 'Adds vertical depth to flat walls', 'Fast, dust-free dry installation'],
      heroBanner: 'https://images.unsplash.com/photo-1618221381711-42ca8ab6e908?w=1200&q=80&auto=format&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1618221381711-42ca8ab6e908?w=800&q=80&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?w=800&q=80&auto=format&fit=crop',
      ],
      isActive: true, order: 4,
    },
    {
      title: 'Wallpaper & Murals',
      slug: 'wallpaper',
      category: 'wallpaper',
      shortDescription: 'High-end fabric backings and custom textured wallpapers.',
      fullDescription: 'Premium woven fabric wallcoverings, linen textures, metallic gold leaf accents and bespoke customised murals.',
      pricingRange: '₹3,500 – ₹12,000 per roll',
      benefits: ['Eco-friendly breathable materials', 'Metallic leaf finishes', 'Professional joint-free alignment'],
      heroBanner: 'https://images.unsplash.com/photo-1615529182904-14819c35db37?w=1200&q=80&auto=format&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1615529182904-14819c35db37?w=800&q=80&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1585412459212-8a06f42bae3d?w=800&q=80&auto=format&fit=crop',
      ],
      isActive: true, order: 5,
    },
    {
      title: 'TV Unit & Media Consoles',
      slug: 'tv-unit',
      category: 'tv-unit',
      shortDescription: 'Suspended glass consoles with hidden cable management.',
      fullDescription: 'Custom media centers with sintered stone slabs, floating timber drawers, brass inlay borders, and hidden wire channels.',
      pricingRange: '₹80,000 – ₹2,50,000',
      benefits: ['Zero-visibility wire routing', 'Italian sintered stone backing', 'Soft warm backlighting'],
      heroBanner: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?w=1200&q=80&auto=format&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?w=800&q=80&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800&q=80&auto=format&fit=crop',
      ],
      isActive: true, order: 6,
    },
    {
      title: 'Bedroom Interior',
      slug: 'bedroom',
      category: 'bedroom',
      shortDescription: 'Bespoke bedroom sanctuaries with custom headboards.',
      fullDescription: 'Premium resting spaces with upholstered headboards, integrated bedside tables, walk-in closets, and sensory lighting.',
      pricingRange: '₹4,00,000 – ₹10,00,000',
      benefits: ['Acoustic headboard padding', 'Sensor-controlled path lights', 'Custom vanity integrations'],
      heroBanner: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=1200&q=80&auto=format&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=800&q=80&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&q=80&auto=format&fit=crop',
      ],
      isActive: true, order: 7,
    },
    {
      title: 'Living Room Interior',
      slug: 'living-room',
      category: 'living-room',
      shortDescription: 'Luxury gathering halls styled with marble, warm brass and custom seating.',
      fullDescription: 'Custom sofa layouts, architectural media backdrops, decorative ceiling grids, and display shelving with metal profiles.',
      pricingRange: '₹5,00,000 – ₹15,00,000',
      benefits: ['Open-concept zoning', 'Curated material match sheets', 'Premium marble accent walls'],
      heroBanner: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1200&q=80&auto=format&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=800&q=80&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800&q=80&auto=format&fit=crop',
      ],
      isActive: true, order: 8,
    },
    {
      title: 'Office Interior',
      slug: 'office',
      category: 'office',
      shortDescription: 'Ergonomic workspace layouts with soundproof glass and timber desks.',
      fullDescription: 'High-performance environments with custom desks, acoustic wood panels, library shelves, and multi-tier work lighting.',
      pricingRange: '₹3,50,000 – ₹12,00,000',
      benefits: ['Acoustic wood panel soundproofing', 'Height-adjustable desk options', 'Library styling with glass framing'],
      heroBanner: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=1200&q=80&auto=format&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=800&q=80&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80&auto=format&fit=crop',
      ],
      isActive: true, order: 9,
    },
    {
      title: 'Commercial Space',
      slug: 'commercial',
      category: 'commercial',
      shortDescription: 'End-to-end design for retail, hospitality and commercial environments.',
      fullDescription: 'Retail stores, restaurants, hotel lobbies — designed with brand identity, footfall flow, and luxury finish in mind.',
      pricingRange: 'Custom quote',
      benefits: ['Brand-aligned design language', 'High-traffic durable materials', 'Full project management'],
      heroBanner: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&q=80&auto=format&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&q=80&auto=format&fit=crop',
      ],
      isActive: true, order: 10,
    },
  ];

  await Service.insertMany(services);
  console.log(`[seed] ${services.length} services created`);
}

async function seedGallery() {
  const count = await Gallery.countDocuments();
  if (count > 0) {
    console.log(`[seed] Gallery already exists (${count}) — skipping`);
    return;
  }

  // Placeholder images — replace with real Cloudinary URLs after upload
  const items = [
    { imageUrl: 'https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?w=600', publicId: 'seed/gallery-1', category: 'false-ceiling', alt: 'Premium linear cove ceiling' },
    { imageUrl: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=600', publicId: 'seed/gallery-2', category: 'living-room',  alt: 'Luxury living room with gold panels' },
    { imageUrl: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=600', publicId: 'seed/gallery-3', category: 'modular-kitchen', alt: 'Sleek matte kitchen layout' },
    { imageUrl: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=600', publicId: 'seed/gallery-4', category: 'wardrobe-design', alt: 'Tinted glass luxury wardrobe' },
    { imageUrl: 'https://images.unsplash.com/photo-1618221381711-42ca8ab6e908?w=600', publicId: 'seed/gallery-5', category: 'pvc-panel',  alt: 'Fluted wood panel accent wall' },
    { imageUrl: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?w=600', publicId: 'seed/gallery-6', category: 'tv-unit',    alt: 'Stone TV background console' },
    { imageUrl: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=600', publicId: 'seed/gallery-7', category: 'bedroom',     alt: 'Master suite with sensory lighting' },
    { imageUrl: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=600', publicId: 'seed/gallery-8', category: 'office',      alt: 'Executive wooden office desk' },
  ];

  await Gallery.insertMany(items);
  console.log(`[seed] ${items.length} gallery items created`);
}

async function seedTestimonials() {
  const count = await Testimonial.countDocuments();
  if (count > 0) {
    console.log(`[seed] Testimonials already exist (${count}) — skipping`);
    return;
  }

  const testimonials = [
    {
      customerName: 'Aditya Sen',
      rating: 5,
      reviewText: 'MM Interior transformed our 3 BHK into a masterpiece. The false ceiling and glass wardrobes look absolutely stunning. Their eye for detail is unmatched.',
      isActive: true,
    },
    {
      customerName: 'Karan Malhotra',
      rating: 5,
      reviewText: 'Highly professional experience. The clean lines, fluted wall accents, and matte black kitchen they designed are exactly what we wanted.',
      isActive: true,
    },
    {
      customerName: 'Neha Vyas',
      rating: 5,
      reviewText: 'The multi-level lighting in our bedroom has completely changed how we relax. The custom upholstered wall is absolute luxury. Highly recommended!',
      isActive: true,
    },
    {
      customerName: 'Priya Sharma',
      rating: 4,
      reviewText: 'Great execution and very professional team. The living room design exceeded our expectations. Minor delays but the final result was worth it.',
      isActive: true,
    },
  ];

  await Testimonial.insertMany(testimonials);
  console.log(`[seed] ${testimonials.length} testimonials created`);
}

async function seedSettings() {
  const existing = await Settings.findOne();
  if (existing) {
    console.log('[seed] Settings already exist — skipping');
    return;
  }

  await Settings.create({
    heroSlides: [
      { imageUrl: 'https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?w=1920', title: 'Luxury Interior Design', subtitle: 'Transform your space into a masterpiece' },
      { imageUrl: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1920', title: 'Modern Living Spaces',   subtitle: 'Elegance meets functionality in every corner' },
      { imageUrl: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1920', title: 'Bespoke Designs',        subtitle: 'Crafted to reflect your unique style' },
    ],
    aboutText: 'MM Interior was established with a singular focus: to elevate residential and commercial spaces from simple utility to high-end sensory environments. We believe that true luxury resides in carefully chosen materials, clean lines, and deliberate lighting.',
    missionStatement: '"To build space experiences that feel calm, sophisticated, and complete — replacing standard designs with premium, bespoke interior architectures."',
    aboutImages: [
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800',
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=800',
    ],
    phone: '+91 98765 43210',
    whatsapp: '919876543210',
    email: 'design@mminterior.com',
    address: 'S-45, Phase II, DLF Golf Course Road, Sector 54, Gurugram, HR - 122002',
    mapsEmbedUrl: 'https://maps.google.com/maps?q=62JG+MFM,+Kargahir,+Kenduadihi,+Bankura,+West+Bengal+722102&t=&z=13&ie=UTF8&iwloc=&output=embed',
    footerTagline: 'Designing spaces, enriching lives.',
    copyrightText: `© ${new Date().getFullYear()} MM Interior. All rights reserved.`,
    socialLinks: {
      facebook:  'https://facebook.com',
      instagram: 'https://instagram.com',
      youtube:   'https://youtube.com',
      pinterest: 'https://pinterest.com',
    },
  });

  console.log('[seed] Default settings created');
}

async function seedProjects() {
  const count = await Project.countDocuments();
  if (count > 0) {
    console.log(`[seed] Projects already exist (${count}) — skipping`);
    return;
  }

  const projects = [
    {
      title: 'The Gilded Residence',
      description: 'A full-bleed luxurious penthouse renovation featuring sintered stone slabs, custom linear lighting coves, and premium glass sliding wardrobes.',
      location: 'Gurugram, DLF Phase 5',
      budgetRange: '₹45,00,000',
      startDate: new Date('2025-10-01'),
      endDate: new Date('2026-02-15'),
      thumbnail: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800',
      images: [
        'https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?w=800',
        'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800',
      ],
    },
    {
      title: 'Minimalist Monolith Villa',
      description: 'A study in matte blacks, raw concrete tiles, and warm-white accents, achieving the ultimate high-end editorial feel.',
      location: 'New Delhi, Vasant Vihar',
      budgetRange: '₹65,00,000',
      startDate: new Date('2025-06-15'),
      endDate: new Date('2025-12-20'),
      thumbnail: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800',
      images: [
        'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=800',
        'https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=800',
      ],
    },
  ];

  await Project.insertMany(projects);
  console.log(`[seed] ${projects.length} projects created`);
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('─────────────────────────────────────────');
  console.log('  MM Interior — Database Seed Script');
  console.log('─────────────────────────────────────────');

  await connect();

  await seedAdmin();
  await seedServices();
  await seedGallery();
  await seedTestimonials();
  await seedSettings();
  await seedProjects();

  console.log('─────────────────────────────────────────');
  console.log('  Seed complete.');
  console.log('─────────────────────────────────────────');

  await disconnect();
  process.exit(0);
}

main().catch((err) => {
  console.error('[seed] Fatal error:', err);
  process.exit(1);
});
