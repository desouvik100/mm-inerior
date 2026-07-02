/**
 * WhatsApp URL helper utility.
 * Builds a wa.me deep-link with an optional pre-filled message.
 *
 * @module utils/whatsapp
 */

/**
 * Strips a phone number down to digits only, preserving an optional
 * leading '+' (international prefix).
 *
 * @param {string} phone - Raw phone string (e.g. "+91 98765-43210")
 * @returns {string} Cleaned phone string (e.g. "+919876543210")
 */
const cleanPhone = (phone) => {
  if (!phone || typeof phone !== 'string') return '';
  const trimmed = phone.trim();
  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');
  return hasPlus ? `+${digits}` : digits;
};

/**
 * Builds a WhatsApp wa.me URL with an optional pre-filled message.
 *
 * - Returns an empty string when `phone` is falsy or empty after cleaning.
 * - When `message` is falsy or empty, returns the URL without a `?text=` param.
 * - The phone number is stripped of all non-numeric characters except a
 *   leading '+' before being embedded in the URL.
 *
 * @param {string} phone   - The recipient's phone number (e.g. "+91 98765-43210")
 * @param {string} message - Optional pre-filled message text
 * @returns {string} Full wa.me URL, or empty string on invalid input
 *
 * @example
 * buildWhatsAppUrl('+91 98765-43210', 'Hello!')
 * // → 'https://wa.me/+919876543210?text=Hello!'
 *
 * buildWhatsAppUrl('919876543210', '')
 * // → 'https://wa.me/919876543210'
 */
const buildWhatsAppUrl = (phone, message) => {
  const cleanedPhone = cleanPhone(phone);
  if (!cleanedPhone) return '';

  const base = `https://wa.me/${cleanedPhone}`;

  if (!message || typeof message !== 'string' || message.trim() === '') {
    return base;
  }

  const encoded = encodeURIComponent(message);
  return `${base}?text=${encoded}`;
};

module.exports = { buildWhatsAppUrl, cleanPhone };
