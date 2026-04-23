import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../api';
import { StatusBadge, Button, Input, Select, Spinner, PageHeader, Table, toast } from '../../components/shared/UI';
import { Search, Eye, Edit2, Ban, UserCheck } from 'lucide-react';

const ManageStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [branch, setBranch] = useState('');
  const [status, setStatus] = useState('');

  const loadStudents = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (branch) params.branch = branch;
      if (status) params.status = status;
      const res = await adminAPI.getStudents(params);
      setStudents(res.data.data || []);
    } catch { toast.error('Failed to load students'); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadStudents(); }, []);

  const handleToggleBlacklist = async (id) => {
    try {
      await adminAPI.toggleBlacklist(id);
      toast.success('Student status updated');
      loadStudents();
    } catch { toast.error('Action failed'); }
  };

  const branches = ['Computer Science', 'Information Technology', 'Electronics', 'Electrical Engineering', 'Mechanical Engineering', 'Civil Engineering'];

  return (
    <div className="space-y-5">
      <PageHeader title="Manage Students" subtitle={`${students.length} students total`} />

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name, ID, or email..."
              className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
              onKeyDown={e => e.key === 'Enter' && loadStudents()}
            />
          </div>
          <select value={branch} onChange={e => setBranch(e.target.value)}
            className="px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 bg-white">
            <option value="">All Branches</option>
            {branches.map(b => <option key={b} value={b}>{b}</option>)}
          </select>
          <select value={status} onChange={e => setStatus(e.target.value)}
            className="px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 bg-white">
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="blacklisted">Blacklisted</option>
          </select>
          <Button onClick={loadStudents}>Search</Button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Students List</h2>
          <span className="text-sm text-gray-400">Total: {students.length} students</span>
        </div>
        {loading ? <Spinner /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {['Student ID', 'Student Name', 'Branch', 'CGPA', 'Resume', 'Status', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {students.length === 0 ? (
                  <tr><td colSpan={7} className="py-12 text-center text-gray-400">No students found</td></tr>
                ) : students.map(s => (
                  <tr key={s._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{s.studentId}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">{s.name}</td>
                    <td className="px-4 py-3 text-gray-500">{s.branch}</td>
                    <td className="px-4 py-3 text-gray-700 font-medium">{s.cgpa}</td>
                    <td className="px-4 py-3 text-xs">
                      {s.resumeUrl ? (
                        <a href={s.resumeUrl} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                          {s.resumeName || 'View Resume'}
                        </a>
                      ) : (
                        <span className="text-gray-400">Not uploaded</span>
                      )}
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={s.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all" title="View">
                          <Eye size={15} />
                        </button>
                        <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all" title="Edit">
                          <Edit2 size={15} />
                        </button>
                        <button
                          onClick={() => handleToggleBlacklist(s._id)}
                          className={`p-1.5 rounded-lg transition-all ${
                            s.status === 'blacklisted'
                              ? 'text-emerald-500 hover:text-emerald-700 hover:bg-emerald-50'
                              : 'text-red-400 hover:text-red-600 hover:bg-red-50'
                          }`}
                          title={s.status === 'blacklisted' ? 'Unblacklist' : 'Blacklist'}
                        >
                          {s.status === 'blacklisted' ? <UserCheck size={15} /> : <Ban size={15} />}
                        </button>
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

export default ManageStudents;
