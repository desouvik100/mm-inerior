'use strict';

const mongoose = require('mongoose');
const { Schema } = mongoose;

const WhatsAppLeadSchema = new Schema({
  customerName: { type: String, required: true },
  phone:        { type: String, required: true, unique: true },
  whatsappNumber:   { type: String, default: '' },
  interestedService: { type: String, default: '' },
  source:       { type: String, default: 'WhatsApp' },
  priority:     { type: String, enum: ['Low', 'Medium', 'High', 'Urgent'], default: 'Medium' },
  status:       { type: String, enum: ['New', 'Contacted', 'Quotation Sent', 'Won', 'Lost'], default: 'New' },
  automationStatus: {
    type: String,
    enum: ['Automation Active', 'Human Controlled'],
    default: 'Automation Active',
  },
  assignedTo:         { type: String, default: '' },
  latestInteractionTime: { type: Date, default: null },

  budget:                   { type: String, default: '' },
  latestMessage:            { type: String, default: '' },
  firstResponseTime:        { type: Date, default: null },
  lastResponseTime:         { type: Date, default: null },
  totalConversationCount:   { type: Number, default: 0 },
  lastInteractionTimestamp: { type: Date, default: null },
}, { timestamps: true });

// Indexes (phone unique index is already defined on the field above)
WhatsAppLeadSchema.index({ status: 1 });
WhatsAppLeadSchema.index({ priority: 1 });
WhatsAppLeadSchema.index({ interestedService: 1 });
WhatsAppLeadSchema.index({ source: 1 });
WhatsAppLeadSchema.index({ createdAt: -1 });
WhatsAppLeadSchema.index({ latestInteractionTime: -1 });

// Text index for search
WhatsAppLeadSchema.index({ customerName: 'text', phone: 'text' });

// JSON transform — expose virtual `id`, hide `_id` and `__v`
WhatsAppLeadSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('WhatsAppLead', WhatsAppLeadSchema);
