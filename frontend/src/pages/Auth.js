import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Input, Button, toast } from '../components/shared/UI';
import AuthPageShell from './AuthPageShell';

const loginCopy = {
  admin: {
    title: 'Admin login',
    subtitle: 'Sign in to manage approvals, company onboarding, and institute-wide placement activity.',
  },
  company: {
    title: 'Company login',
    subtitle: 'Access your recruiter dashboard to post drives, review applications, and shortlist candidates.',
  },
  student: {
    title: 'Student login',
    subtitle: 'Sign in to explore campus drives, track applications, and manage your placement profile.',
  },
  default: {
    title: 'Sign in',
    subtitle: 'Enter your credentials to access your dashboard.',
  },
};

const registerCopy = {
  student: {
    title: 'Student signup',
    subtitle: 'Create your student account and start applying for campus opportunities.',
  },
  company: {
    title: 'Company signup',
    subtitle: 'Create a recruiter account to publish drives and hire institute talent.',
  },
  default: {
    title: 'Create account',
    subtitle: 'Choose a portal and create your account.',
  },
};

const validRegisterRoles = ['student', 'company'];

export const LoginPage = () => {
  const { role: roleParam } = useParams();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const copy = loginCopy[roleParam] || loginCopy.default;

  useEffect(() => {
    if (roleParam === 'admin') {
      setForm({ email: 'admin@institute.edu', password: 'Admin@123' });
      return;
    }

    setForm({ email: '', password: '' });
  }, [roleParam]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(form.email, form.password);
      toast.success('Welcome back!');
      const redirects = { admin: '/admin/dashboard', company: '/company/dashboard', student: '/student/dashboard' };
      navigate(redirects[data.user.role] || '/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthPageShell
      title={copy.title}
      subtitle={copy.subtitle}
      footer={(
        <p className="text-center text-sm text-slate-500">
          Need a new account?{' '}
          <Link to="/signup/student" className="font-semibold text-slate-900 hover:underline">
            Student signup
          </Link>
          {' '}or{' '}
          <Link to="/signup/company" className="font-semibold text-slate-900 hover:underline">
            Company signup
          </Link>
        </p>
      )}
    >
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">Portal</p>
          <p className="mt-2 text-sm font-medium capitalize text-slate-700">{roleParam || 'general'} access</p>
        </div>

        {roleParam === 'admin' && (
          <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-900">
            Admin accounts are managed by the institute. Use the seeded admin credentials below or your assigned admin login.
          </div>
        )}

        {roleParam === 'company' && (
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-600">
            New recruiter?{' '}
            <Link to="/signup/company" className="font-semibold text-slate-900 hover:underline">
              Create a company account
            </Link>
            .
          </div>
        )}

        {roleParam === 'student' && (
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-600">
            First time here?{' '}
            <Link to="/signup/student" className="font-semibold text-slate-900 hover:underline">
              Register as a student
            </Link>
            .
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email address"
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
            required
          />
          <Input
            label="Password"
            type="password"
            placeholder="Enter your password"
            value={form.password}
            onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
            required
          />
          <Button type="submit" loading={loading} className="mt-2 w-full !rounded-full !py-3" size="lg">
            Sign in
          </Button>
        </form>

        <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">Demo Admin Account</p>
          <button
            type="button"
            onClick={() => setForm({ email: 'admin@institute.edu', password: 'Admin@123' })}
            className="mt-3 w-full rounded-xl border border-transparent bg-white px-4 py-3 text-left transition hover:border-slate-200"
          >
            <span className="text-sm font-semibold text-slate-800">admin@institute.edu</span>
            <span className="mt-1 block text-xs text-slate-500">Password: Admin@123</span>
          </button>
        </div>
      </div>
    </AuthPageShell>
  );
};

export const RegisterPage = () => {
  const { role: roleParam } = useParams();
  const [step, setStep] = useState(validRegisterRoles.includes(roleParam) ? 2 : 1);
  const [role, setRole] = useState(validRegisterRoles.includes(roleParam) ? roleParam : '');
  const [form, setForm] = useState({
    email: '', password: '', confirmPassword: '',
    name: '', branch: '', cgpa: '',
    companyName: '', hrContactEmail: '', website: '', industry: '', companySize: '', location: '', about: '',
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();
  const isRoleLocked = validRegisterRoles.includes(roleParam);
  const copy = role ? registerCopy[role] : registerCopy.default;

  useEffect(() => {
    if (validRegisterRoles.includes(roleParam)) {
      setRole(roleParam);
      setStep(2);
      return;
    }

    setRole('');
    setStep(1);
  }, [roleParam]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const payload = { email: form.email, password: form.password, role };
      if (role === 'student') {
        payload.name = form.name;
        payload.branch = form.branch;
        payload.cgpa = form.cgpa ? parseFloat(form.cgpa) : undefined;
      } else {
        payload.companyName = form.companyName;
        payload.hrContactEmail = form.hrContactEmail;
        payload.website = form.website;
        payload.industry = form.industry;
        payload.companySize = form.companySize;
        payload.location = form.location;
        payload.about = form.about;
      }

      await register(payload);
      toast.success('Account created successfully!');
      navigate(role === 'student' ? '/student/dashboard' : '/company/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));
  const branches = ['Computer Science', 'Information Technology', 'Electronics', 'Electrical Engineering', 'Mechanical Engineering', 'Civil Engineering'];
  const industries = ['Information Technology', 'Finance', 'Healthcare', 'Manufacturing', 'Consulting', 'E-Commerce', 'Education', 'Other'];
  const roleOptions = useMemo(() => ([
    {
      value: 'student',
      title: 'Student',
      description: 'Browse drives, upload your resume, and track your applications.',
      to: '/signup/student',
    },
    {
      value: 'company',
      title: 'Company',
      description: 'Create hiring drives and review shortlisted student profiles.',
      to: '/signup/company',
    },
  ]), []);

  return (
    <AuthPageShell
      title={copy.title}
      subtitle={copy.subtitle}
      footer={(
        <p className="text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link to={role ? `/login/${role}` : '/login'} className="font-semibold text-slate-900 hover:underline">
            Sign in
          </Link>
        </p>
      )}
    >
      <div className="space-y-6">
        {!isRoleLocked && (
          <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-900">
            Admin accounts are created by the institute, so signup is available only for students and companies.
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <p className="text-sm font-medium text-slate-700">Choose your portal</p>
            <div className="grid gap-4 sm:grid-cols-2">
              {roleOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    setRole(option.value);
                    setStep(2);
                    navigate(option.to);
                  }}
                  className="rounded-2xl border border-slate-200 p-5 text-left transition hover:-translate-y-0.5 hover:border-slate-900 hover:shadow-lg"
                >
                  <span className="block text-lg font-semibold text-slate-900">{option.title}</span>
                  <span className="mt-2 block text-sm leading-6 text-slate-500">{option.description}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3">
              <span className="text-sm text-slate-500">
                Registering as <strong className="capitalize text-slate-900">{role}</strong>
              </span>
              {!isRoleLocked && (
                <button
                  type="button"
                  onClick={() => {
                    setRole('');
                    setStep(1);
                    navigate('/register');
                  }}
                  className="text-sm font-medium text-slate-500 transition hover:text-slate-900"
                >
                  Change
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Input label="Email" type="email" value={form.email} onChange={set('email')} required placeholder="email@example.com" className="col-span-2" />
              <Input label="Password" type="password" value={form.password} onChange={set('password')} required placeholder="Min 6 chars" />
              <Input label="Confirm Password" type="password" value={form.confirmPassword} onChange={set('confirmPassword')} required placeholder="Repeat password" />
            </div>

            {role === 'student' && (
              <div className="grid grid-cols-2 gap-3">
                <Input label="Full Name" value={form.name} onChange={set('name')} required placeholder="Rajesh Kumar" className="col-span-2" />
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">Branch</label>
                  <select
                    value={form.branch}
                    onChange={set('branch')}
                    required
                    className="w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
                  >
                    <option value="">Select branch</option>
                    {branches.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                <Input label="CGPA" type="number" step="0.01" min="0" max="10" value={form.cgpa} onChange={set('cgpa')} placeholder="e.g. 8.45" />
              </div>
            )}

            {role === 'company' && (
              <div className="grid grid-cols-2 gap-3">
                <Input label="Company Name" value={form.companyName} onChange={set('companyName')} required placeholder="Tech Solutions Ltd." className="col-span-2" />
                <Input label="HR Contact Email" type="email" value={form.hrContactEmail} onChange={set('hrContactEmail')} placeholder="hr@company.com" />
                <Input label="Website" value={form.website} onChange={set('website')} placeholder="www.company.com" />
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">Industry</label>
                  <select
                    value={form.industry}
                    onChange={set('industry')}
                    className="w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
                  >
                    <option value="">Select industry</option>
                    {industries.map(i => <option key={i} value={i}>{i}</option>)}
                  </select>
                </div>
                <Input label="Location" value={form.location} onChange={set('location')} placeholder="Bangalore, India" />
                <Input label="Company Size" value={form.companySize} onChange={set('companySize')} placeholder="500-1000 employees" className="col-span-2" />
              </div>
            )}

            <Button type="submit" loading={loading} className="mt-2 w-full !rounded-full !py-3" size="lg">
              Create Account
            </Button>

            {role === 'company' && (
              <p className="rounded-xl bg-amber-50 p-3 text-center text-xs text-amber-700">
                Your account needs admin approval before posting jobs.
              </p>
            )}
          </form>
        )}
      </div>
    </AuthPageShell>
  );
};
