import React, { useState, useEffect, useCallback } from 'react';
import { companyAPI } from '../../api';
import { StatusBadge, Button, Input, Textarea, Spinner, PageHeader, toast, StatCard, Modal } from '../../components/shared/UI';
import { Briefcase, Users, FileText, UserCheck, Edit2, Eye, Trash2, PlusCircle, CheckCircle, XCircle, Upload } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

// ===== COMPANY DASHBOARD =====
export const CompanyDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { profile } = useAuth();
  const navigate = useNavigate();

  const loadDashboard = () => {
    companyAPI.getDashboard()
      .then(res => setData(res.data.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleResend = async (jobId) => {
    try {
      await companyAPI.updateJob(jobId, { status: 'pending' });
      toast.success('Drive resent for admin approval');
      loadDashboard();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to resend drive');
    }
  };

  const handleDelete = async (jobId) => {
    if (!window.confirm('Delete this drive?')) return;
    try {
      await companyAPI.deleteJob(jobId);
      toast.success('Drive deleted');
      loadDashboard();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete drive');
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Drives Created" value={data?.totalDrives} icon={Briefcase} color="blue" />
        <StatCard label="Active Drives" value={data?.activeDrives} icon={CheckCircle} color="green" />
        <StatCard label="Total Applications" value={data?.totalApplications} icon={FileText} color="amber" />
        <StatCard label="Students Selected" value={data?.studentsSelected} icon={UserCheck} color="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          {/* Quick Actions */}
          <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => navigate('/company/create-drive')}>
                <PlusCircle size={16} /> Create New Drive
              </Button>
              <Button variant="secondary" onClick={() => navigate('/company/applications')}>
                <FileText size={16} /> View All Applications
              </Button>
              <Button variant="secondary" onClick={() => navigate('/company/profile')}>
                <Edit2 size={16} /> Edit Company Profile
              </Button>
            </div>
          </div>

          {/* My Placement Drives */}
          <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-4">My Placement Drives</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    {['Drive ID', 'Job Title', 'JD File', 'Deadline', 'Status', 'Applicants', 'Actions'].map(h => (
                      <th key={h} className="pb-2 text-left text-xs font-semibold text-gray-400">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {(data?.recentJobs || []).map(j => (
                    <tr key={j._id} className="hover:bg-gray-50">
                      <td className="py-3 font-mono text-xs text-gray-500">{j.driveId}</td>
                      <td className="py-3 font-medium text-gray-900">{j.jobTitle}</td>
                      <td className="py-3 text-xs">
                        {j.jobDescriptionFileUrl ? (
                          <a
                            href={j.jobDescriptionFileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-blue-600 hover:underline"
                          >
                            {j.jobDescriptionFileName || 'View JD'}
                          </a>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                      <td className="py-3 text-gray-500">{new Date(j.applicationDeadline).toLocaleDateString()}</td>
                      <td className="py-3"><StatusBadge status={j.status} /></td>
                      <td className="py-3 text-gray-600">{j.applicants || 0}</td>
                      <td className="py-3">
                        <div className="flex gap-1">
                          <button className="p-1 text-gray-400 hover:text-blue-600 rounded"><Eye size={14} /></button>
                          {j.status !== 'approved' && j.status !== 'closed' && (
                            <button
                              className="p-1 text-gray-400 hover:text-gray-600 rounded"
                              onClick={() => navigate('/company/drives')}
                              title="Edit in My Drives"
                            >
                              <Edit2 size={14} />
                            </button>
                          )}
                          {j.status === 'rejected' && (
                            <Button size="sm" variant="secondary" onClick={() => handleResend(j._id)}>
                              Resend
                            </Button>
                          )}
                          {(j.status === 'pending' || j.status === 'rejected') && (
                            <button
                              className="p-1 text-gray-400 hover:text-red-600 rounded"
                              onClick={() => handleDelete(j._id)}
                              title="Delete"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-4">Recent Activity</h2>
            <div className="space-y-3">
              {[
                { text: 'New application received for Software Engineer position', time: '2 hours ago' },
                { text: 'Placement drive "Data Analyst" has been approved by Admin', time: '5 hours ago' },
                { text: 'Application deadline approaching for Full Stack Developer drive', time: '1 day ago' },
              ].map((a, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-gray-300 mt-1.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-gray-700">{a.text}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{a.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-4">
          {/* Company Profile Card */}
          <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-4">Company Profile</h2>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-xs text-gray-400">Company Name</p>
                <p className="font-semibold text-gray-900">{data?.company?.name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">HR Contact</p>
                <p className="text-gray-700">{data?.company?.hrContactEmail}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Website</p>
                <p className="text-gray-700">{data?.company?.website}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Approval Status</p>
                <StatusBadge status={data?.company?.approvalStatus} />
              </div>
            </div>
            <Button className="w-full mt-4" onClick={() => navigate('/company/profile')}>
              Edit Profile
            </Button>
          </div>

          {/* Notifications */}
          <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-3">🔔 Notifications</h2>
            <div className="space-y-2">
              {['Placement drive "Software Engineer" has been approved by Admin',
                'New student application received for Software Engineer position',
                'Reminder: Application deadline approaching for Data Analyst drive'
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

// ===== COMPANY PROFILE =====
export const CompanyProfile = () => {
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    companyAPI.getProfile()
      .then(res => { setProfile(res.data.data); setForm(res.data.data); })
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await companyAPI.updateProfile(form);
      setProfile(res.data.data);
      setEditing(false);
      toast.success('Profile updated');
    } catch { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  if (loading) return <Spinner />;

  return (
    <div className="space-y-5">
      <PageHeader title="Company Profile" />

      <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-semibold text-gray-900">Profile Information</h2>
          {!editing && (
            <Button variant="secondary" onClick={() => setEditing(true)} size="sm">
              <Edit2 size={14} /> Edit Profile
            </Button>
          )}
        </div>
        {editing ? (
          <div className="grid grid-cols-2 gap-4">
            <Input label="Company Name" value={form.name || ''} onChange={set('name')} className="col-span-2" />
            <Input label="HR Contact Email" value={form.hrContactEmail || ''} onChange={set('hrContactEmail')} />
            <Input label="Website" value={form.website || ''} onChange={set('website')} />
            <Input label="Industry" value={form.industry || ''} onChange={set('industry')} />
            <Input label="Company Size" value={form.companySize || ''} onChange={set('companySize')} />
            <Input label="Location" value={form.location || ''} onChange={set('location')} className="col-span-2" />
            <Textarea label="About Company" value={form.about || ''} onChange={set('about')} className="col-span-2" rows={3} />
            <div className="col-span-2 flex gap-3">
              <Button onClick={handleSave} loading={saving}>Save Changes</Button>
              <Button variant="secondary" onClick={() => setEditing(false)}>Cancel</Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {[
              { label: 'Company Name', value: profile?.name },
              { label: 'HR Contact Email', value: profile?.hrContactEmail },
              { label: 'Website', value: profile?.website },
              { label: 'Industry', value: profile?.industry },
              { label: 'Company Size', value: profile?.companySize },
              { label: 'Location', value: profile?.location },
              { label: 'About Company', value: profile?.about },
            ].map(({ label, value }) => (
              <div key={label} className="grid grid-cols-3 gap-4 py-3 border-b border-gray-50 last:border-0">
                <span className="text-sm text-gray-400">{label}</span>
                <span className="text-sm text-gray-900 col-span-2">{value || '—'}</span>
              </div>
            ))}
            <div className="grid grid-cols-3 gap-4 py-3">
              <span className="text-sm text-gray-400">Approval Status</span>
              <div className="col-span-2"><StatusBadge status={profile?.approvalStatus} /></div>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
        <h2 className="font-semibold text-gray-900 mb-4">Registration Details</h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          {[
            { label: 'Registration Date', value: profile?.registrationDate ? new Date(profile.registrationDate).toLocaleDateString() : '—' },
            { label: 'Approved Date', value: profile?.approvedDate ? new Date(profile.approvedDate).toLocaleDateString() : '—' },
          ].map(({ label, value }) => (
            <div key={label} className="flex justify-between py-2 border-b border-gray-50">
              <span className="text-gray-400">{label}</span>
              <span className="font-medium text-gray-900">{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ===== CREATE PLACEMENT DRIVE =====
export const CreateDrive = () => {
  const [form, setForm] = useState({
    jobTitle: '', jobDescription: '', eligibilityCriteria: '',
    applicationDeadline: '', ctcPackage: '', jobLocation: '', requiredSkills: '',
    jobDescriptionFileUrl: '', jobDescriptionFileName: '',
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));
  const isValid = form.jobTitle && form.jobDescription && form.eligibilityCriteria && form.applicationDeadline;

  const handleJobDescriptionFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File too large (max 5MB)');
      return;
    }
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
    ];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Only PDF, DOC, DOCX, TXT files are allowed');
      return;
    }
    setForm(f => ({
      ...f,
      jobDescriptionFileName: file.name,
      // Demo app: keep file metadata and simulated file URL
      jobDescriptionFileUrl: `https://storage.example.com/job-descriptions/${encodeURIComponent(file.name)}`,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValid) return;
    setLoading(true);
    try {
      await companyAPI.createJob({
        ...form,
        requiredSkills: form.requiredSkills.split(',').map(s => s.trim()).filter(Boolean),
      });
      toast.success('Placement drive submitted for admin approval');
      navigate('/company/drives');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create drive');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <PageHeader title="Create Placement Drive" />
      <form onSubmit={handleSubmit}>
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm space-y-4">
          <Input label="Job Title" value={form.jobTitle} onChange={set('jobTitle')} placeholder="e.g. Software Engineer" required />
          <Textarea label="Job Description" value={form.jobDescription} onChange={set('jobDescription')} placeholder="Describe the role and responsibilities..." required rows={4} />
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Upload Job Description File</label>
            <label className="flex items-center justify-center gap-2 border-2 border-dashed border-gray-200 rounded-lg p-4 cursor-pointer hover:border-gray-400 hover:bg-gray-50 transition-all">
              <input type="file" accept=".pdf,.doc,.docx,.txt" onChange={handleJobDescriptionFile} className="hidden" />
              <Upload size={18} className="text-gray-400" />
              <span className="text-sm text-gray-600">
                {form.jobDescriptionFileName || 'Choose PDF, DOC, DOCX or TXT (Max 5MB)'}
              </span>
            </label>
            {form.jobDescriptionFileName && (
              <p className="text-xs text-gray-500">Selected: {form.jobDescriptionFileName}</p>
            )}
          </div>
          <Textarea label="Eligibility Criteria" value={form.eligibilityCriteria} onChange={set('eligibilityCriteria')} placeholder="e.g. B.Tech CSE/IT, CGPA > 7.0" required rows={2} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Application Deadline" type="date" value={form.applicationDeadline} onChange={set('applicationDeadline')} required />
            <Input label="CTC / Salary Package" value={form.ctcPackage} onChange={set('ctcPackage')} placeholder="e.g. 8 LPA" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Job Location" value={form.jobLocation} onChange={set('jobLocation')} placeholder="e.g. Bangalore" />
            <Input label="Required Skills" value={form.requiredSkills} onChange={set('requiredSkills')} placeholder="React, Node.js, MongoDB" />
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="submit" loading={loading} disabled={!isValid}>
              {isValid ? 'Submit for Approval' : 'Submit (Fill all fields)'}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate('/company/drives')}>Cancel</Button>
          </div>
        </div>
      </form>

      <div className="bg-amber-50 rounded-xl border border-amber-100 p-5">
        <h3 className="font-semibold text-amber-900 mb-2">Important Information</h3>
        <ul className="text-sm text-amber-800 space-y-1">
          <li>• Your placement drive will be submitted for admin approval</li>
          <li>• Students can apply only after admin approves the drive</li>
          <li>• Ensure all information is accurate before submission</li>
          <li>• You can edit the drive details before admin approval</li>
        </ul>
      </div>
    </div>
  );
};

// ===== MY PLACEMENT DRIVES =====
export const MyDrives = () => {
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [appsLoading, setAppsLoading] = useState(false);
  const [editJob, setEditJob] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [editLoading, setEditLoading] = useState(false);
  const navigate = useNavigate();

  const loadJobs = async () => {
    setLoading(true);
    try {
      const res = await companyAPI.getMyJobs();
      setJobs(res.data.data || []);
      setStats(res.data.stats || {});
    } catch { toast.error('Failed to load drives'); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadJobs(); }, []);

  const loadApplications = async (jobId) => {
    setAppsLoading(true);
    try {
      const res = await companyAPI.getJobApplications(jobId);
      setApplications(res.data.data || []);
    } catch { toast.error('Failed to load applications'); }
    finally { setAppsLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this drive?')) return;
    try {
      await companyAPI.deleteJob(id);
      toast.success('Drive deleted');
      loadJobs();
    } catch (err) { toast.error(err.response?.data?.message || 'Cannot delete'); }
  };

  const handleUpdateStatus = async (appId, status) => {
    try {
      await companyAPI.updateApplicationStatus(appId, status);
      toast.success('Status updated');
      if (selectedJob) loadApplications(selectedJob._id);
    } catch { toast.error('Failed to update'); }
  };

  const handleResend = async (id) => {
    try {
      await companyAPI.updateJob(id, { status: 'pending' });
      toast.success('Drive resent for admin approval');
      loadJobs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot resend drive');
    }
  };

  const openEditModal = (job) => {
    setEditJob(job);
    setEditForm({
      jobTitle: job.jobTitle || '',
      jobDescription: job.jobDescription || '',
      jobDescriptionFileName: job.jobDescriptionFileName || '',
      jobDescriptionFileUrl: job.jobDescriptionFileUrl || '',
      eligibilityCriteria: job.eligibilityCriteria || '',
      ctcPackage: job.ctcPackage || '',
      jobLocation: job.jobLocation || '',
      requiredSkills: Array.isArray(job.requiredSkills) ? job.requiredSkills.join(', ') : '',
      applicationDeadline: job.applicationDeadline ? new Date(job.applicationDeadline).toISOString().split('T')[0] : '',
    });
  };

  const setEdit = (field) => (e) => setEditForm(f => ({ ...f, [field]: e.target.value }));

  const handleEditFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File too large (max 5MB)');
      return;
    }
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
    ];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Only PDF, DOC, DOCX, TXT files are allowed');
      return;
    }
    setEditForm(f => ({
      ...f,
      jobDescriptionFileName: file.name,
      jobDescriptionFileUrl: `https://storage.example.com/job-descriptions/${encodeURIComponent(file.name)}`,
    }));
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editJob || !editForm) return;
    setEditLoading(true);
    try {
      await companyAPI.updateJob(editJob._id, {
        ...editForm,
        requiredSkills: (editForm.requiredSkills || '').split(',').map(s => s.trim()).filter(Boolean),
      });
      toast.success('Drive updated');
      setEditJob(null);
      setEditForm(null);
      loadJobs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update drive');
    } finally {
      setEditLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader title="My Placement Drives"
        action={<Button onClick={() => navigate('/company/create-drive')}><PlusCircle size={16} /> Create New Drive</Button>} />

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total Drives', value: stats.total },
          { label: 'Approved', value: stats.approved },
          { label: 'Pending', value: stats.pending },
          { label: 'Closed', value: stats.closed },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <p className="text-xs text-gray-500">{label}</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{value ?? 0}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">All Placement Drives</h2>
        </div>
        {loading ? <Spinner /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {['Drive ID', 'Job Title', 'JD File', 'Deadline', 'Drive Status', 'Applicants', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {jobs.length === 0 ? (
                  <tr><td colSpan={7} className="py-12 text-center text-gray-400">No drives yet. <button onClick={() => navigate('/company/create-drive')} className="text-gray-900 underline">Create one</button></td></tr>
                ) : jobs.map(j => (
                  <tr key={j._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs text-gray-500 font-semibold">{j.driveId}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">{j.jobTitle}</td>
                    <td className="px-4 py-3 text-xs">
                      {j.jobDescriptionFileUrl ? (
                        <a
                          href={j.jobDescriptionFileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          {j.jobDescriptionFileName || 'View JD'}
                        </a>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-500">{new Date(j.applicationDeadline).toLocaleDateString()}</td>
                    <td className="px-4 py-3"><StatusBadge status={j.status} /></td>
                    <td className="px-4 py-3 text-gray-700 font-medium">{j.applicants || 0}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => { setSelectedJob(j); loadApplications(j._id); }}
                          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" title="View Applications">
                          <Eye size={15} />
                        </button>
                        {j.status !== 'approved' && j.status !== 'closed' && (
                          <button
                            className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all"
                            title="Edit"
                            onClick={() => openEditModal(j)}
                          >
                            <Edit2 size={15} />
                          </button>
                        )}
                        {j.status === 'rejected' && (
                          <Button size="sm" variant="secondary" onClick={() => handleResend(j._id)}>
                            Resend
                          </Button>
                        )}
                        {(j.status === 'pending' || j.status === 'rejected') && (
                          <button onClick={() => handleDelete(j._id)}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" title="Delete">
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        isOpen={!!editJob}
        onClose={() => { setEditJob(null); setEditForm(null); }}
        title={`Edit Drive ${editJob?.driveId || ''}`}
        size="xl"
      >
        {!editForm ? <Spinner /> : (
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <Input label="Job Title" value={editForm.jobTitle} onChange={setEdit('jobTitle')} required />
            <Textarea label="Job Description" value={editForm.jobDescription} onChange={setEdit('jobDescription')} required rows={4} />
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Upload Job Description File</label>
              <label className="flex items-center justify-center gap-2 border-2 border-dashed border-gray-200 rounded-lg p-4 cursor-pointer hover:border-gray-400 hover:bg-gray-50 transition-all">
                <input type="file" accept=".pdf,.doc,.docx,.txt" onChange={handleEditFile} className="hidden" />
                <Upload size={18} className="text-gray-400" />
                <span className="text-sm text-gray-600">
                  {editForm.jobDescriptionFileName || 'Choose PDF, DOC, DOCX or TXT (Max 5MB)'}
                </span>
              </label>
              {editForm.jobDescriptionFileName && (
                <p className="text-xs text-gray-500">Selected: {editForm.jobDescriptionFileName}</p>
              )}
            </div>
            <Textarea label="Eligibility Criteria" value={editForm.eligibilityCriteria} onChange={setEdit('eligibilityCriteria')} required rows={2} />
            <div className="grid grid-cols-2 gap-4">
              <Input label="Application Deadline" type="date" value={editForm.applicationDeadline} onChange={setEdit('applicationDeadline')} required />
              <Input label="CTC / Salary Package" value={editForm.ctcPackage} onChange={setEdit('ctcPackage')} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Job Location" value={editForm.jobLocation} onChange={setEdit('jobLocation')} />
              <Input label="Required Skills" value={editForm.requiredSkills} onChange={setEdit('requiredSkills')} placeholder="React, Node.js, MongoDB" />
            </div>
            <div className="flex gap-3 pt-2">
              <Button type="submit" loading={editLoading}>Save Changes</Button>
              <Button type="button" variant="secondary" onClick={() => { setEditJob(null); setEditForm(null); }}>Cancel</Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Applications Modal */}
      <Modal isOpen={!!selectedJob} onClose={() => { setSelectedJob(null); setApplications([]); }}
        title={`Applications for ${selectedJob?.jobTitle} (${selectedJob?.driveId})`} size="xl">
        {appsLoading ? <Spinner /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {['Student Name/ID', 'Branch', 'CGPA', 'Resume', 'Applied Date', 'Status', 'Actions'].map(h => (
                    <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {applications.length === 0 ? (
                  <tr><td colSpan={7} className="py-8 text-center text-gray-400 text-sm">No applications yet</td></tr>
                ) : applications.map(a => (
                  <tr key={a._id} className="hover:bg-gray-50">
                    <td className="px-3 py-3">
                      <p className="font-medium text-gray-900">{a.student?.name}</p>
                      <p className="text-xs text-gray-400">{a.student?.studentId}</p>
                    </td>
                    <td className="px-3 py-3 text-gray-500">{a.student?.branch}</td>
                    <td className="px-3 py-3 font-semibold text-gray-900">{a.student?.cgpa}</td>
                    <td className="px-3 py-3 text-xs">
                      {(a.resumeUrl || a.student?.resumeUrl) ? (
                        <a
                          href={a.resumeUrl || a.student?.resumeUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          {a.resumeName || a.student?.resumeName || 'View Resume'}
                        </a>
                      ) : (
                        <span className="text-gray-400">Not available</span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-gray-500">{new Date(a.appliedAt).toLocaleDateString()}</td>
                    <td className="px-3 py-3"><StatusBadge status={a.status} /></td>
                    <td className="px-3 py-3">
                      <div className="flex gap-1">
                        {a.status !== 'shortlisted' && a.status !== 'selected' && (
                          <Button size="sm" variant="secondary" onClick={() => handleUpdateStatus(a._id, 'shortlisted')}>Shortlist</Button>
                        )}
                        {a.status !== 'selected' && a.status !== 'rejected' && (
                          <Button size="sm" onClick={() => handleUpdateStatus(a._id, 'selected')}>Select</Button>
                        )}
                        {a.status !== 'rejected' && a.status !== 'selected' && (
                          <Button size="sm" variant="danger" onClick={() => handleUpdateStatus(a._id, 'rejected')}>Reject</Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>
    </div>
  );
};

// ===== COMPANY APPLICATIONS =====
export const CompanyApplications = () => {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    companyAPI.getMyJobs().then(res => {
      const j = res.data.data || [];
      setJobs(j);
      if (j.length > 0) { setSelectedJobId(j[0]._id); }
    });
  }, []);

  useEffect(() => {
    if (!selectedJobId) return;
    setLoading(true);
    companyAPI.getJobApplications(selectedJobId)
      .then(res => setApplications(res.data.data || []))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, [selectedJobId]);

  const handleStatusUpdate = async (id, status) => {
    try {
      await companyAPI.updateApplicationStatus(id, status);
      toast.success('Updated');
      const res = await companyAPI.getJobApplications(selectedJobId);
      setApplications(res.data.data || []);
    } catch { toast.error('Failed'); }
  };

  const selectedJob = jobs.find(j => j._id === selectedJobId);

  return (
    <div className="space-y-5">
      <PageHeader title="Applications for Selected Drive" />
      <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-gray-700 whitespace-nowrap">Select Drive:</label>
          <select value={selectedJobId} onChange={e => setSelectedJobId(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-gray-900">
            {jobs.map(j => <option key={j._id} value={j._id}>{j.jobTitle} ({j.driveId})</option>)}
          </select>
        </div>
        {selectedJob && <p className="text-xs text-gray-500 mt-2">Showing applications for: <strong className="text-gray-700">{selectedJob.jobTitle} ({selectedJob.driveId})</strong></p>}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? <Spinner /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {['Student Name/ID', 'Branch', 'CGPA', 'Resume', 'Applied Date', 'Status', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {applications.length === 0 ? (
                  <tr><td colSpan={7} className="py-12 text-center text-gray-400">No applications for this drive</td></tr>
                ) : applications.map(a => (
                  <tr key={a._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{a.student?.name}</p>
                      <p className="text-xs text-gray-400">{a.student?.studentId}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{a.student?.branch}</td>
                    <td className="px-4 py-3 font-semibold text-gray-900">{a.student?.cgpa}</td>
                    <td className="px-4 py-3 text-xs">
                      {(a.resumeUrl || a.student?.resumeUrl) ? (
                        <a
                          href={a.resumeUrl || a.student?.resumeUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          {a.resumeName || a.student?.resumeName || 'View Resume'}
                        </a>
                      ) : (
                        <span className="text-gray-400">Not available</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-500">{new Date(a.appliedAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5 flex-wrap">
                        {a.status !== 'shortlisted' && a.status !== 'selected' && (
                          <Button size="sm" variant="secondary" onClick={() => handleStatusUpdate(a._id, 'shortlisted')}>Shortlist</Button>
                        )}
                        {a.status !== 'selected' && (
                          <Button size="sm" onClick={() => handleStatusUpdate(a._id, 'selected')}>Select</Button>
                        )}
                        {a.status !== 'rejected' && a.status !== 'selected' && (
                          <Button size="sm" variant="danger" onClick={() => handleStatusUpdate(a._id, 'rejected')}>Reject</Button>
                        )}
                      </div>
                    </td>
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

// ===== SHORTLISTED CANDIDATES =====
export const ShortlistedCandidates = () => {
  const [data, setData] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    companyAPI.getShortlisted()
      .then(res => { setData(res.data.data || []); setStats(res.data.stats || {}); })
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, []);

  const handleUpdate = async (id, status) => {
    try {
      await companyAPI.updateApplicationStatus(id, status);
      toast.success('Status updated');
      const res = await companyAPI.getShortlisted();
      setData(res.data.data || []);
      setStats(res.data.stats || {});
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Shortlisted Candidates" />

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Shortlisted', value: stats.total },
          { label: 'Pending Review', value: stats.pendingReview },
          { label: 'Selected', value: stats.selected },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <p className="text-xs text-gray-500">{label}</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{value ?? 0}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">All Shortlisted Candidates</h2>
        </div>
        {loading ? <Spinner /> : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    {['Student Name', 'Branch', 'CGPA', 'Drive Name', 'Current Status', 'Actions'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {data.length === 0 ? (
                    <tr><td colSpan={6} className="py-12 text-center text-gray-400">No shortlisted candidates</td></tr>
                  ) : data.map(a => (
                    <tr key={a._id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-gray-900">{a.student?.name}</p>
                        <p className="text-xs text-gray-400">{a.student?.studentId}</p>
                      </td>
                      <td className="px-4 py-3 text-gray-500">{a.student?.branch}</td>
                      <td className="px-4 py-3 font-semibold text-gray-900">{a.student?.cgpa}</td>
                      <td className="px-4 py-3 text-gray-500">{a.job?.jobTitle} ({a.job?.driveId})</td>
                      <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <Button size="sm" variant="ghost">
                            <Eye size={13} /> View Profile
                          </Button>
                          {a.status !== 'selected' && (
                            <Button size="sm" onClick={() => handleUpdate(a._id, 'selected')}>Select</Button>
                          )}
                          {a.status !== 'rejected' && a.status !== 'selected' && (
                            <Button size="sm" variant="secondary" onClick={() => handleUpdate(a._id, 'rejected')}>Reject</Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-5 py-4 border-t border-gray-100 flex flex-wrap gap-3">
              <Button variant="secondary" size="sm">Export to CSV</Button>
              <Button variant="secondary" size="sm">Filter by Drive</Button>
              <Button variant="secondary" size="sm">Filter by Status</Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
