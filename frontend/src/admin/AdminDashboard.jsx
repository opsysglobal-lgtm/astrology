import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStoredAdmin, logoutAdmin } from '../services/adminService';
import { deleteEnquiry, fetchEnquiries, updateEnquiry } from '../services/enquiryService';
import { fetchAdminBirthChartByEnquiry } from '../services/birthChartService';
import AdminPredictionsPanel from './AdminPredictionsPanel';
import KundliReportView from '../components/KundliReportView';
import goldRuleEnquiry from '../assets/figma/gold-rule-enquiry.svg';

const STATUS_OPTIONS = ['New', 'Contacted', 'In Progress', 'Completed', 'Cancelled'];

const STATUS_BADGE_CLASSES = {
  New: 'border border-sky-300 bg-sky-50 text-sky-900',
  Contacted: 'border border-amber-300 bg-amber-50 text-amber-900',
  'In Progress': 'border border-[#c6a15b] bg-[#f4ebe2] text-[#5a0b1d]',
  Completed: 'border border-emerald-300 bg-emerald-50 text-emerald-900',
  Cancelled: 'border border-stone-300 bg-stone-100 text-stone-800',
};

function formatDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString();
}

function AdminDashboard() {
  const navigate = useNavigate();
  const admin = getStoredAdmin();

  const [activeTab, setActiveTab] = useState('enquiries');
  const [enquiries, setEnquiries] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [statusFilter, setStatusFilter] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [editStatus, setEditStatus] = useState('New');
  const [editNotes, setEditNotes] = useState('');
  const [savingId, setSavingId] = useState(null);

  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const [selectedReport, setSelectedReport] = useState(null);
  const [loadingReportId, setLoadingReportId] = useState(null);

  const handleAuthRedirect = useCallback(
    (err) => {
      if (err?.response?.status === 401) {
        logoutAdmin();
        navigate('/admin/login', { replace: true });
        return true;
      }
      return false;
    },
    [navigate]
  );

  const loadEnquiries = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (statusFilter) params.status = statusFilter;
      if (activeSearch) params.search = activeSearch;

      const result = await fetchEnquiries(params);
      setEnquiries(result.data || []);
      setPagination(result.pagination || { total: 0, page: 1, limit: 10, totalPages: 1 });
    } catch (err) {
      if (!handleAuthRedirect(err)) {
        setError(err.response?.data?.message || 'Failed to load enquiries.');
      }
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, activeSearch, handleAuthRedirect]);

  useEffect(() => {
    loadEnquiries();
  }, [loadEnquiries]);

  function handleLogout() {
    logoutAdmin();
    navigate('/admin/login', { replace: true });
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    setPage(1);
    setActiveSearch(searchInput.trim());
  }

  function handleClearFilters() {
    setSearchInput('');
    setActiveSearch('');
    setStatusFilter('');
    setPage(1);
  }

  function startEditing(enquiry) {
    setEditingId(enquiry.id);
    setEditStatus(enquiry.status);
    setEditNotes(enquiry.admin_notes || '');
    setConfirmDeleteId(null);
    setFeedback('');
    setError('');
  }

  function cancelEditing() {
    setEditingId(null);
  }

  async function handleSaveEdit(id) {
    setSavingId(id);
    setError('');
    setFeedback('');
    try {
      const result = await updateEnquiry(id, {
        status: editStatus,
        admin_notes: editNotes.trim() || null,
      });
      setEnquiries((prev) => prev.map((item) => (item.id === id ? result.data : item)));
      setEditingId(null);
      setFeedback(`Enquiry #${id} updated.`);
    } catch (err) {
      if (!handleAuthRedirect(err)) {
        setError(err.response?.data?.message || 'Failed to update enquiry.');
      }
    } finally {
      setSavingId(null);
    }
  }

  async function handleDelete(id) {
    setDeletingId(id);
    setError('');
    setFeedback('');
    try {
      await deleteEnquiry(id);
      setConfirmDeleteId(null);
      setFeedback(`Enquiry #${id} deleted.`);
      if (enquiries.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        await loadEnquiries();
      }
    } catch (err) {
      if (!handleAuthRedirect(err)) {
        setError(err.response?.data?.message || 'Failed to delete enquiry.');
      }
    } finally {
      setDeletingId(null);
    }
  }

  async function handleViewBirthChart(enquiryId) {
    setLoadingReportId(enquiryId);
    setError('');
    try {
      const report = await fetchAdminBirthChartByEnquiry(enquiryId);
      setSelectedReport(report);
    } catch (err) {
      if (!handleAuthRedirect(err)) {
        setError(err.response?.data?.message || 'Unable to load birth chart for this enquiry.');
      }
    } finally {
      setLoadingReportId(null);
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[5px] border border-[#37242a] bg-[#210c13] p-6 text-[#fffaf3] shadow-sm">
        <div>
          <div className="flex items-center gap-[8px]">
            <img src={goldRuleEnquiry} alt="" className="h-[2px] w-[22px]" />
            <span className="text-[10px] font-semibold tracking-[2px] text-[#c6a15b]">
              PRIVATE CONSULTATIONS
            </span>
          </div>
          <h1 className="font-serif-display mt-1.5 text-[36px] font-medium leading-[38px] text-[#fffaf3]">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-[13px] text-[#e5d3cd]">
            Signed in as{' '}
            <span className="font-semibold text-[#fffaf3]">{admin?.name || 'Admin'}</span> (
            {admin?.email || 'authenticated'})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-[3px] border border-[#775259] bg-[#2d131c] px-3.5 py-2 text-[13px] font-semibold text-[#e8c58a]">
            Total Enquiries: {pagination.total}
          </span>
          <button
            type="button"
            onClick={handleLogout}
            className="cursor-pointer rounded-[3px] bg-[#c6a15b] px-4 py-2 text-[13px] font-semibold text-[#101010] transition-colors hover:bg-[#d4b06b]"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('enquiries')}
          className={`cursor-pointer rounded-[3px] border px-4 py-2 text-[13px] font-semibold transition-colors ${
            activeTab === 'enquiries'
              ? 'border-[#5a0b1d] bg-[#5a0b1d] text-white'
              : 'border-[#ded0c2] bg-[#fffdf8] text-[#251418] hover:bg-[#f4ebe2]'
          }`}
        >
          Consultation Enquiries ({pagination.total})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('predictions')}
          className={`cursor-pointer rounded-[3px] border px-4 py-2 text-[13px] font-semibold transition-colors ${
            activeTab === 'predictions'
              ? 'border-[#5a0b1d] bg-[#5a0b1d] text-white'
              : 'border-[#ded0c2] bg-[#fffdf8] text-[#251418] hover:bg-[#f4ebe2]'
          }`}
        >
          2027 Rashi Predictions
        </button>
      </div>

      {activeTab === 'predictions' ? (
        <AdminPredictionsPanel onUnauthorized={handleAuthRedirect} />
      ) : (
      <div className="rounded-[5px] border border-[#e6d7c8] bg-[#fffdf8] p-6 shadow-sm">
        <form onSubmit={handleSearchSubmit} className="flex flex-wrap items-end gap-3">
          <div className="min-w-[220px] flex-1">
            <label
              htmlFor="search-enquiries"
              className="block text-[12px] font-semibold text-[#251418]"
            >
              Search by Name, Email, or Mobile
            </label>
            <input
              id="search-enquiries"
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search enquiries..."
              className="mt-1 w-full rounded-[3px] border border-[#ded0c2] bg-white px-3 py-2 text-[13px] text-[#251418] placeholder:text-[#695b59] focus:border-[#5a0b1d] focus:outline-none"
            />
          </div>

          <div className="w-48">
            <label
              htmlFor="status-filter"
              className="block text-[12px] font-semibold text-[#251418]"
            >
              Filter by Status
            </label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="mt-1 w-full rounded-[3px] border border-[#ded0c2] bg-white px-3 py-2 text-[13px] text-[#251418] focus:border-[#5a0b1d] focus:outline-none"
            >
              <option value="">All Statuses</option>
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="cursor-pointer rounded-[3px] bg-[#5a0b1d] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#430c19]"
          >
            Search
          </button>

          {(statusFilter || activeSearch) && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="cursor-pointer rounded-[3px] border border-[#ded0c2] bg-white px-4 py-2 text-[13px] font-semibold text-[#251418] hover:bg-[#f4ebe2]"
            >
              Clear
            </button>
          )}

          <button
            type="button"
            onClick={loadEnquiries}
            className="cursor-pointer rounded-[3px] border border-[#ded0c2] bg-white px-4 py-2 text-[13px] font-semibold text-[#251418] hover:bg-[#f4ebe2]"
          >
            Refresh
          </button>
        </form>

        {feedback && (
          <div className="mt-4 rounded-[3px] border border-[#c6a15b] bg-[#f4ebe2] p-3 text-[13px] font-medium text-[#5a0b1d]">
            {feedback}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-[3px] border border-rose-300 bg-rose-50 p-3 text-[13px] font-medium text-rose-900"
          >
            {error}
          </div>
        )}

        <div className="mt-6 space-y-4">
          {loading ? (
            <p className="py-8 text-center text-sm font-medium text-[#3d282c]">
              Loading enquiries...
            </p>
          ) : enquiries.length === 0 ? (
            <p className="py-8 text-center text-sm font-medium text-[#3d282c]">
              No enquiries match the current filter.
            </p>
          ) : (
            enquiries.map((enquiry) => {
              const isEditing = editingId === enquiry.id;
              const isConfirmingDelete = confirmDeleteId === enquiry.id;

              return (
                <div
                  key={enquiry.id}
                  className="rounded-[4px] border border-[#e6d7c8] bg-white p-5 transition-colors hover:border-[#c6a15b]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-[12px] font-semibold text-[#87662d]">
                          #{enquiry.id}
                        </span>
                        <h2 className="font-serif-display text-[26px] font-medium leading-[28px] text-[#5a0b1d]">
                          {enquiry.name}
                        </h2>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            STATUS_BADGE_CLASSES[enquiry.status] ||
                            'border border-stone-300 bg-stone-100 text-stone-800'
                          }`}
                        >
                          {enquiry.status}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[14px] font-medium text-[#251418]">
                        {enquiry.email} <span className="mx-1 text-[#87662d]">•</span>{' '}
                        {enquiry.mobile}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {Boolean(enquiry.has_birth_chart) && (
                        <button
                          type="button"
                          disabled={loadingReportId === enquiry.id}
                          onClick={() => handleViewBirthChart(enquiry.id)}
                          className="cursor-pointer rounded-[3px] border border-[#c6a15b] bg-[#c6a15b] px-3 py-1.5 text-[12px] font-semibold text-[#101010] hover:bg-[#d4b06b] disabled:opacity-60"
                        >
                          {loadingReportId === enquiry.id ? 'Loading...' : 'View Birth Chart'}
                        </button>
                      )}

                      {!isEditing && (
                        <button
                          type="button"
                          onClick={() => startEditing(enquiry)}
                          className="cursor-pointer rounded-[3px] border border-[#c6a15b] bg-[#f4ebe2] px-3 py-1.5 text-[12px] font-semibold text-[#5a0b1d] hover:bg-[#eadbc9]"
                        >
                          Manage
                        </button>
                      )}

                      {isConfirmingDelete ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={deletingId === enquiry.id}
                            onClick={() => handleDelete(enquiry.id)}
                            className="cursor-pointer rounded-[3px] bg-rose-700 px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-rose-800 disabled:opacity-60"
                          >
                            {deletingId === enquiry.id ? 'Deleting...' : 'Confirm Delete'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="cursor-pointer rounded-[3px] border border-[#ded0c2] px-2.5 py-1.5 text-[12px] font-semibold text-[#251418] hover:bg-[#f4ebe2]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(enquiry.id)}
                          className="cursor-pointer rounded-[3px] border border-rose-300 bg-rose-50 px-3 py-1.5 text-[12px] font-semibold text-rose-800 hover:bg-rose-100"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="mt-3.5 grid gap-2.5 rounded-[3px] border border-[#eee3d7] bg-[#fffaf3] p-3 text-[13px] text-[#251418] sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <span className="font-semibold text-[#5a0b1d]">Consultation:</span>{' '}
                      <span className="font-medium">{enquiry.consultation_type || '—'}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-[#5a0b1d]">DOB:</span>{' '}
                      <span className="font-medium">{enquiry.dob || '—'}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-[#5a0b1d]">Birth Time:</span>{' '}
                      <span className="font-medium">{enquiry.birth_time || '—'}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-[#5a0b1d]">Birth Place:</span>{' '}
                      <span className="font-medium">{enquiry.birth_place || '—'}</span>
                    </div>
                  </div>

                  {enquiry.message && (
                    <p className="mt-3 rounded-[3px] border border-[#eee3d7] bg-[#f4ebe2]/60 p-3 text-[14px] leading-[21px] text-[#251418]">
                      {enquiry.message}
                    </p>
                  )}

                  {!isEditing && enquiry.admin_notes && (
                    <p className="mt-2.5 rounded-[3px] border border-[#c6a15b]/60 bg-[#f4ebe2] p-3 text-[13px] font-medium text-[#251418]">
                      <span className="font-semibold text-[#5a0b1d]">Admin Notes:</span>{' '}
                      {enquiry.admin_notes}
                    </p>
                  )}

                  {isEditing && (
                    <div className="mt-4 space-y-3 rounded-[4px] border border-[#e6d7c8] bg-[#fffaf3] p-4">
                      <div className="grid gap-3 sm:grid-cols-3">
                        <div>
                          <label className="block text-[12px] font-semibold text-[#251418]">
                            Status
                          </label>
                          <select
                            value={editStatus}
                            onChange={(e) => setEditStatus(e.target.value)}
                            className="mt-1 w-full rounded-[3px] border border-[#ded0c2] bg-white px-2.5 py-1.5 text-[13px] text-[#251418] focus:border-[#5a0b1d] focus:outline-none"
                          >
                            {STATUS_OPTIONS.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-[12px] font-semibold text-[#251418]">
                            Admin Notes
                          </label>
                          <textarea
                            rows={2}
                            value={editNotes}
                            onChange={(e) => setEditNotes(e.target.value)}
                            placeholder="Add follow-up notes..."
                            className="mt-1 w-full rounded-[3px] border border-[#ded0c2] bg-white px-2.5 py-1.5 text-[13px] text-[#251418] placeholder:text-[#695b59] focus:border-[#5a0b1d] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={savingId === enquiry.id}
                          onClick={() => handleSaveEdit(enquiry.id)}
                          className="cursor-pointer rounded-[3px] bg-[#5a0b1d] px-3.5 py-1.5 text-[12px] font-semibold text-white hover:bg-[#430c19] disabled:opacity-60"
                        >
                          {savingId === enquiry.id ? 'Saving...' : 'Save Changes'}
                        </button>
                        <button
                          type="button"
                          onClick={cancelEditing}
                          className="cursor-pointer rounded-[3px] border border-[#ded0c2] bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#251418] hover:bg-[#f4ebe2]"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="mt-3 flex flex-wrap gap-4 text-[12px] font-medium text-[#5e4e4d]">
                    <span>Created: {formatDateTime(enquiry.created_at)}</span>
                    <span>Updated: {formatDateTime(enquiry.updated_at)}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {pagination.totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between border-t border-[#e6d7c8] pt-4 text-sm">
            <span className="font-medium text-[#3d282c]">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                className="cursor-pointer rounded-[3px] border border-[#ded0c2] px-3 py-1.5 text-[12px] font-semibold text-[#251418] hover:bg-[#f4ebe2] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((prev) => prev + 1)}
                className="cursor-pointer rounded-[3px] border border-[#ded0c2] px-3 py-1.5 text-[12px] font-semibold text-[#251418] hover:bg-[#f4ebe2] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
      )}

      {selectedReport && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/65 p-4 sm:p-8"
        >
          <div className="w-full max-w-5xl overflow-hidden rounded-[6px] border border-[#c6a15b] bg-[#fffaf3] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#37242a] bg-[#210c13] px-6 py-4 text-[#fffaf3]">
              <div>
                <h2 className="font-serif-display text-[28px] font-medium leading-tight">
                  Birth Chart Report — {selectedReport.full_name}
                </h2>
                <p className="text-[12px] text-[#e5d3cd]">
                  Generated on {formatDateTime(selectedReport.created_at)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="cursor-pointer rounded-[3px] border border-[#775259] px-3 py-1.5 text-[12px] font-semibold text-[#fffaf3] hover:border-[#c6a15b] hover:text-[#c6a15b]"
              >
                Close ✕
              </button>
            </div>
            <div className="max-h-[80vh] overflow-y-auto p-6">
              <KundliReportView report={selectedReport} showConsultCta={false} />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default AdminDashboard;
