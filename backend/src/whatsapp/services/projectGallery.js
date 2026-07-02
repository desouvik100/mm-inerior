'use strict';

/**
 * Project Gallery — Production Quality
 * Fetches relevant projects from MongoDB.
 * Never returns empty — falls back to recent projects.
 *
 * Requirements: 4.1, 4.2, 4.3
 */

const _defaultProject = require('../../models/Project.js');

/** Maximum number of Project_Card items returned per gallery request (Req 4.1) */
const MAX_GALLERY_ITEMS = 3;

/**
 * Internal model reference — allows tests to inject a mock via _setProjectModel().
 * Production code always uses the real Mongoose model set at module load.
 * @type {object}
 */
let _ProjectModel = _defaultProject;

/**
 * Inject a replacement Project model — for unit testing only.
 * Call with the real model or a mock that implements .find().
 * @param {object} model
 */
function _setProjectModel(model) {
  _ProjectModel = model;
}

/**
 * Build a regex search term from a budget label.
 * Strips currency symbols and dashes for flexible matching.
 * @param {string} budgetLabel
 * @returns {string}
 */
function buildSearchTerm(budgetLabel) {
  // Extract first number from label for partial matching
  const numMatch = budgetLabel.replace(/[₹,]/g, '').match(/\d+/);
  return numMatch ? numMatch[0] : budgetLabel.replace(/[₹–,]/g, '').trim();
}

/**
 * Build the $or query conditions that match a service slug against all available
 * service-related fields in the Project schema (serviceSlug, category, title).
 * This ensures service-matching works even when optional fields are absent.
 *
 * @param {string} serviceSlug
 * @returns {Object[]}  - Array of MongoDB $or conditions
 */
function buildServiceConditions(serviceSlug) {
  return [
    { serviceSlug: { $regex: serviceSlug, $options: 'i' } },
    { category:    { $regex: serviceSlug, $options: 'i' } },
    { title:       { $regex: serviceSlug, $options: 'i' } },
  ];
}

/**
 * Fetch up to 3 projects preferring those that match the customer's service slug
 * and budget range. Falls back to any 3 recent projects when no matching projects
 * exist, so the result is never empty.
 *
 * Strategy (in priority order):
 *   1. service slug + budget range   (best match — Req 4.2)
 *   2. service slug only             (partial match — Req 4.2)
 *   3. budget range only             (partial match)
 *   4. any 3 recent projects         (fallback — Req 4.3, never returns empty)
 *
 * @param {string} serviceSlug  - Slug of the service selected by the customer
 * @param {string} budgetLabel  - Budget display label e.g. "₹50,000 – ₹1,00,000"
 * @returns {Promise<Object[]>}  - Array of 1–3 project documents (Req 4.1)
 */
async function fetchProjects(serviceSlug, budgetLabel) {
  const searchTerm = buildSearchTerm(budgetLabel || '');

  // 1. Best match: service slug + budget range (Req 4.2)
  if (serviceSlug && searchTerm) {
    const matched = await _ProjectModel.find({
      $or: buildServiceConditions(serviceSlug),
      budgetRange: { $regex: searchTerm, $options: 'i' },
    })
      .sort({ createdAt: -1 })
      .limit(MAX_GALLERY_ITEMS)
      .lean();

    if (matched && matched.length > 0) {
      return matched;
    }
  }

  // 2. Service-only match (ignore budget) (Req 4.2)
  if (serviceSlug) {
    const serviceOnly = await _ProjectModel.find({
      $or: buildServiceConditions(serviceSlug),
    })
      .sort({ createdAt: -1 })
      .limit(MAX_GALLERY_ITEMS)
      .lean();

    if (serviceOnly && serviceOnly.length > 0) {
      return serviceOnly;
    }
  }

  // 3. Budget-only match (ignore service)
  if (searchTerm) {
    const budgetOnly = await _ProjectModel.find({
      budgetRange: { $regex: searchTerm, $options: 'i' },
    })
      .sort({ createdAt: -1 })
      .limit(MAX_GALLERY_ITEMS)
      .lean();

    if (budgetOnly && budgetOnly.length > 0) {
      return budgetOnly;
    }
  }

  // 4. Final fallback: any 3 recent projects — never return empty (Req 4.3)
  const recent = await _ProjectModel.find({})
    .sort({ createdAt: -1 })
    .limit(MAX_GALLERY_ITEMS)
    .lean();

  return recent || [];
}

const MAX_DESCRIPTION_LENGTH = 120;

/**
 * Format a project document as a premium WhatsApp caption.
 * Description is truncated to 120 characters (Req 4.4).
 * @param {Object} project
 * @returns {string}
 */
function formatCaption(project) {
  const lines = [];

  lines.push(`🏡 *${project.title}*`);

  if (project.location && project.location.trim()) {
    lines.push(`📍 ${project.location.trim()}`);
  }

  if (project.description && project.description.trim()) {
    const desc = project.description.trim();
    const truncated =
      desc.length > MAX_DESCRIPTION_LENGTH
        ? desc.slice(0, MAX_DESCRIPTION_LENGTH).trimEnd() + '…'
        : desc;
    lines.push('');
    lines.push(truncated);
  }

  if (project.budgetRange && project.budgetRange.trim()) {
    lines.push('');
    lines.push(`💰 Estimated Budget: ${project.budgetRange}`);
  }

  if (project.timeline && project.timeline.trim()) {
    lines.push(`⏱ Estimated Timeline: ${project.timeline}`);
  }

  return lines.join('\n');
}

/**
 * Build the closing action menu shown after gallery delivery.
 * Option order follows Req 4.6 canonical ClosingPrompt.
 * @param {string} serviceTitle
 * @returns {string}
 */
function buildClosingMenu(serviceTitle) {
  return (
    `We hope these designs inspire you for your *${serviceTitle || 'project'}*.\n\n` +
    'How would you like to proceed?\n\n' +
    '1️⃣  View More Designs\n' +
    '2️⃣  Book a Site Visit\n' +
    '3️⃣  Talk to a Designer\n' +
    '4️⃣  Request a Free Quotation\n\n' +
    'Reply with a number to proceed.'
  );
}

/**
 * Map a closing menu selection to an action type.
 * Numbering matches the canonical ClosingPrompt (Req 4.6):
 *   1 → View More Designs
 *   2 → Book a Site Visit
 *   3 → Talk to a Designer
 *   4 → Request a Free Quotation
 *
 * @param {string} message
 * @returns {'site_visit'|'handover'|'quotation'|'more_designs'|null}
 */
function matchClosingAction(message) {
  const trimmed = message.trim().toLowerCase();
  const num = parseInt(trimmed, 10);

  if (num === 1 || trimmed.includes('more') || trimmed.includes('view')) return 'more_designs';
  if (num === 2 || trimmed.includes('site visit') || trimmed.includes('visit')) return 'site_visit';
  if (num === 3 || trimmed.includes('designer') || trimmed.includes('talk')) return 'handover';
  if (num === 4 || trimmed.includes('quot') || trimmed.includes('price') || trimmed.includes('cost')) return 'quotation';

  return null;
}

module.exports = { fetchProjects, formatCaption, buildClosingMenu, matchClosingAction, _setProjectModel };
