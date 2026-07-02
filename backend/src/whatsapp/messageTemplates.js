/**
 * WhatsApp message template functions for MM Interior.
 * Uses WhatsApp markdown: *text* for bold formatting.
 */

/**
 * Returns a WhatsApp-ready message string for a service inquiry.
 * @param {string} serviceName - The name of the service the customer is interested in.
 * @param {string} customerName - The customer's name.
 * @returns {string}
 */
const serviceInquiryTemplate = (serviceName, customerName) =>
  `Hi ${customerName}! Thanks for your interest in our *${serviceName}* service. ` +
  `Here's some information about what we offer...`;

/**
 * Returns a WhatsApp-ready message string for a quotation request.
 * @param {{ name: string, serviceType: string, budget: string }} lead - The lead object.
 * @returns {string}
 */
const quotationTemplate = (lead) =>
  `Hello ${lead.name}! We received your quotation request for *${lead.serviceType}* ` +
  `with budget range ${lead.budget}. Our team will contact you shortly.`;

/**
 * Returns a WhatsApp-ready general inquiry greeting message.
 * @param {string} customerName - The customer's name.
 * @returns {string}
 */
const generalInquiryTemplate = (customerName) =>
  `Hi ${customerName}! Welcome to *MM Interior*. ` +
  `How can we help you today? Feel free to ask us anything about our interior design services.`;

module.exports = { serviceInquiryTemplate, quotationTemplate, generalInquiryTemplate };
