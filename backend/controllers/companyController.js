const CompanyProfile = require('../models/CompanyProfile');
const Job = require('../models/Job');
const Application = require('../models/Application');

exports.getProfile = async (req, res) => {
  try {
    const profile = await CompanyProfile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });
    res.json({ success: true, data: profile });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const allowed = ['name', 'hrContactEmail', 'website', 'industry', 'companySize', 'location', 'about'];
    const updates = {};
    allowed.forEach(field => { if (req.body[field] !== undefined) updates[field] = req.body[field]; });
    const profile = await CompanyProfile.findOneAndUpdate({ user: req.user._id }, updates, { new: true });
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });
    res.json({ success: true, data: profile });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getDashboard = async (req, res) => {
  try {
    const company = await CompanyProfile.findOne({ user: req.user._id });
    if (!company) return res.status(404).json({ success: false, message: 'Company profile not found' });

    const [totalDrives, activeDrives, totalApplications, studentsSelected] = await Promise.all([
      Job.countDocuments({ company: company._id }),
      Job.countDocuments({ company: company._id, status: 'approved' }),
      Application.countDocuments({ job: { $in: await Job.find({ company: company._id }).distinct('_id') } }),
      Application.countDocuments({ job: { $in: await Job.find({ company: company._id }).distinct('_id') }, status: 'selected' }),
    ]);

    const recentJobs = await Job.find({ company: company._id }).sort({ createdAt: -1 }).limit(5);

    res.json({
      success: true,
      data: { totalDrives, activeDrives, totalApplications, studentsSelected, recentJobs, company },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createJob = async (req, res) => {
  try {
    const company = await CompanyProfile.findOne({ user: req.user._id });
    if (!company) return res.status(404).json({ success: false, message: 'Company profile not found' });
    if (company.approvalStatus !== 'approved') {
      return res.status(403).json({ success: false, message: 'Company must be approved before posting jobs' });
    }

    const count = await Job.countDocuments();
    const driveId = `PD${String(count + 1).padStart(3, '0')}`;

    const job = await Job.create({
      ...req.body,
      company: company._id,
      driveId,
      status: 'pending',
    });

    res.status(201).json({ success: true, data: job });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMyJobs = async (req, res) => {
  try {
    const company = await CompanyProfile.findOne({ user: req.user._id });
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });

    const jobs = await Job.find({ company: company._id }).sort({ createdAt: -1 });

    const jobsWithCounts = await Promise.all(jobs.map(async (job) => {
      const applicants = await Application.countDocuments({ job: job._id });
      return { ...job.toObject(), applicants };
    }));

    const stats = {
      total: jobs.length,
      approved: jobs.filter(j => j.status === 'approved').length,
      pending: jobs.filter(j => j.status === 'pending').length,
      closed: jobs.filter(j => j.status === 'closed').length,
    };

    res.json({ success: true, data: jobsWithCounts, stats });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateJob = async (req, res) => {
  try {
    const company = await CompanyProfile.findOne({ user: req.user._id });
    const job = await Job.findOne({ _id: req.params.id, company: company._id });
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    if (job.status === 'approved') {
      return res.status(400).json({ success: false, message: 'Cannot edit an approved job' });
    }
    const allowed = [
      'jobTitle',
      'jobDescription',
      'jobDescriptionFileUrl',
      'jobDescriptionFileName',
      'eligibilityCriteria',
      'ctcPackage',
      'jobLocation',
      'requiredSkills',
      'applicationDeadline',
      'status',
    ];
    allowed.forEach((field) => {
      if (req.body[field] === undefined) return;
      if (field === 'status') {
        // Company can only re-submit a rejected drive back to pending.
        if (req.body.status === 'pending' && job.status === 'rejected') {
          job.status = 'pending';
        }
        return;
      }
      job[field] = req.body[field];
    });
    await job.save();
    res.json({ success: true, data: job });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteJob = async (req, res) => {
  try {
    const company = await CompanyProfile.findOne({ user: req.user._id });
    const job = await Job.findOneAndDelete({ _id: req.params.id, company: company._id });
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    res.json({ success: true, message: 'Job deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getJobApplications = async (req, res) => {
  try {
    const company = await CompanyProfile.findOne({ user: req.user._id });
    const job = await Job.findOne({ _id: req.params.jobId, company: company._id });
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    const applications = await Application.find({ job: job._id })
      .populate('student', 'name studentId branch cgpa resumeUrl resumeName')
      .sort({ appliedAt: -1 });

    res.json({ success: true, data: applications });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['applied', 'shortlisted', 'selected', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }
    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('student', 'name studentId branch cgpa');

    if (!application) return res.status(404).json({ success: false, message: 'Application not found' });
    res.json({ success: true, data: application });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getShortlistedCandidates = async (req, res) => {
  try {
    const company = await CompanyProfile.findOne({ user: req.user._id });
    const jobIds = await Job.find({ company: company._id }).distinct('_id');

    const candidates = await Application.find({
      job: { $in: jobIds },
      status: { $in: ['shortlisted', 'selected'] },
    })
      .populate('student', 'name studentId branch cgpa')
      .populate('job', 'jobTitle driveId');

    const stats = {
      total: candidates.length,
      pendingReview: candidates.filter(c => c.status === 'shortlisted').length,
      selected: candidates.filter(c => c.status === 'selected').length,
    };

    res.json({ success: true, data: candidates, stats });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
