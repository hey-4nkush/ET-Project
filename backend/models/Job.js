const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  company: { type: mongoose.Schema.Types.ObjectId, ref: 'CompanyProfile', required: true },
  driveId: { type: String, unique: true, sparse: true },
  jobTitle: { type: String, required: true, trim: true },
  jobDescription: { type: String, required: true },
  jobDescriptionFileUrl: { type: String },
  jobDescriptionFileName: { type: String },
  eligibilityCriteria: { type: String, required: true },
  ctcPackage: { type: String },
  jobLocation: { type: String },
  requiredSkills: [{ type: String }],
  applicationDeadline: { type: Date, required: true },
  status: {
    type: String,
    enum: ['pending', 'approved', 'closed', 'rejected'],
    default: 'pending',
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

jobSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  // Auto-close if deadline passed
  if (this.applicationDeadline && new Date() > this.applicationDeadline && this.status === 'approved') {
    this.status = 'closed';
  }
  next();
});

module.exports = mongoose.model('Job', jobSchema);
