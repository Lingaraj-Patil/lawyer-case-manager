// models/Case.js
const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  path: {
    type: String,
    required: true
  },
  uploadDate: {
    type: Date,
    default: Date.now
  },
  size: {
    type: Number,
    required: true
  }
});

const caseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  clientName: {
    type: String,
    required: true,
    trim: true
  },
  clientEmail: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  clientPhone: {
    type: String,
    required: true
  },
  caseType: {
    type: String,
    required: true,
    enum: ['Civil', 'Criminal', 'Corporate', 'Family', 'Property', 'Labor', 'Tax', 'Other']
  },
  priority: {
    type: String,
    required: true,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    default: 'Medium'
  },
  status: {
    type: String,
    required: true,
    enum: ['Active', 'Pending', 'Closed', 'On Hold'],
    default: 'Active'
  },
  courtName: {
    type: String,
    required: true
  },
  judgeAssigned: {
    type: String,
    default: ''
  },
  nextHearingDate: {
    type: Date,
    required: true
  },
  nextHearingTime: {
    type: String,
    required: true
  },
  opposingParty: {
    type: String,
    default: ''
  },
  opposingCounsel: {
    type: String,
    default: ''
  },
  documents: [documentSchema],
  notes: {
    type: String,
    default: ''
  },
  lawyer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  reminderSent: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for efficient queries
caseSchema.index({ lawyer: 1, nextHearingDate: 1 });
caseSchema.index({ lawyer: 1, status: 1 });

module.exports = mongoose.model('Case', caseSchema);
