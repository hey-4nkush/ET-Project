const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const CompanyProfile = require('../models/CompanyProfile');
const Job = require('../models/Job');
const Application = require('../models/Application');

exports.getDashboardStats = async (req, res) => {
  try {
    const [totalStudents, totalCompanies, totalJobs, totalApplications,
      pendingCompanies, pendingJobs, blacklistedStudents, placedStudents] = await Promise.all([
      StudentProfile.countDocuments(),
      CompanyProfile.countDocuments({ approvalStatus: 'approved' }),
      Job.countDocuments(),
      Application.countDocuments(),
      CompanyProfile.countDocuments({ approvalStatus: 'pending' }),
      Job.countDocuments({ status: 'pending' }),
      StudentProfile.countDocuments({ status: 'blacklisted' }),
      Application.countDocuments({ status: 'selected' }),
    ]);

    const activeJobs = await Job.countDocuments({ status: 'approved' });
    const placementRate = totalStudents > 0 ? Math.round((placedStudents / totalStudents) * 100) : 0;

    res.json({
      success: true,
      data: {
        totalStudents, totalCompanies, totalJobs, totalApplications,
        pendingCompanies, pendingJobs, blacklistedStudents, activeJobs, placementRate,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// STUDENTS
exports.getAllStudents = async (req, res) => {
  try {
    const { search, branch, status } = req.query;
    const query = {};
    if (branch) query.branch = branch;
    if (status) query.status = status;
    let students;
    if (search) {
      const studentsByProfile = await StudentProfile.find({
        ...query,
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { studentId: { $regex: search, $options: 'i' } },
        ],
      }).populate('user', 'email');

      const users = await User.find({ email: { $regex: search, $options: 'i' }, role: 'student' }).select('_id');
      const userIds = users.map((u) => u._id);
      const studentsByEmail = userIds.length
        ? await StudentProfile.find({ ...query, user: { $in: userIds } }).populate('user', 'email')
        : [];

      const merged = [...studentsByProfile, ...studentsByEmail];
      students = merged.filter((student, idx) => merged.findIndex((s) => s._id.toString() === student._id.toString()) === idx);
    } else {
      students = await StudentProfile.find(query).populate('user', 'email');
    }
    res.json({ success: true, data: students, total: students.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateStudent = async (req, res) => {
  try {
    const student = await StudentProfile.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, data: student });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.toggleBlacklist = async (req, res) => {
  try {
    const student = await StudentProfile.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    student.status = student.status === 'blacklisted' ? 'active' : 'blacklisted';
    await student.save();
    res.json({ success: true, data: student });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// COMPANIES
exports.getAllCompanies = async (req, res) => {
  try {
    const { search, status } = req.query;
    const query = {};
    if (status) query.approvalStatus = status;
    let companies;
    if (search) {
      const byName = await CompanyProfile.find({ ...query, name: { $regex: search, $options: 'i' } }).populate('user', 'email');
      const users = await User.find({ email: { $regex: search, $options: 'i' }, role: 'company' }).select('_id');
      const userIds = users.map((u) => u._id);
      const byEmail = userIds.length
        ? await CompanyProfile.find({ ...query, user: { $in: userIds } }).populate('user', 'email')
        : [];
      const merged = [...byName, ...byEmail];
      companies = merged.filter((company, idx) => merged.findIndex((c) => c._id.toString() === company._id.toString()) === idx);
    } else {
      companies = await CompanyProfile.find(query).populate('user', 'email');
    }
    res.json({ success: true, data: companies, total: companies.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.approveCompany = async (req, res) => {
  try {
    const { action } = req.body; // 'approve' or 'reject'
    const company = await CompanyProfile.findById(req.params.id);
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });
    company.approvalStatus = action === 'approve' ? 'approved' : 'rejected';
    if (action === 'approve') company.approvedDate = new Date();
    await company.save();
    res.json({ success: true, data: company });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// JOBS / PLACEMENT DRIVES
exports.getAllJobs = async (req, res) => {
  try {
    const { company, status } = req.query;
    let query = {};
    if (status) query.status = status;
    if (company) query.company = company;
    const jobs = await Job.find(query).populate('company', 'name hrContactEmail website about');
    res.json({ success: true, data: jobs, total: jobs.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.approveJob = async (req, res) => {
  try {
    const { action } = req.body;
    const job = await Job.findById(req.params.id).populate('company');
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    if (!['approve', 'reject', 'undo'].includes(action)) {
      return res.status(400).json({ success: false, message: 'Invalid action' });
    }

    if (action === 'approve') {
      job.status = 'approved';
    } else if (action === 'reject') {
      job.status = 'rejected';
    } else {
      if (job.status !== 'rejected') {
        return res.status(400).json({ success: false, message: 'Only rejected drives can be undone' });
      }
      job.status = 'pending';
    }

    await job.save();
    res.json({ success: true, data: job });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// APPLICATIONS (admin view)
exports.getAllApplications = async (req, res) => {
  try {
    const { company, job, status } = req.query;
    let query = {};
    if (status) query.status = status;
    if (job) query.job = job;

    let applications = await Application.find(query)
      .populate({ path: 'student', select: 'name studentId branch cgpa' })
      .populate({ path: 'job', select: 'jobTitle applicationDeadline', populate: { path: 'company', select: 'name' } });

    if (company) {
      applications = applications.filter(a => a.job?.company?._id?.toString() === company);
    }

    res.json({ success: true, data: applications, total: applications.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// REPORTS
exports.getReports = async (req, res) => {
  try {
    const placedStudents = await Application.distinct('student', { status: 'selected' });
    const placedStudentCount = placedStudents.length;
    const totalStudents = await StudentProfile.countDocuments();
    const placementRate = totalStudents > 0 ? Math.round((placedStudentCount / totalStudents) * 100) : 0;
    const activeJobs = await Job.countDocuments({ status: 'approved' });
    const totalCompanies = await CompanyProfile.countDocuments({ approvalStatus: 'approved' });
    const studentsByGraduationYear = await StudentProfile.aggregate([
      { $match: { graduationYear: { $ne: null } } },
      { $group: { _id: '$graduationYear', total: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);
    const placedByGraduationYear = await StudentProfile.aggregate([
      { $match: { _id: { $in: placedStudents }, graduationYear: { $ne: null } } },
      { $group: { _id: '$graduationYear', placed: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);
    const placedMap = new Map(placedByGraduationYear.map((x) => [x._id, x.placed]));
    const yearwiseSummary = studentsByGraduationYear.map((y) => {
      const placed = placedMap.get(y._id) || 0;
      const percentage = y.total > 0 ? Number(((placed / y.total) * 100).toFixed(1)) : 0;
      return {
        year: String(y._id),
        total: y.total,
        placed,
        percentage,
      };
    });

    // Applications per job
    const appPerDrive = await Application.aggregate([
      { $group: { _id: '$job', count: { $sum: 1 }, shortlisted: { $sum: { $cond: [{ $eq: ['$status', 'shortlisted'] }, 1, 0] } }, selected: { $sum: { $cond: [{ $eq: ['$status', 'selected'] }, 1, 0] } } } },
      { $lookup: { from: 'jobs', localField: '_id', foreignField: '_id', as: 'jobDetails' } },
      { $unwind: '$jobDetails' },
      { $lookup: { from: 'companyprofiles', localField: 'jobDetails.company', foreignField: '_id', as: 'companyDetails' } },
      { $unwind: { path: '$companyDetails', preserveNullAndEmpty: true } },
      { $project: { jobTitle: '$jobDetails.jobTitle', company: '$companyDetails.name', applications: '$count', shortlisted: 1, selected: 1 } },
      { $limit: 10 },
    ]);

    res.json({
      success: true,
      data: {
        placementRate, activeJobs, totalCompanies,
        studentsPlaced: placedStudentCount,
        totalStudents,
        appPerDrive,
        yearwiseSummary,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
