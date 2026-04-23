import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../api';
import { StatusBadge, Button, Spinner, PageHeader, toast, Modal } from '../../components/shared/UI';
import { Search, Eye, CheckCircle, XCircle, Ban } from 'lucide-react';

const ManageCompanies = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [selectedCompany, setSelectedCompany] = useState(null);

  const loadCompanies = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (status) params.status = status;
      const res = await adminAPI.getCompanies(params);
      setCompanies(res.data.data || []);
    } catch { toast.error('Failed to load companies'); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadCompanies(); }, []);

  const handleAction = async (id, action) => {
    try {
      await adminAPI.approveCompany(id, action);
      toast.success(`Company ${action}d successfully`);
      loadCompanies();
    } catch { toast.error('Action failed'); }
  };

  const toWebsiteHref = (website) => {
    if (!website) return '';
    return /^https?:\/\//i.test(website) ? website : `https://${website}`;
  };

  const toGmailComposeHref = (email) => {
    if (!email) return '';
    return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`;
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Manage Companies" subtitle={`${companies.length} companies total`} />

      <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search by company name..."
              className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
              onKeyDown={e => e.key === 'Enter' && loadCompanies()} />
          </div>
          <select value={status} onChange={e => setStatus(e.target.value)}
            className="px-3 py-2.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-gray-900">
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
          <Button onClick={loadCompanies}>Search</Button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Companies List</h2>
          <span className="text-sm text-gray-400">Total: {companies.length} companies</span>
        </div>
        {loading ? <Spinner /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {['Company ID', 'Company Name', 'HR Email', 'Website', 'Approval Status', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {companies.length === 0 ? (
                  <tr><td colSpan={6} className="py-12 text-center text-gray-400">No companies found</td></tr>
                ) : companies.map(c => (
                  <tr key={c._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{c.companyId}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">{c.name}</td>
                    <td className="px-4 py-3 text-xs">
                      {c.hrContactEmail ? (
                        <a
                          href={toGmailComposeHref(c.hrContactEmail)}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          {c.hrContactEmail}
                        </a>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {c.website ? (
                        <a
                          href={toWebsiteHref(c.website)}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          {c.website}
                        </a>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={c.approvalStatus} /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                          title="View"
                          onClick={() => setSelectedCompany(c)}
                        >
                          <Eye size={15} />
                        </button>
                        {c.approvalStatus === 'pending' && (
                          <>
                            <button onClick={() => handleAction(c._id, 'approve')}
                              className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all" title="Approve">
                              <CheckCircle size={15} />
                            </button>
                            <button onClick={() => handleAction(c._id, 'reject')}
                              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" title="Reject">
                              <XCircle size={15} />
                            </button>
                          </>
                        )}
                        {c.approvalStatus === 'approved' && (
                          <button onClick={() => handleAction(c._id, 'reject')}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" title="Revoke">
                            <Ban size={15} />
                          </button>
                        )}
                        {c.approvalStatus === 'rejected' && (
                          <Button size="sm" variant="secondary" onClick={() => handleAction(c._id, 'approve')}>
                            Undo Revoke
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
        isOpen={!!selectedCompany}
        onClose={() => setSelectedCompany(null)}
        title={`Company Details${selectedCompany?.name ? ` - ${selectedCompany.name}` : ''}`}
      >
        {!selectedCompany ? <Spinner /> : (
          <div className="space-y-3 text-sm">
            <div>
              <p className="text-xs text-gray-400">Company Name</p>
              <p className="text-gray-900 font-medium">{selectedCompany.name || '—'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400">HR Email</p>
              {selectedCompany.hrContactEmail ? (
                <a
                  href={toGmailComposeHref(selectedCompany.hrContactEmail)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 hover:underline break-all"
                >
                  {selectedCompany.hrContactEmail}
                </a>
              ) : (
                <p className="text-gray-700">—</p>
              )}
            </div>
            <div>
              <p className="text-xs text-gray-400">Website</p>
              {selectedCompany.website ? (
                <a
                  href={toWebsiteHref(selectedCompany.website)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 hover:underline break-all"
                >
                  {selectedCompany.website}
                </a>
              ) : (
                <p className="text-gray-700 break-all">—</p>
              )}
            </div>
            <div>
              <p className="text-xs text-gray-400">Approval Status</p>
              <div className="mt-1"><StatusBadge status={selectedCompany.approvalStatus} /></div>
            </div>
            <div>
              <p className="text-xs text-gray-400">About</p>
              <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{selectedCompany.about || 'No about information provided.'}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ManageCompanies;
