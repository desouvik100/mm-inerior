'use strict';

/**
 * Service Menu Builder — Production Quality
 * Fetches active services from MongoDB and builds a premium welcome message.
 */

const Service = require('../../models/Service.js');

// Emoji number map for up to 10 services
const NUMBER_EMOJIS = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];

// Service aliases for fuzzy matching — maps slug fragments to alias keywords.
// Requirement 2.4: all required alias groups must be present.
const SERVICE_ALIASES = {
  // ceiling → false-ceiling (Req 2.4)
  'false-ceiling': ['ceiling', 'false ceiling', 'pop ceiling', 'gypsum'],
  // kitchen / modular kitchen / need kitchen → modular-kitchen (Req 2.4)
  'modular-kitchen': ['kitchen', 'modular kitchen', 'need kitchen', 'kitchen design'],
  // wardrobe / cupboard / almirah → wardrobe (Req 2.4)
  wardrobe: ['wardrobe', 'cupboard', 'almirah', 'closet'],
  // pvc / wall panel → pvc-panel (Req 2.4)
  'pvc-panel': ['pvc', 'wall panel', 'pvc panel', 'panel'],
  // living / hall / drawing room → living-room (Req 2.4)
  'living-room': ['living', 'hall', 'drawing room', 'living room'],
  // tv / tv unit → tv-unit (Req 2.4)
  'tv-unit': ['tv', 'tv unit', 'media console', 'entertainment unit'],
  // Additional groups not in Req 2.4 — kept for backwards compatibility
  bedroom: ['bedroom', 'bed room'],
  office: ['office', 'commercial', 'workspace'],
  wallpaper: ['wallpaper', 'wall decor', 'wall covering'],
};

/**
 * Builds the premium welcome message and menu snapshot.
 * @returns {Promise<{ text: string, menuSnapshot: Array<{ index, slug, title }> }>}
 */
async function buildMenu() {
  const services = await Service.find({ isActive: true })
    .sort({ order: 1 })
    .select('title slug')
    .lean();

  if (!services || services.length === 0) {
    return {
      text:
        '👋 Welcome to *MM Interior*.\n\n' +
        'Thank you for contacting us.\n\n' +
        'Our services will be available shortly. Please check back soon.',
      menuSnapshot: [],
    };
  }

  const menuLines = services.map((svc, idx) => {
    const emoji = NUMBER_EMOJIS[idx] || `${idx + 1}.`;
    return `${emoji}  ${svc.title}`;
  });

  const text =
    '👋 Welcome to *MM Interior*.\n\n' +
    'Please choose the service you are interested in:\n\n' +
    menuLines.join('\n') +
    '\n\n' +
    'Reply with the number or simply type the service name.';

  const menuSnapshot = services.map((svc, idx) => ({
    index: idx + 1,
    slug: svc.slug,
    title: svc.title,
  }));

  return { text, menuSnapshot };
}

/**
 * Find a service from the menuSnapshot using fuzzy matching.
 * Supports: numeric index (fast-path — skips all fuzzy logic), exact title
 * match, partial title match, and alias map lookup.
 *
 * Requirements 2.2, 2.3: numeric input goes directly to index lookup;
 * natural-language input uses Fuzzy_Match (partial title + alias map).
 *
 * @param {string} message
 * @param {Array<{ index, slug, title }>} menuSnapshot
 * @returns {{ index, slug, title } | null}
 */
function matchService(message, menuSnapshot) {
  if (!message || !menuSnapshot || menuSnapshot.length === 0) return null;

  const trimmed = message.trim();

  // Guard against whitespace-only input after trimming
  if (!trimmed) return null;

  // ── Fast-path: pure numeric string (Req 2.3) ────────────────────────────
  // If the entire trimmed input is digits, treat it as a menu index and return
  // immediately — no fuzzy logic is applied.
  if (/^\d+$/.test(trimmed)) {
    const num = parseInt(trimmed, 10);
    if (num >= 1 && num <= menuSnapshot.length) {
      return menuSnapshot.find((item) => item.index === num) || null;
    }
    // Numeric input that is out of range → return null without fuzzy fallback.
    return null;
  }

  // ── Fuzzy matching for natural-language input (Req 2.3) ──────────────────
  const lower = trimmed.toLowerCase();

  // 1. Exact title match (case-insensitive)
  const exact = menuSnapshot.find((item) => item.title.toLowerCase() === lower);
  if (exact) return exact;

  // 2. Partial title match (Req 2.3 — Fuzzy_Match)
  const partial = menuSnapshot.find((item) => item.title.toLowerCase().includes(lower));
  if (partial) return partial;

  // 3. Alias map lookup (Req 2.4, 2.5)
  // Check every alias group; return the first matching service in the snapshot.
  for (const [slugFragment, aliases] of Object.entries(SERVICE_ALIASES)) {
    const aliasMatched = aliases.some((alias) => lower.includes(alias));
    if (aliasMatched) {
      const found = menuSnapshot.find((item) => item.slug.includes(slugFragment));
      if (found) return found;
    }
  }

  return null;
}

module.exports = { buildMenu, matchService, NUMBER_EMOJIS };
