const StudentProfile = require('../models/StudentProfile');
const Job = require('../models/Job');
const Application = require('../models/Application');
const CompanyProfile = require('../models/CompanyProfile');

exports.getProfile = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ user: req.user._id }).populate('user', 'email');
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });
    res.json({ success: true, data: profile });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const allowed = ['studentId', 'name', 'branch', 'cgpa', 'phone', 'skills', 'graduationYear', 'about'];
    const updates = {};
    allowed.forEach(field => { if (req.body[field] !== undefined) updates[field] = req.body[field]; });
    const profile = await StudentProfile.findOneAndUpdate({ user: req.user._id }, updates, { new: true });
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });
    res.json({ success: true, data: profile });
  } catch (err) {
    if (err.code === 11000 && err.keyPattern?.studentId) {
      return res.status(400).json({ success: false, message: 'Student ID already exists' });
    }
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.uploadResume = async (req, res) => {
  try {
    const { resumeUrl, resumeName } = req.body;
    const profile = await StudentProfile.findOneAndUpdate(
      { user: req.user._id },
      { resumeUrl, resumeName },
      { new: true }
    );
    res.json({ success: true, data: profile });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getDashboard = async (req, res) => {
  try {
    const student = await StudentProfile.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

    if (student.status === 'blacklisted') {
      return res.status(403).json({ success: false, message: 'Your account has been blacklisted' });
    }

    const [totalApprovedJobs, myApplications, shortlistedOrSelected] = await Promise.all([
      Job.countDocuments({ status: 'approved' }),
      Application.countDocuments({ student: student._id }),
      Application.countDocuments({ student: student._id, status: { $in: ['shortlisted', 'selected'] } }),
    ]);

    const availableJobs = await Job.find({ status: 'approved' })
      .populate('company', 'name')
      .sort({ applicationDeadline: 1 })
      .limit(10);

    const myApps = await Application.find({ student: student._id })
      .populate({ path: 'job', select: 'jobTitle applicationDeadline', populate: { path: 'company', select: 'name' } })
      .sort({ appliedAt: -1 })
      .limit(5);

    res.json({
      success: true,
      data: { totalApprovedJobs, myApplications, shortlistedOrSelected, availableJobs, myApps, student },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAvailableJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ status: 'approved' })
      .populate('company', 'name website industry location')
      .sort({ applicationDeadline: 1 });

    // Check which ones student has applied for
    const student = await StudentProfile.findOne({ user: req.user._id });
    const appliedJobIds = await Application.find({ student: student._id }).distinct('job');

    const jobsWithStatus = jobs.map(job => ({
      ...job.toObject(),
      hasApplied: appliedJobIds.some(id => id.toString() === job._id.toString()),
      isOpen: new Date() < new Date(job.applicationDeadline),
    }));

    res.json({ success: true, data: jobsWithStatus });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.applyToJob = async (req, res) => {
  try {
    const student = await StudentProfile.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });
    if (student.status === 'blacklisted') {
      return res.status(403).json({ success: false, message: 'Blacklisted students cannot apply' });
    }
    if (!student.resumeUrl) {
      return res.status(400).json({ success: false, message: 'Please upload your resume before applying' });
    }

    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    if (job.status !== 'approved') {
      return res.status(400).json({ success: false, message: 'Job is not open for applications' });
    }
    if (new Date() > new Date(job.applicationDeadline)) {
      return res.status(400).json({ success: false, message: 'Application deadline has passed' });
    }

    const existing = await Application.findOne({ student: student._id, job: job._id });
    if (existing) return res.status(400).json({ success: false, message: 'Already applied to this job' });

    const count = await Application.countDocuments();
    const applicationId = `APP${String(count + 1).padStart(3, '0')}`;

    const application = await Application.create({
      student: student._id,
      job: job._id,
      applicationId,
      // Snapshot resume details at apply time so company always receives it with the application.
      resumeUrl: student.resumeUrl,
      resumeName: student.resumeName,
    });

    res.status(201).json({ success: true, data: application });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMyApplications = async (req, res) => {
  try {
    const student = await StudentProfile.findOne({ user: req.user._id });
    const applications = await Application.find({ student: student._id })
      .populate({ path: 'job', select: 'jobTitle applicationDeadline ctcPackage jobLocation', populate: { path: 'company', select: 'name' } })
      .sort({ appliedAt: -1 });

    res.json({ success: true, data: applications });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getPlacementHistory = async (req, res) => {
  try {
    const student = await StudentProfile.findOne({ user: req.user._id });
    const applications = await Application.find({ student: student._id })
      .populate({ path: 'job', populate: { path: 'company', select: 'name' } })
      .sort({ appliedAt: -1 });

    // Return all applications as placement history
    const history = applications.map(app => ({
      company: app.job?.company?.name || 'N/A',
      jobTitle: app.job?.jobTitle || 'N/A',
      year: new Date(app.appliedAt).getFullYear(),
      status: app.status === 'selected' ? 'Selected' : app.status === 'rejected' ? 'Not Selected' : app.status,
    }));

    res.json({ success: true, data: history });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
