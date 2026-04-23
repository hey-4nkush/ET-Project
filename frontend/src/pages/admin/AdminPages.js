import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../api';
import { StatusBadge, Button, Spinner, PageHeader, toast, Modal } from '../../components/shared/UI';
import { Eye, CheckCircle, XCircle, Search } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

// ===== APPROVE DRIVES =====
export const ApproveDrives = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [company, setCompany] = useState('');
  const [status, setStatus] = useState('');
  const [companies, setCompanies] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);

  const loadJobs = async () => {
    setLoading(true);
    try {
      const params = {};
      if (status) params.status = status;
      if (company) params.company = company;
      const res = await adminAPI.getJobs(params);
      setJobs(res.data.data || []);
    } catch { toast.error('Failed to load drives'); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    loadJobs();
    adminAPI.getCompanies()
      .then((res) => setCompanies(res.data.data || []))
      .catch(() => {});
  }, []);

  const handleAction = async (id, action) => {
    try {
      await adminAPI.approveJob(id, action);
      if (action === 'undo') toast.success('Drive moved back to pending');
      else toast.success(`Drive ${action}d`);
      loadJobs();
    } catch { toast.error('Action failed'); }
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Approve Placement Drives" subtitle={`${jobs.length} drives total`} />

      <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
        <div className="flex gap-3">
          <select value={company} onChange={e => setCompany(e.target.value)}
            className="flex-1 px-3 py-2.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-gray-900">
            <option value="">Select Company</option>
            {companies.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          <select value={status} onChange={e => setStatus(e.target.value)}
            className="flex-1 px-3 py-2.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-gray-900">
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="closed">Closed</option>
          </select>
          <Button onClick={loadJobs}>Filter</Button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Placement Drives</h2>
          <span className="text-sm text-gray-400">Total: {jobs.length} drives</span>
        </div>
        {loading ? <Spinner /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {['Drive ID', 'Company Name', 'Job Title', 'JD File', 'Application Deadline', 'Status', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {jobs.length === 0 ? (
                  <tr><td colSpan={7} className="py-12 text-center text-gray-400">No drives found</td></tr>
                ) : jobs.map(j => (
                  <tr key={j._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs text-gray-500 font-semibold">{j.driveId}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">{j.company?.name}</td>
                    <td className="px-4 py-3 text-gray-600">{j.jobTitle}</td>
                    <td className="px-4 py-3 text-xs">
                      {j.jobDescriptionFileUrl ? (
                        <a href={j.jobDescriptionFileUrl} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                          {j.jobDescriptionFileName || 'View JD'}
                        </a>
                      ) : <span className="text-gray-400">—</span>}
                    </td>
                    <td className="px-4 py-3 text-gray-500">{new Date(j.applicationDeadline).toLocaleDateString()}</td>
                    <td className="px-4 py-3"><StatusBadge status={j.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                          onClick={() => setSelectedJob(j)}
                          title="View"
                        >
                          <Eye size={15} />
                        </button>
                        {j.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleAction(j._id, 'approve')}
                              className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
                              title="Approve"
                            >
                              <CheckCircle size={15} />
                            </button>
                            <button
                              onClick={() => handleAction(j._id, 'reject')}
                              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                              title="Reject"
                            >
                              <XCircle size={15} />
                            </button>
                          </>
                        )}
                        {j.status === 'rejected' && (
                          <Button size="sm" variant="secondary" onClick={() => handleAction(j._id, 'undo')}>
                            Undo Reject
                          </Button>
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
        isOpen={!!selectedJob}
        onClose={() => setSelectedJob(null)}
        title={`Drive Details${selectedJob?.driveId ? ` - ${selectedJob.driveId}` : ''}`}
        size="xl"
      >
        {!selectedJob ? <Spinner /> : (
          <div className="space-y-3 text-sm">
            <div>
              <p className="text-xs text-gray-400">Company Name</p>
              <p className="text-gray-900 font-medium">{selectedJob.company?.name || '—'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400">Job Title</p>
              <p className="text-gray-900 font-medium">{selectedJob.jobTitle || '—'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400">Job Description File</p>
              {selectedJob.jobDescriptionFileUrl ? (
                <a
                  href={selectedJob.jobDescriptionFileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  {selectedJob.jobDescriptionFileName || 'View JD'}
                </a>
              ) : (
                <p className="text-gray-700">Not uploaded</p>
              )}
            </div>
            <div>
              <p className="text-xs text-gray-400">Company About</p>
              <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{selectedJob.company?.about || 'No about information provided.'}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

// ===== APPLICATIONS =====
export const AdminApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [stats, setStats] = useState({ total: 0, applied: 0, shortlisted: 0, selected: 0 });

  const loadApplications = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      const res = await adminAPI.getApplications(params);
      const data = res.data.data || [];
      setApplications(data);
      setStats({
        total: data.length,
        applied: data.filter(a => a.status === 'applied').length,
        shortlisted: data.filter(a => a.status === 'shortlisted').length,
        selected: data.filter(a => a.status === 'selected').length,
      });
    } catch { toast.error('Failed to load applications'); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadApplications(); }, []);

  return (
    <div className="space-y-5">
      <PageHeader title="Applications" subtitle="All placement applications" />

      <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
        <div className="flex gap-3">
          <select className="px-3 py-2.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-gray-900">
            <option>Select Company</option>
          </select>
          <select className="px-3 py-2.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-gray-900">
            <option>Select Drive</option>
          </select>
          <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); }}
            className="px-3 py-2.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-gray-900">
            <option value="">All Status</option>
            <option value="applied">Applied</option>
            <option value="shortlisted">Shortlisted</option>
            <option value="selected">Selected</option>
            <option value="rejected">Rejected</option>
          </select>
          <Button onClick={loadApplications}>Filter</Button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">All Applications</h2>
          <span className="text-sm text-gray-400">Total: {applications.length} applications</span>
        </div>
        {loading ? <Spinner /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {['Application ID', 'Student Name', 'Company', 'Job Title', 'Application Date', 'Status'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {applications.length === 0 ? (
                  <tr><td colSpan={6} className="py-12 text-center text-gray-400">No applications found</td></tr>
                ) : applications.map(a => (
                  <tr key={a._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs text-gray-500 font-semibold">{a.applicationId}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">{a.student?.name}</td>
                    <td className="px-4 py-3 text-gray-600">{a.job?.company?.name}</td>
                    <td className="px-4 py-3 text-gray-600">{a.job?.jobTitle}</td>
                    <td className="px-4 py-3 text-gray-500">{new Date(a.appliedAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {/* Footer Stats */}
        <div className="grid grid-cols-4 divide-x divide-gray-100 border-t border-gray-100">
          {[
            { label: 'Total Applications', value: stats.total },
            { label: 'Applied', value: stats.applied },
            { label: 'Shortlisted', value: stats.shortlisted },
            { label: 'Selected', value: stats.selected },
          ].map(({ label, value }) => (
            <div key={label} className="px-5 py-4">
              <p className="text-xs text-gray-500">{label}</p>
              <p className="text-2xl font-bold text-gray-900 mt-0.5">{value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ===== REPORTS =====
export const AdminReports = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getReports()
      .then(res => setData(res.data.data))
      .catch(() => toast.error('Failed to load reports'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  const yearwiseData = (data?.yearwiseSummary || []).map(y => ({
    year: y.year,
    placed: y.placed,
    total: y.total,
    rate: y.percentage,
  }));

  return (
    <div className="space-y-5">
      <PageHeader title="Reports & Statistics" />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Current Year Placement Rate', value: `${data?.placementRate || 0}%` },
          { label: `Students Placed (2025-26)`, value: data?.studentsPlaced },
          { label: 'Total Active Drives', value: data?.activeJobs },
          { label: 'Companies Participated', value: data?.totalCompanies },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <p className="text-xs text-gray-500">{label}</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
          </div>
        ))}
      </div>

      {/* Placement Statistics Chart */}
      <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
        <h2 className="font-semibold text-gray-900 mb-4">Placement Statistics</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={yearwiseData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="year" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="placed" stroke="#1e293b" strokeWidth={2} dot={{ r: 4 }} name="Students Placed" />
              <Line type="monotone" dataKey="total" stroke="#94a3b8" strokeWidth={2} dot={{ r: 4 }} name="Total Students" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Year-wise Summary */}
      <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
        <h2 className="font-semibold text-gray-900 mb-4">Year-wise Placement Summary</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                {['Academic Year', 'Total Students', 'Placed', 'Placement %'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {(data?.yearwiseSummary || []).map(y => (
                <tr key={y.year} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{y.year}</td>
                  <td className="px-4 py-3 text-gray-600">{y.total}</td>
                  <td className="px-4 py-3 text-gray-600">{y.placed}</td>
                  <td className="px-4 py-3 font-semibold text-gray-900">{y.percentage}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Applications Count per Drive */}
      <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
        <h2 className="font-semibold text-gray-900 mb-4">Applications Count per Drive</h2>
        {data?.appPerDrive?.length > 0 ? (
          <>
            <div className="h-48 mb-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.appPerDrive}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="company" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="applications" fill="#1e293b" radius={[4,4,0,0]} name="Applications" />
                  <Bar dataKey="selected" fill="#10b981" radius={[4,4,0,0]} name="Selected" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    {['Company', 'Job Title', 'Applications', 'Shortlisted', 'Selected'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {data.appPerDrive.map((d, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium text-gray-900">{d.company}</td>
                      <td className="px-4 py-3 text-gray-600">{d.jobTitle}</td>
                      <td className="px-4 py-3 font-bold text-gray-900">{d.applications}</td>
                      <td className="px-4 py-3 text-gray-600">{d.shortlisted}</td>
                      <td className="px-4 py-3 text-gray-600">{d.selected}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : <p className="text-sm text-gray-400 py-4 text-center">No application data yet</p>}
      </div>
    </div>
  );
};
