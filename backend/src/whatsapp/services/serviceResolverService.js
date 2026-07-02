'use strict';

const Service = require('../../models/Service.js');

/**
 * Returns a generic fallback response when no service match is found.
 * @returns {{ type: string, title: string, description: string, images: Array, buttons: Array }}
 */
function buildGeneralResponse() {
  return {
    type: 'general',
    title: 'MM Interior Design',
    description: 'We offer premium interior design services. How can we help you today?',
    images: [],
    buttons: [],
  };
}

/**
 * Resolves a WhatsApp message to a service response.
 * Extracts the first meaningful word from the message and attempts to match
 * a Service document by slug. Falls back to a general response on no match
 * or any DB error — never propagates a 500.
 *
 * @param {string} message - Incoming WhatsApp message text
 * @returns {Promise<{ type: string, title: string, description: string, images: Array, buttons: Array }>}
 */
async function resolve(message) {
  // Extract keyword: first meaningful word, lowercased
  const keyword = (message || '')
    .trim()
    .split(/\s+/)
    .find((word) => word.length > 0) || '';

  if (!keyword) {
    return buildGeneralResponse();
  }

  try {
    const service = await Service.findOne({
      slug: { $regex: keyword.toLowerCase(), $options: 'i' },
    }).lean();

    if (!service) {
      return buildGeneralResponse();
    }

    return {
      type: 'service',
      title: service.title,
      description: service.shortDescription,
      images: (service.images || []).slice(0, 3),
      buttons: ['Book Site Visit', 'Talk to Designer', 'Get Quotation'],
    };
  } catch (err) {
    console.error('[serviceResolverService] DB error during service lookup:', err);
    return buildGeneralResponse();
  }
}

module.exports = { resolve };
