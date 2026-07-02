'use strict';

/**
 * companyConfig.js — Central brand configuration for the white-label template.
 *
 * TO ONBOARD A NEW CLIENT:
 * Update these values (or override via environment variables) to rebrand the
 * entire application — bot messages, admin panel, email templates, and SEO.
 *
 * Environment variable overrides take precedence over the defaults below.
 */

const config = {
  // ── Company Identity ───────────────────────────────────────────────────────
  name:        process.env.COMPANY_NAME        || 'MM Interior',
  tagline:     process.env.COMPANY_TAGLINE     || 'Crafting beautiful, functional spaces',
  shortName:   process.env.COMPANY_SHORT_NAME  || 'MM',
  legalName:   process.env.COMPANY_LEGAL_NAME  || 'MM Interior',
  industry:    process.env.COMPANY_INDUSTRY    || 'Interior Design',

  // ── Contact Details ────────────────────────────────────────────────────────
  phone:       process.env.COMPANY_PHONE       || '+91 98765 43210',
  whatsapp:    process.env.COMPANY_WHATSAPP    || '919876543210',
  email:       process.env.COMPANY_EMAIL       || 'design@mminterior.com',
  website:     process.env.COMPANY_WEBSITE     || 'https://mminterior.com',

  // ── Address ────────────────────────────────────────────────────────────────
  address:     process.env.COMPANY_ADDRESS     || 'S-45, Phase II, DLF Golf Course Road, Sector 54, Gurugram, HR - 122002',
  city:        process.env.COMPANY_CITY        || 'Gurugram',
  state:       process.env.COMPANY_STATE       || 'Haryana',
  country:     process.env.COMPANY_COUNTRY     || 'India',
  pincode:     process.env.COMPANY_PINCODE     || '122002',
  mapsEmbedUrl: process.env.COMPANY_MAPS_URL   || 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3666.3126439575635!2d87.0235955753201!3d23.231707479027694!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39f7af004d886b47%3A0x3a89869d2a64c006!2sM.m%20interior!5e0!3m2!1sen!2sin!4v1782484974822!5m2!1sen!2sin',

  // ── Business Hours ─────────────────────────────────────────────────────────
  businessHours: process.env.COMPANY_HOURS     || 'Mon–Sat: 9:00 AM – 7:00 PM',

  // ── Branding Strings ───────────────────────────────────────────────────────
  footerTagline:   process.env.COMPANY_FOOTER_TAGLINE   || 'Crafting premium luxury interior spaces that blend elegant editorial styling with high-performance modern living.',
  footerQuote:     process.env.COMPANY_FOOTER_QUOTE     || '"Every space tells a story. We simply make it unforgettable."',
  copyrightText:   process.env.COMPANY_COPYRIGHT        || `© ${new Date().getFullYear()} MM Interior. All rights reserved.`,
  developerCredit: process.env.DEVELOPER_CREDIT         || 'Verdixa',
  developerUrl:    process.env.DEVELOPER_URL            || '/',

  // ── Social Links ───────────────────────────────────────────────────────────
  socialLinks: {
    instagram: process.env.SOCIAL_INSTAGRAM || '',
    facebook:  process.env.SOCIAL_FACEBOOK  || '',
    youtube:   process.env.SOCIAL_YOUTUBE   || '',
    pinterest: process.env.SOCIAL_PINTEREST || '',
  },

  // ── WhatsApp Bot Messages ─────────────────────────────────────────────────
  bot: {
    welcomeMessage:    process.env.BOT_WELCOME_MSG     || `Thank you for contacting us. We are delighted to help you create beautiful, functional, and elegant spaces for your home or business.`,
    noServicesMessage: process.env.BOT_NO_SERVICES_MSG || 'Our services will be available shortly. Please check back soon.',
    siteVisitConfirm:  process.env.BOT_SITE_VISIT_MSG  || 'Our team will contact you shortly to confirm the date and time.\n\nWe look forward to meeting you! 🏡',
    quotationConfirm:  process.env.BOT_QUOTATION_MSG   || 'Our team will prepare a detailed estimate and share it with you shortly.',
    handoverMsg:       process.env.BOT_HANDOVER_MSG    || 'A member of our design team will be with you shortly.',
    thankYouMsg:       process.env.BOT_THANKYOU_MSG    || 'Our designer will contact you shortly. Have a wonderful day. 🙏',
    whatsappMessage:   process.env.BOT_WA_INIT_MSG     || 'Hi! I am interested in your interior design services.',
  },

  // ── Admin Panel ────────────────────────────────────────────────────────────
  admin: {
    panelName:  process.env.ADMIN_PANEL_NAME  || 'MM',
    panelLabel: process.env.ADMIN_PANEL_LABEL || 'PORTAL',
    seedEmail:  process.env.SEED_ADMIN_EMAIL  || 'admin@mminterior.com',
  },
};

module.exports = config;
