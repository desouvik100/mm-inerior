'use strict';

const mongoose = require('mongoose');
const { Schema } = mongoose;

const NotificationSchema = new Schema({
  leadId:           { type: Schema.Types.ObjectId, ref: 'WhatsAppLead', required: true },
  customerName:     { type: String, required: true },
  interestedService:{ type: String, default: '' },
  priority:         { type: String, default: 'Medium' },
  status:           { type: String, default: 'New' },
  type:             { type: String, enum: ['new_lead', 'site_visit_confirmed'], default: 'new_lead' },
  isRead:           { type: Boolean, default: false },
}, { timestamps: true });

NotificationSchema.index({ isRead: 1, createdAt: -1 });

NotificationSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => { delete ret._id; delete ret.__v; return ret; },
});

module.exports = mongoose.model('Notification', NotificationSchema);
