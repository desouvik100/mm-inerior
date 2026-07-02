'use strict';

const mongoose = require('mongoose');
const { Schema } = mongoose;

const ConversationStateSchema = new Schema(
  {
    phone: {
      type: String,
      required: true,
      unique: true,
    },
    stage: {
      type: String,
      enum: [
        'GREETING_SENT',
        'SERVICE_SELECTED',
        'BUDGET_ASKED',
        'BUDGET_RECEIVED',
        'GALLERY_SENT',
        'COMPLETED',
        'HUMAN_CONTROLLED',
      ],
      default: 'GREETING_SENT',
    },
    selectedServiceSlug: { type: String, default: '' },
    selectedBudget:      { type: String, default: '' },
    menuSnapshot: [
      {
        index: { type: Number },
        slug:  { type: String },
        title: { type: String },
      },
    ],
    updatedAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

// TTL index on updatedAt — MongoDB auto-removes documents 24 hours after last update
// Note: phone index is already created by { unique: true } on the field definition above
ConversationStateSchema.index({ updatedAt: 1 }, { expireAfterSeconds: 86400 });

module.exports = mongoose.model('ConversationState', ConversationStateSchema);
