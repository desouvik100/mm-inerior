'use strict';

const mongoose = require('mongoose');
const { Schema } = mongoose;

const SiteVisitSchema = new Schema(
  {
    leadId: { type: Schema.Types.ObjectId, ref: 'WhatsAppLead', required: true },
    phone: { type: String, required: true },
    requestedDate: { type: Date, default: null },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Cancelled', 'Completed'],
      default: 'Pending',
    },
    notes: { type: String, default: '' },
    assignedTo: { type: String, default: '' },
  },
  { timestamps: true }
);

SiteVisitSchema.index({ phone: 1 });
SiteVisitSchema.index({ status: 1 });
SiteVisitSchema.index({ requestedDate: 1 });
SiteVisitSchema.index({ leadId: 1 });
SiteVisitSchema.index({ createdAt: -1 });

SiteVisitSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => { delete ret._id; delete ret.__v; return ret; },
});

module.exports = mongoose.model('SiteVisit', SiteVisitSchema);
