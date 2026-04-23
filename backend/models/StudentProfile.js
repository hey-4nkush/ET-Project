const mongoose = require('mongoose');

const studentProfileSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  studentId: { type: String, unique: true, sparse: true },
  name: { type: String, required: true, trim: true },
  branch: { type: String, required: true },
  cgpa: { type: Number, min: 0, max: 10 },
  phone: { type: String },
  skills: [{ type: String }],
  resumeUrl: { type: String },
  resumeName: { type: String },
  status: { type: String, enum: ['active', 'blacklisted'], default: 'active' },
  graduationYear: { type: Number },
  about: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

studentProfileSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('StudentProfile', studentProfileSchema);
