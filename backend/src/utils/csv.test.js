/**
 * Unit tests for utils/csv.js — convertLeadsToCSV helper
 * Validates: Requirements 12.7
 */

import { describe, it, expect } from 'vitest';
import { convertLeadsToCSV, escapeCSV } from './csv.js';

// ---------------------------------------------------------------------------
// escapeCSV
// ---------------------------------------------------------------------------
describe('escapeCSV', () => {
  it('returns a plain value unchanged', () => {
    expect(escapeCSV('hello')).toBe('hello');
  });

  it('returns empty string for null', () => {
    expect(escapeCSV(null)).toBe('');
  });

  it('returns empty string for undefined', () => {
    expect(escapeCSV(undefined)).toBe('');
  });

  it('wraps value in quotes when it contains a comma', () => {
    expect(escapeCSV('hello, world')).toBe('"hello, world"');
  });

  it('wraps value in quotes when it contains a double-quote', () => {
    expect(escapeCSV('say "hi"')).toBe('"say ""hi"""');
  });

  it('wraps value in quotes when it contains a newline', () => {
    expect(escapeCSV('line1\nline2')).toBe('"line1\nline2"');
  });

  it('wraps value in quotes when it contains a carriage return', () => {
    expect(escapeCSV('line1\rline2')).toBe('"line1\rline2"');
  });

  it('converts numbers to string', () => {
    expect(escapeCSV(42)).toBe('42');
  });

  it('converts a Date object to its string representation', () => {
    const d = new Date('2024-01-15T00:00:00.000Z');
    expect(escapeCSV(d)).toBe(String(d));
  });
});

// ---------------------------------------------------------------------------
// convertLeadsToCSV — header row
// ---------------------------------------------------------------------------
describe('convertLeadsToCSV — header row', () => {
  it('produces the correct header as the first line', () => {
    const csv = convertLeadsToCSV([]);
    expect(csv).toBe(
      'Name,Phone,Email,Location,Service Type,Budget,Description,Type,Status,Created Date'
    );
  });

  it('header contains exactly 10 columns', () => {
    const headerLine = convertLeadsToCSV([]).split('\n')[0];
    // Headers with spaces are not quoted, so a simple split works here
    expect(headerLine.split(',').length).toBe(10);
  });
});

// ---------------------------------------------------------------------------
// convertLeadsToCSV — data rows
// ---------------------------------------------------------------------------
describe('convertLeadsToCSV — data rows', () => {
  const mockLead = {
    name: 'John Doe',
    phone: '9876543210',
    email: 'john@example.com',
    location: 'Mumbai',
    serviceType: 'false-ceiling',
    budget: '50000-100000',
    description: 'Need false ceiling for living room',
    type: 'quotation',
    status: 'new',
    createdAt: new Date('2024-06-01T10:00:00.000Z'),
  };

  it('produces one header line + one data line for a single lead', () => {
    const lines = convertLeadsToCSV([mockLead]).split('\n');
    expect(lines).toHaveLength(2);
  });

  it('data row contains the correct field values in order', () => {
    const lines = convertLeadsToCSV([mockLead]).split('\n');
    const dataRow = lines[1];
    expect(dataRow).toContain('John Doe');
    expect(dataRow).toContain('9876543210');
    expect(dataRow).toContain('john@example.com');
    expect(dataRow).toContain('Mumbai');
    expect(dataRow).toContain('false-ceiling');
    expect(dataRow).toContain('50000-100000');
    expect(dataRow).toContain('Need false ceiling for living room');
    expect(dataRow).toContain('quotation');
    expect(dataRow).toContain('new');
  });

  it('produces N+1 lines for N leads', () => {
    const leads = [mockLead, { ...mockLead, name: 'Jane Doe' }, { ...mockLead, name: 'Alice' }];
    const lines = convertLeadsToCSV(leads).split('\n');
    expect(lines).toHaveLength(4); // 1 header + 3 data rows
  });

  it('handles empty string fields without quoting them unnecessarily', () => {
    const lead = { ...mockLead, email: '', location: '', serviceType: '', budget: '', description: '' };
    const lines = convertLeadsToCSV([lead]).split('\n');
    const dataRow = lines[1];
    // Multiple consecutive commas for empty fields
    expect(dataRow).toContain('John Doe,9876543210,,,,,');
  });

  it('escapes commas inside field values by wrapping in quotes', () => {
    const lead = { ...mockLead, description: 'Living room, bedroom, and kitchen' };
    const csv = convertLeadsToCSV([lead]);
    expect(csv).toContain('"Living room, bedroom, and kitchen"');
  });

  it('escapes double-quotes inside field values', () => {
    const lead = { ...mockLead, description: 'He said "great work"' };
    const csv = convertLeadsToCSV([lead]);
    expect(csv).toContain('"He said ""great work"""');
  });

  it('handles null/undefined optional fields gracefully', () => {
    const lead = {
      name: 'Test User',
      phone: '1234567890',
      email: null,
      location: undefined,
      serviceType: null,
      budget: undefined,
      description: null,
      type: 'contact',
      status: 'new',
      createdAt: new Date('2024-01-01T00:00:00.000Z'),
    };
    expect(() => convertLeadsToCSV([lead])).not.toThrow();
    const lines = convertLeadsToCSV([lead]).split('\n');
    expect(lines).toHaveLength(2);
  });
});

// ---------------------------------------------------------------------------
// convertLeadsToCSV — Mongoose document support
// ---------------------------------------------------------------------------
describe('convertLeadsToCSV — Mongoose-like documents', () => {
  it('calls toObject() on Mongoose documents when available', () => {
    const mockMongooseLead = {
      toObject: () => ({
        name: 'Mongoose User',
        phone: '9999999999',
        email: 'mongoose@example.com',
        location: 'Delhi',
        serviceType: 'wardrobe-design',
        budget: '20000',
        description: 'Custom wardrobe',
        type: 'quotation',
        status: 'in-progress',
        createdAt: new Date('2024-03-10T00:00:00.000Z'),
      }),
    };

    const csv = convertLeadsToCSV([mockMongooseLead]);
    expect(csv).toContain('Mongoose User');
    expect(csv).toContain('9999999999');
    expect(csv).toContain('wardrobe-design');
  });
});
