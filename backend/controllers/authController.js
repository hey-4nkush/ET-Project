const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const CompanyProfile = require('../models/CompanyProfile');
const jwt = require('jsonwebtoken');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });

const sendToken = (user, statusCode, res, profile = null) => {
  const token = signToken(user._id);
  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user._id,
      email: user.email,
      role: user.role,
    },
    profile,
  });
};

exports.register = async (req, res) => {
  try {
    const { email, password, role, name, branch, cgpa, companyName, hrContactEmail, website, industry, companySize, location, about } = req.body;

    if (!['student', 'company'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const user = await User.create({ email, password, role });

    let profile = null;
    if (role === 'student') {
      // Generate student ID
      const count = await StudentProfile.countDocuments();
      const studentId = `2022${branch?.substring(0, 3).toUpperCase() || 'CSE'}${String(count + 1).padStart(3, '0')}`;
      profile = await StudentProfile.create({
        user: user._id,
        studentId,
        name: name || '',
        branch: branch || '',
        cgpa: cgpa || null,
      });
    } else if (role === 'company') {
      const count = await CompanyProfile.countDocuments();
      const companyId = `C${String(count + 1).padStart(3, '0')}`;
      profile = await CompanyProfile.create({
        user: user._id,
        companyId,
        name: companyName || '',
        hrContactEmail: hrContactEmail || email,
        website: website || '',
        industry: industry || '',
        companySize: companySize || '',
        location: location || '',
        about: about || '',
      });
    }

    sendToken(user, 201, res, profile);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message || 'Server error' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    let profile = null;
    if (user.role === 'student') {
      profile = await StudentProfile.findOne({ user: user._id });
    } else if (user.role === 'company') {
      profile = await CompanyProfile.findOne({ user: user._id });
    }

    sendToken(user, 200, res, profile);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

exports.getMe = async (req, res) => {
  try {
    let profile = null;
    if (req.user.role === 'student') {
      profile = await StudentProfile.findOne({ user: req.user._id });
    } else if (req.user.role === 'company') {
      profile = await CompanyProfile.findOne({ user: req.user._id });
    }
    res.json({
      success: true,
      user: { id: req.user._id, email: req.user.email, role: req.user.role },
      profile,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
