/**
 * CSV export utility for Lead records.
 *
 * @module utils/csv
 */

/**
 * Escapes a single CSV field value.
 *
 * Rules (RFC 4180):
 * - If the value contains a comma, double-quote, or newline, wrap it in double quotes.
 * - Any double-quote characters inside the value are escaped by doubling them ("").
 * - null/undefined values are rendered as empty strings.
 *
 * @param {*} value - The raw field value
 * @returns {string} A safely escaped CSV field string
 */
export const escapeCSV = (value) => {
  if (value === null || value === undefined) return '';
  const str = String(value);
  // Wrap in quotes if the value contains a comma, double-quote, or newline
  if (str.includes('"') || str.includes(',') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

/**
 * Converts an array of Lead objects (Mongoose documents or plain objects)
 * into a CSV-formatted string.
 *
 * Column order: Name, Phone, Email, Location, Service Type, Budget,
 *               Description, Type, Status, Created Date
 *
 * @param {Array<Object>} leads - Array of Lead documents or plain objects
 * @returns {string} CSV string with header row followed by one row per lead
 */
export const convertLeadsToCSV = (leads) => {
  const headers = [
    'Name',
    'Phone',
    'Email',
    'Location',
    'Service Type',
    'Budget',
    'Description',
    'Type',
    'Status',
    'Created Date',
  ];

  const headerRow = headers.join(',');

  if (!leads || leads.length === 0) {
    return headerRow;
  }

  const rows = leads.map((lead) => {
    // Support both Mongoose documents (with .toObject()) and plain objects
    const doc = typeof lead.toObject === 'function' ? lead.toObject() : lead;

    return [
      doc.name,
      doc.phone,
      doc.email,
      doc.location,
      doc.serviceType,
      doc.budget,
      doc.description,
      doc.type,
      doc.status,
      doc.createdAt,
    ].map(escapeCSV).join(',');
  });

  return [headerRow, ...rows].join('\n');
};
