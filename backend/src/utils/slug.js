/**
 * Generates a URL-safe slug from a string.
 * - Converts to lowercase
 * - Trims leading/trailing whitespace
 * - Replaces spaces and underscores with hyphens
 * - Strips all non-alphanumeric characters (except hyphens)
 * - Collapses multiple consecutive hyphens into one
 *
 * @param {string} str - The input string to slugify
 * @returns {string} The URL-safe slug
 */
const generateSlug = (str) => {
  if (!str || typeof str !== 'string') return '';

  return str
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, '-')        // spaces and underscores → hyphen
    .replace(/[^a-z0-9-]/g, '')     // strip everything except alphanumerics and hyphens
    .replace(/-{2,}/g, '-')         // collapse consecutive hyphens
    .replace(/^-+|-+$/g, '');       // strip leading/trailing hyphens
};

module.exports = { generateSlug };
