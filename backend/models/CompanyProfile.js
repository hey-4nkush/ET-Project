const mongoose = require('mongoose');

const companyProfileSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  companyId: { type: String, unique: true, sparse: true },
  name: { type: String, required: true, trim: true },
  hrContactEmail: { type: String },
  website: { type: String },
  industry: { type: String },
  companySize: { type: String },
  location: { type: String },
  about: { type: String },
  approvalStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
  },
  registrationDate: { type: Date, default: Date.now },
  approvedDate: { type: Date },
  updatedAt: { type: Date, default: Date.now },
});

companyProfileSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('CompanyProfile', companyProfileSchema);
