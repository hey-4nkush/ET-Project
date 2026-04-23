import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../api';
import { StatCard, StatusBadge, Button, Spinner, PageHeader, toast } from '../../components/shared/UI';
import { Users, Building2, Briefcase, FileText, Clock, TrendingUp, AlertCircle, CheckCircle, XCircle } from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [pendingCompanies, setPendingCompanies] = useState([]);
  const [pendingJobs, setPendingJobs] = useState([]);
  const [students, setStudents] = useState([]);
  const [studentSearch, setStudentSearch] = useState('');
  const [companySearch, setCompanySearch] = useState('');
  const [searchStudentsResult, setSearchStudentsResult] = useState([]);
  const [searchCompaniesResult, setSearchCompaniesResult] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsRes, companiesRes, jobsRes, studentsRes] = await Promise.all([
        adminAPI.getDashboard(),
        adminAPI.getCompanies({ status: 'pending' }),
        adminAPI.getJobs({ status: 'pending' }),
        adminAPI.getStudents(),
      ]);
      setStats(statsRes.data.data);
      setPendingCompanies(companiesRes.data.data?.slice(0, 5) || []);
      setPendingJobs(jobsRes.data.data?.slice(0, 5) || []);
      setStudents(studentsRes.data.data?.slice(0, 5) || []);
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveCompany = async (id, action) => {
    try {
      await adminAPI.approveCompany(id, action);
      toast.success(`Company ${action}d`);
      loadData();
    } catch { toast.error('Action failed'); }
  };

  const handleApproveJob = async (id, action) => {
    try {
      await adminAPI.approveJob(id, action);
      toast.success(`Drive ${action}d`);
      loadData();
    } catch { toast.error('Action failed'); }
  };

  const handleSearch = async () => {
    try {
      const [studentRes, companyRes] = await Promise.all([
        studentSearch ? adminAPI.getStudents({ search: studentSearch }) : Promise.resolve({ data: { data: [] } }),
        companySearch ? adminAPI.getCompanies({ search: companySearch }) : Promise.resolve({ data: { data: [] } }),
      ]);
      setSearchStudentsResult((studentRes.data.data || []).slice(0, 5));
      setSearchCompaniesResult((companyRes.data.data || []).slice(0, 5));
    } catch {
      toast.error('Search failed');
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Students" value={stats?.totalStudents} icon={Users} color="blue" />
        <StatCard label="Total Companies" value={stats?.totalCompanies} icon={Building2} color="green" />
        <StatCard label="Total Drives" value={stats?.totalJobs} icon={Briefcase} color="amber" />
        <StatCard label="Total Applications" value={stats?.totalApplications} icon={FileText} color="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Search Panel */}
          <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-4">Search Panel</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="relative">
                <label className="block text-xs text-gray-500 mb-1.5">Search Students by Name / ID</label>
                <input
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900"
                  placeholder="Search students..."
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
              <div className="relative">
                <label className="block text-xs text-gray-500 mb-1.5">Search Companies by Name</label>
                <input
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900"
                  placeholder="Search companies..."
                  value={companySearch}
                  onChange={(e) => setCompanySearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
            </div>
            <div className="mt-3 flex items-center gap-3">
              <Button size="sm" onClick={handleSearch}>Search</Button>
              <p className="text-xs text-gray-500">Results show below (max 5 each).</p>
            </div>
            {(searchStudentsResult.length > 0 || searchCompaniesResult.length > 0) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <div className="border border-gray-100 rounded-lg p-3">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase mb-2">Student Results</h3>
                  {searchStudentsResult.length === 0 ? <p className="text-xs text-gray-400">No student matches</p> : searchStudentsResult.map((s) => (
                    <p key={s._id} className="text-sm text-gray-700">{s.name} ({s.studentId || '—'})</p>
                  ))}
                </div>
                <div className="border border-gray-100 rounded-lg p-3">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase mb-2">Company Results</h3>
                  {searchCompaniesResult.length === 0 ? <p className="text-xs text-gray-400">No company matches</p> : searchCompaniesResult.map((c) => (
                    <p key={c._id} className="text-sm text-gray-700">{c.name}</p>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Pending Company Approvals */}
          <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-4">Pending Company Approvals</h2>
            {pendingCompanies.length === 0 ? (
              <p className="text-sm text-gray-400 py-4 text-center">No pending approvals</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="pb-2 text-left text-xs font-semibold text-gray-400">Company ID</th>
                      <th className="pb-2 text-left text-xs font-semibold text-gray-400">Company Name</th>
                      <th className="pb-2 text-left text-xs font-semibold text-gray-400 hidden sm:table-cell">HR Contact</th>
                      <th className="pb-2 text-left text-xs font-semibold text-gray-400 hidden lg:table-cell">About</th>
                      <th className="pb-2 text-left text-xs font-semibold text-gray-400 hidden md:table-cell">Date</th>
                      <th className="pb-2 text-left text-xs font-semibold text-gray-400">Status</th>
                      <th className="pb-2 text-left text-xs font-semibold text-gray-400">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {pendingCompanies.map(c => (
                      <tr key={c._id} className="hover:bg-gray-50">
                        <td className="py-3 text-gray-500 font-mono text-xs">{c.companyId}</td>
                        <td className="py-3 font-medium text-gray-900">{c.name}</td>
                        <td className="py-3 text-gray-500 hidden sm:table-cell">{c.hrContactEmail}</td>
                        <td className="py-3 text-gray-500 text-xs hidden lg:table-cell max-w-56 truncate" title={c.about || ''}>{c.about || '—'}</td>
                        <td className="py-3 text-gray-500 hidden md:table-cell">{new Date(c.registrationDate).toLocaleDateString()}</td>
                        <td className="py-3"><StatusBadge status={c.approvalStatus} /></td>
                        <td className="py-3">
                          <div className="flex gap-1.5">
                            <Button size="sm" variant="success" onClick={() => handleApproveCompany(c._id, 'approve')}>
                              <CheckCircle size={13} /> Approve
                            </Button>
                            <Button size="sm" variant="secondary" onClick={() => handleApproveCompany(c._id, 'reject')}>
                              <XCircle size={13} />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Pending Drive Approvals */}
          <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-4">Pending Placement Drive Approvals</h2>
            {pendingJobs.length === 0 ? (
              <p className="text-sm text-gray-400 py-4 text-center">No pending drives</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="pb-2 text-left text-xs font-semibold text-gray-400">Drive ID</th>
                      <th className="pb-2 text-left text-xs font-semibold text-gray-400">Company</th>
                      <th className="pb-2 text-left text-xs font-semibold text-gray-400">Job Title</th>
                      <th className="pb-2 text-left text-xs font-semibold text-gray-400">JD File</th>
                      <th className="pb-2 text-left text-xs font-semibold text-gray-400 hidden md:table-cell">Deadline</th>
                      <th className="pb-2 text-left text-xs font-semibold text-gray-400">Status</th>
                      <th className="pb-2 text-left text-xs font-semibold text-gray-400">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {pendingJobs.map(j => (
                      <tr key={j._id} className="hover:bg-gray-50">
                        <td className="py-3 text-gray-500 font-mono text-xs">{j.driveId}</td>
                        <td className="py-3 font-medium text-gray-900">{j.company?.name}</td>
                        <td className="py-3 text-gray-600">{j.jobTitle}</td>
                        <td className="py-3 text-xs">
                          {j.jobDescriptionFileUrl ? (
                            <a href={j.jobDescriptionFileUrl} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                              {j.jobDescriptionFileName || 'View JD'}
                            </a>
                          ) : <span className="text-gray-400">—</span>}
                        </td>
                        <td className="py-3 text-gray-500 hidden md:table-cell">{new Date(j.applicationDeadline).toLocaleDateString()}</td>
                        <td className="py-3"><StatusBadge status={j.status} /></td>
                        <td className="py-3">
                          <div className="flex gap-1.5">
                            <Button size="sm" variant="success" onClick={() => handleApproveJob(j._id, 'approve')}>
                              <CheckCircle size={13} /> Approve
                            </Button>
                            <Button size="sm" variant="secondary" onClick={() => handleApproveJob(j._id, 'reject')}>
                              <XCircle size={13} />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Student Management */}
          <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-4">Student Management</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="pb-2 text-left text-xs font-semibold text-gray-400">Student ID</th>
                    <th className="pb-2 text-left text-xs font-semibold text-gray-400">Name</th>
                    <th className="pb-2 text-left text-xs font-semibold text-gray-400 hidden md:table-cell">Branch</th>
                    <th className="pb-2 text-left text-xs font-semibold text-gray-400">Resume</th>
                    <th className="pb-2 text-left text-xs font-semibold text-gray-400">Status</th>
                    <th className="pb-2 text-left text-xs font-semibold text-gray-400">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {students.map(s => (
                    <tr key={s._id} className="hover:bg-gray-50">
                      <td className="py-3 text-gray-500 font-mono text-xs">{s.studentId}</td>
                      <td className="py-3 font-medium text-gray-900">{s.name}</td>
                      <td className="py-3 text-gray-500 hidden md:table-cell">{s.branch}</td>
                      <td className="py-3 text-xs">
                        {s.resumeUrl ? (
                          <a href={s.resumeUrl} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                            {s.resumeName || 'View Resume'}
                          </a>
                        ) : <span className="text-gray-400">Not uploaded</span>}
                      </td>
                      <td className="py-3"><StatusBadge status={s.status} /></td>
                      <td className="py-3">
                        <Button size="sm" variant="ghost">View</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-4">
          {/* Notifications */}
          <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <AlertCircle size={16} className="text-amber-500" /> Notifications
            </h2>
            <div className="space-y-3">
              {pendingCompanies.slice(0, 3).map((c, i) => (
                <div key={i} className="text-xs text-gray-600 bg-gray-50 rounded-lg p-2.5">
                  New company registration: <strong>{c.name}</strong> (Pending approval)
                </div>
              ))}
              {pendingJobs.slice(0, 2).map((j, i) => (
                <div key={i} className="text-xs text-gray-600 bg-gray-50 rounded-lg p-2.5">
                  New drive submitted: <strong>{j.jobTitle}</strong> by {j.company?.name}
                </div>
              ))}
              {pendingCompanies.length === 0 && pendingJobs.length === 0 && (
                <p className="text-xs text-gray-400">No new notifications</p>
              )}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-3">Quick Stats</h2>
            <div className="space-y-2.5">
              {[
                { label: 'Pending Approvals', value: stats?.pendingCompanies },
                { label: 'Active Drives', value: stats?.activeJobs },
                { label: 'Blacklisted Students', value: stats?.blacklistedStudents },
                { label: 'Placement Rate', value: `${stats?.placementRate || 0}%` },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between items-center text-sm">
                  <span className="text-gray-500">{label}</span>
                  <span className="font-bold text-gray-900">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
