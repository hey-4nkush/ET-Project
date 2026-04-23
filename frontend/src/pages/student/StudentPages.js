import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { studentAPI } from '../../api';
import { StatusBadge, Button, Input, Textarea, Spinner, PageHeader, toast, StatCard } from '../../components/shared/UI';
import { Briefcase, FileText, CheckCircle, Edit2, Upload, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

// ===== STUDENT DASHBOARD =====
export const StudentDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { profile } = useAuth();

  useEffect(() => {
    studentAPI.getDashboard()
      .then(res => setData(res.data.data))
      .catch(err => toast.error(err.response?.data?.message || 'Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Total Approved Placement Drives" value={data?.totalApprovedJobs} icon={Briefcase} color="blue" />
        <StatCard label="Drives Applied" value={data?.myApplications} icon={FileText} color="amber" />
        <StatCard label="Shortlisted / Selected" value={data?.shortlistedOrSelected} icon={CheckCircle} color="green" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          {/* Available Drives */}
          <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-4">Available Placement Drives</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    {['Company Name', 'Job Title', 'Eligibility', 'Deadline', 'Status', 'Action'].map(h => (
                      <th key={h} className="pb-2 text-left text-xs font-semibold text-gray-400">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {(data?.availableJobs || []).slice(0, 5).map(j => (
                    <tr key={j._id} className="hover:bg-gray-50">
                      <td className="py-3 font-medium text-gray-900">{j.company?.name}</td>
                      <td className="py-3 text-gray-600">{j.jobTitle}</td>
                      <td className="py-3 text-gray-500 text-xs max-w-32 truncate">{j.eligibilityCriteria}</td>
                      <td className="py-3 text-gray-500">{new Date(j.applicationDeadline).toLocaleDateString()}</td>
                      <td className="py-3"><StatusBadge status="Open" /></td>
                      <td className="py-3">
                        <ApplyButton jobId={j._id} hasApplied={j.hasApplied} isOpen={j.isOpen} onApplied={() => {
                          studentAPI.getDashboard().then(res => setData(res.data.data));
                        }} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* My Applications */}
          <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-4">My Applications</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    {['Company Name', 'Job Title', 'Applied Date', 'Application Status'].map(h => (
                      <th key={h} className="pb-2 text-left text-xs font-semibold text-gray-400">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {(data?.myApps || []).map(a => (
                    <tr key={a._id} className="hover:bg-gray-50">
                      <td className="py-3 font-medium text-gray-900">{a.job?.company?.name}</td>
                      <td className="py-3 text-gray-600">{a.job?.jobTitle}</td>
                      <td className="py-3 text-gray-500">{new Date(a.appliedAt).toLocaleDateString()}</td>
                      <td className="py-3"><StatusBadge status={a.status} /></td>
                    </tr>
                  ))}
                  {(data?.myApps || []).length === 0 && (
                    <tr><td colSpan={4} className="py-8 text-center text-gray-400 text-sm">No applications yet</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div className="space-y-4">
          {/* Profile Snapshot */}
          <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-4">Profile Snapshot</h2>
            <div className="space-y-3 text-sm">
              {[
                { label: 'Name', value: data?.student?.name },
                { label: 'Roll Number / ID', value: data?.student?.studentId },
                { label: 'Branch', value: data?.student?.branch },
                { label: 'CGPA', value: data?.student?.cgpa },
                { label: 'Resume Status', value: data?.student?.resumeName ? 'Uploaded' : 'Not Uploaded' },
              ].map(({ label, value }) => (
                <div key={label}>
                  <p className="text-xs text-gray-400">{label}</p>
                  <p className="font-semibold text-gray-900">{value || '—'}</p>
                </div>
              ))}
            </div>
            <Button className="w-full mt-4" variant="primary" onClick={() => navigate('/student/profile')}>Edit Profile</Button>
          </div>

          {/* Notifications */}
          <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-3">🔔 Notifications</h2>
            <div className="space-y-2">
              {['New placement drive approved: Tech Solutions Ltd.',
                'Application status updated: Tech Solutions Ltd. - Shortlisted',
                'Reminder: Application deadline approaching for Global Systems Inc.'
              ].map((n, i) => (
                <div key={i} className="border-l-2 border-gray-200 pl-2.5 py-1">
                  <p className="text-xs text-gray-600">{n}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Apply Button helper
const ApplyButton = ({ jobId, hasApplied, isOpen, onApplied }) => {
  const [loading, setLoading] = useState(false);
  const [applied, setApplied] = useState(hasApplied);

  const handleApply = async () => {
    setLoading(true);
    try {
      await studentAPI.applyToJob(jobId);
      setApplied(true);
      toast.success('Applied successfully!');
      onApplied?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to apply');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return <span className="text-xs text-gray-400">Closed</span>;
  if (applied) return <span className="text-xs text-emerald-600 font-medium">Applied ✓</span>;
  return <Button size="sm" onClick={handleApply} loading={loading}>Apply</Button>;
};

// ===== AVAILABLE DRIVES =====
export const AvailableDrives = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadJobs = () => {
    studentAPI.getAvailableJobs()
      .then(res => setJobs(res.data.data || []))
      .catch(() => toast.error('Failed to load drives'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadJobs(); }, []);

  return (
    <div className="space-y-5">
      <PageHeader title="Available Placement Drives" subtitle={`${jobs.length} open drives`} />
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? <Spinner /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {['Company Name', 'Job Title', 'Eligibility', 'Application Deadline', 'Status', 'Action'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {jobs.length === 0 ? (
                  <tr><td colSpan={6} className="py-12 text-center text-gray-400">No open placement drives</td></tr>
                ) : jobs.map(j => {
                  const isOpen = new Date() < new Date(j.applicationDeadline);
                  return (
                    <tr key={j._id} className="hover:bg-gray-50">
                      <td className="px-4 py-4 font-medium text-gray-900">{j.company?.name}</td>
                      <td className="px-4 py-4 text-gray-700">{j.jobTitle}</td>
                      <td className="px-4 py-4 text-gray-500 text-xs max-w-48">{j.eligibilityCriteria}</td>
                      <td className="px-4 py-4 text-gray-500">{new Date(j.applicationDeadline).toLocaleDateString()}</td>
                      <td className="px-4 py-4">
                        <StatusBadge status={isOpen ? 'Open' : 'Closed'} />
                      </td>
                      <td className="px-4 py-4">
                        <ApplyButton jobId={j._id} hasApplied={j.hasApplied} isOpen={isOpen} onApplied={loadJobs} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

// ===== MY APPLICATIONS =====
export const MyApplications = () => {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    studentAPI.getMyApplications()
      .then(res => setApps(res.data.data || []))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5">
      <PageHeader title="My Applications" subtitle={`${apps.length} applications total`} />
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? <Spinner /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {['Company Name', 'Job Title', 'Applied Date', 'Application Status'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {apps.length === 0 ? (
                  <tr><td colSpan={4} className="py-12 text-center text-gray-400">No applications yet. Browse available drives.</td></tr>
                ) : apps.map(a => (
                  <tr key={a._id} className="hover:bg-gray-50">
                    <td className="px-4 py-4 font-medium text-gray-900">{a.job?.company?.name}</td>
                    <td className="px-4 py-4 text-gray-700">{a.job?.jobTitle}</td>
                    <td className="px-4 py-4 text-gray-500">{new Date(a.appliedAt).toLocaleDateString()}</td>
                    <td className="px-4 py-4"><StatusBadge status={a.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

// ===== PLACEMENT HISTORY =====
export const PlacementHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    studentAPI.getPlacementHistory()
      .then(res => setHistory(res.data.data || []))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5">
      <PageHeader title="Placement History" />
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? <Spinner /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {['Company Name', 'Job Title', 'Year', 'Final Status'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {history.length === 0 ? (
                  <tr><td colSpan={4} className="py-12 text-center text-gray-400">No placement history</td></tr>
                ) : history.map((h, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="px-4 py-4 font-medium text-gray-900">{h.company}</td>
                    <td className="px-4 py-4 text-gray-700">{h.jobTitle}</td>
                    <td className="px-4 py-4 text-gray-500">{h.year}</td>
                    <td className="px-4 py-4"><StatusBadge status={h.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

// ===== STUDENT PROFILE =====
export const StudentProfile = () => {
  const { profile: authProfile, updateProfile } = useAuth();
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    studentAPI.getProfile()
      .then(res => { setProfile(res.data.data); setForm(res.data.data || {}); })
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = { ...form };
      if (typeof form.skills === 'string') {
        payload.skills = form.skills.split(',').map(s => s.trim()).filter(Boolean);
      }
      const res = await studentAPI.updateProfile(payload);
      setProfile(res.data.data);
      updateProfile(res.data.data);
      setEditing(false);
      toast.success('Profile updated');
    } catch { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-5 max-w-2xl">
      <PageHeader title="Profile" />
      <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
        {editing ? (
          <div className="space-y-4">
            <Input label="Full Name" value={form.name || ''} onChange={set('name')} />
            <Input label="Roll Number / Student ID" value={form.studentId || ''} onChange={set('studentId')} placeholder="Enter your roll number or ID" />
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Branch</label>
                <select value={form.branch || ''} onChange={set('branch')}
                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900">
                  {['Computer Science', 'Information Technology', 'Electronics', 'Electrical Engineering', 'Mechanical Engineering', 'Civil Engineering'].map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
              <Input label="CGPA" type="number" step="0.01" min="0" max="10" value={form.cgpa || ''} onChange={set('cgpa')} />
            </div>
            <Input label="Phone" type="tel" value={form.phone || ''} onChange={set('phone')} placeholder="+91 99999 99999" />
            <Input label="Skills (comma-separated)" value={Array.isArray(form.skills) ? form.skills.join(', ') : form.skills || ''} onChange={set('skills')} placeholder="React, Node.js, Python" />
            <Input label="Graduation Year" type="number" value={form.graduationYear || ''} onChange={set('graduationYear')} placeholder="2026" />
            <Textarea label="About" value={form.about || ''} onChange={set('about')} rows={3} placeholder="Brief bio..." />
            <div className="flex gap-3">
              <Button onClick={handleSave} loading={saving}>Save Changes</Button>
              <Button variant="secondary" onClick={() => setEditing(false)}>Cancel</Button>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center">
                  <User size={24} className="text-gray-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{profile?.name}</h2>
                  <p className="text-sm text-gray-500">{profile?.studentId} • {profile?.branch}</p>
                </div>
              </div>
              <Button variant="secondary" onClick={() => setEditing(true)} size="sm">
                <Edit2 size={14} /> Edit Profile
              </Button>
            </div>

            <div className="space-y-3">
              {[
                { label: 'Name', value: profile?.name },
                { label: 'Roll Number / Student ID', value: profile?.studentId },
                { label: 'Branch', value: profile?.branch },
                { label: 'CGPA', value: profile?.cgpa },
                { label: 'Email', value: authProfile?.user?.email || '—' },
                { label: 'Phone', value: profile?.phone },
                { label: 'Skills', value: Array.isArray(profile?.skills) ? profile.skills.join(', ') : profile?.skills },
                { label: 'Graduation Year', value: profile?.graduationYear },
              ].map(({ label, value }) => value ? (
                <div key={label} className="py-3 border-b border-gray-50 last:border-0">
                  <p className="text-xs text-gray-400 mb-0.5">{label}</p>
                  <p className="text-sm font-medium text-gray-900">{value}</p>
                </div>
              ) : null)}
            </div>

            <Button className="mt-4" onClick={() => setEditing(true)}>
              <Edit2 size={15} /> Edit Profile
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

// ===== UPLOAD RESUME =====
export const UploadResume = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [fileName, setFileName] = useState('');

  useEffect(() => {
    studentAPI.getProfile()
      .then(res => setProfile(res.data.data))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, []);

  // Since this is a demo without actual file storage, we simulate
  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('File too large (max 5MB)'); return; }
    if (!['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(file.type)) {
      toast.error('Only PDF, DOC, DOCX allowed');
      return;
    }
    setUploading(true);
    try {
      // In production: upload to S3/Cloudinary and get URL
      const fakeUrl = `https://storage.example.com/resumes/${file.name}`;
      const res = await studentAPI.uploadResume({ resumeUrl: fakeUrl, resumeName: file.name });
      setProfile(res.data.data);
      toast.success('Resume uploaded successfully');
    } catch { toast.error('Upload failed'); }
    finally { setUploading(false); }
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-5 max-w-2xl">
      <PageHeader title="Upload Resume" />
      <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm space-y-5">
        {/* Status */}
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-gray-700">Resume Status:</span>
          <StatusBadge status={profile?.resumeName ? 'Uploaded' : 'Not Uploaded'} />
        </div>

        {/* Current File */}
        {profile?.resumeName && (
          <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100">
            <FileText size={24} className="text-gray-400" />
            <div>
              <p className="text-sm font-semibold text-gray-900">{profile.resumeName}</p>
              <p className="text-xs text-gray-500">PDF Document</p>
            </div>
            <CheckCircle size={18} className="text-emerald-500 ml-auto" />
          </div>
        )}

        {/* Upload Area */}
        <label className="flex flex-col items-center justify-center gap-4 border-2 border-dashed border-gray-200 rounded-xl p-10 cursor-pointer hover:border-gray-400 hover:bg-gray-50 transition-all">
          <input type="file" accept=".pdf,.doc,.docx" onChange={handleFile} className="hidden" />
          <Upload size={36} className="text-gray-300" />
          <div className="text-center">
            <p className="font-semibold text-gray-700">Upload Your Resume</p>
            <p className="text-sm text-gray-500 mt-1">Supported formats: PDF, DOC, DOCX (Max size: 5MB)</p>
          </div>
          <Button variant="primary" loading={uploading} type="button">
            {uploading ? 'Uploading...' : 'Choose File'}
          </Button>
        </label>
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 rounded-xl border border-blue-100 p-5">
        <h3 className="font-semibold text-blue-900 mb-2">Upload Instructions:</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Ensure your resume is updated with latest information</li>
          <li>• Use a professional format (PDF recommended)</li>
          <li>• File name should be clear and professional</li>
          <li>• Keep file size under 5MB</li>
        </ul>
      </div>
    </div>
  );
};

// Need imports
