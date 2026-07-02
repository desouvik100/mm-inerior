/**
 * Unit tests for utils/whatsapp.js — buildWhatsAppUrl helper
 * Validates: Requirements 22.6
 */

import { describe, it, expect } from 'vitest';
import { buildWhatsAppUrl, cleanPhone } from './whatsapp.js';

// ---------------------------------------------------------------------------
// cleanPhone
// ---------------------------------------------------------------------------
describe('cleanPhone', () => {
  it('returns digits unchanged when no special chars', () => {
    expect(cleanPhone('919876543210')).toBe('919876543210');
  });

  it('preserves a leading + (international prefix)', () => {
    expect(cleanPhone('+919876543210')).toBe('+919876543210');
  });

  it('strips spaces and hyphens', () => {
    expect(cleanPhone('+91 98765-43210')).toBe('+919876543210');
  });

  it('strips parentheses and dots', () => {
    expect(cleanPhone('+1 (800) 555.1234')).toBe('+18005551234');
  });

  it('returns empty string for empty input', () => {
    expect(cleanPhone('')).toBe('');
  });

  it('returns empty string for null', () => {
    expect(cleanPhone(null)).toBe('');
  });

  it('returns empty string for undefined', () => {
    expect(cleanPhone(undefined)).toBe('');
  });

  it('returns empty string for non-string input', () => {
    expect(cleanPhone(123)).toBe('');
  });
});

// ---------------------------------------------------------------------------
// buildWhatsAppUrl — basic URL construction
// ---------------------------------------------------------------------------
describe('buildWhatsAppUrl', () => {
  it('builds a correct URL with phone and message', () => {
    const url = buildWhatsAppUrl('919876543210', 'Hello!');
    expect(url).toBe('https://wa.me/919876543210?text=Hello!');
  });

  it('builds a URL with international + prefix', () => {
    const url = buildWhatsAppUrl('+919876543210', 'Hi there');
    expect(url).toBe('https://wa.me/+919876543210?text=Hi%20there');
  });

  it('encodes spaces in the message', () => {
    const url = buildWhatsAppUrl('919876543210', 'Hello World');
    expect(url).toBe('https://wa.me/919876543210?text=Hello%20World');
  });

  it('encodes special characters in the message', () => {
    const url = buildWhatsAppUrl('919876543210', "I'm interested in False Ceiling & more!");
    expect(url).toContain('text=');
    expect(url).toContain(encodeURIComponent("I'm interested in False Ceiling & more!"));
  });

  it('strips formatting from phone before building URL', () => {
    const url = buildWhatsAppUrl('+91 98765-43210', 'Hey');
    expect(url).toBe('https://wa.me/+919876543210?text=Hey');
  });

  // -------------------------------------------------------------------------
  // Edge cases — empty / missing message
  // -------------------------------------------------------------------------
  it('returns base URL without ?text= when message is empty string', () => {
    const url = buildWhatsAppUrl('919876543210', '');
    expect(url).toBe('https://wa.me/919876543210');
    expect(url).not.toContain('?text=');
  });

  it('returns base URL without ?text= when message is whitespace only', () => {
    const url = buildWhatsAppUrl('919876543210', '   ');
    expect(url).toBe('https://wa.me/919876543210');
    expect(url).not.toContain('?text=');
  });

  it('returns base URL without ?text= when message is null', () => {
    const url = buildWhatsAppUrl('919876543210', null);
    expect(url).toBe('https://wa.me/919876543210');
  });

  it('returns base URL without ?text= when message is undefined', () => {
    const url = buildWhatsAppUrl('919876543210', undefined);
    expect(url).toBe('https://wa.me/919876543210');
  });

  // -------------------------------------------------------------------------
  // Edge cases — empty / missing phone
  // -------------------------------------------------------------------------
  it('returns empty string when phone is empty', () => {
    expect(buildWhatsAppUrl('', 'Hello')).toBe('');
  });

  it('returns empty string when phone is null', () => {
    expect(buildWhatsAppUrl(null, 'Hello')).toBe('');
  });

  it('returns empty string when phone is undefined', () => {
    expect(buildWhatsAppUrl(undefined, 'Hello')).toBe('');
  });

  it('returns empty string when phone contains only non-numeric chars', () => {
    expect(buildWhatsAppUrl('---', 'Hello')).toBe('');
  });

  // -------------------------------------------------------------------------
  // Real-world service CTA patterns (Requirement 22.6)
  // -------------------------------------------------------------------------
  it('generates correct service CTA URL pattern', () => {
    const phone = '+919876543210';
    const message = "I'm interested in your Modular Kitchen service. Please share more details.";
    const url = buildWhatsAppUrl(phone, message);
    expect(url).toMatch(/^https:\/\/wa\.me\/\+919876543210\?text=/);
    expect(url).toContain(encodeURIComponent(message));
  });

  it('generates correct project CTA URL pattern', () => {
    const phone = '919876543210';
    const message = "I'd like to discuss a project like Modern Living Room";
    const url = buildWhatsAppUrl(phone, message);
    expect(url).toMatch(/^https:\/\/wa\.me\/919876543210\?text=/);
  });

  it('generates correct floating FAB URL (no message)', () => {
    const url = buildWhatsAppUrl('+919876543210', '');
    expect(url).toBe('https://wa.me/+919876543210');
  });
});
