import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useSearchParams } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  FileText,
  Inbox,
  Loader2,
  Mail,
  Phone,
  Search,
  Trash2,
  User,
} from 'lucide-react';
import { toast } from 'sonner';
import { AdminPageHeader, ConfirmDialog, FormField, Modal, StatusBadge, TableEmpty } from '../../components/admin/AdminUI';
import Pagination from '../../components/common/Pagination';
import { api, apiMessage } from '../../lib/api';
import { cn, formatDate, formatDateTime } from '../../lib/utils';

export default function EnquiriesAdmin() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') === 'contact' ? 'contact' : 'admission';

  const [items, setItems] = useState([]);
  const [counts, setCounts] = useState({});
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState('');
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);

  // Detail modal state
  const [activeItem, setActiveItem] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [internalNotes, setInternalNotes] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);

  // Delete confirm state
  const [deleteDialog, setDeleteDialog] = useState({ open: false, item: null, busy: false });

  const setTab = (newTab) => {
    setSearchParams({ tab: newTab });
    setPage(1);
    setStatusFilter('');
    setUnreadOnly(false);
    setSearchQuery('');
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const endpoint = activeTab === 'admission' ? '/enquiries/admission' : '/enquiries/contact';
      const { data } = await api.get(endpoint, {
        params: {
          page,
          limit: 15,
          status: statusFilter || undefined,
          unread: unreadOnly ? 'true' : undefined,
          search: searchQuery || undefined,
        },
      });
      setItems(data.data.enquiries || []);
      setCounts(data.data.counts || {});
      setPagination(data.data.pagination);
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to load enquiries.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, page, statusFilter, unreadOnly]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    loadData();
  };

  const openDetail = (item) => {
    setActiveItem(item);
    setInternalNotes(item.internalNotes || '');
    setModalOpen(true);

    // If unread, mark as read automatically
    if (!item.isRead) {
      markReadStatus(item.id, true);
    }
  };

  const markReadStatus = async (id, isRead) => {
    const endpoint = activeTab === 'admission' ? `/enquiries/admission/${id}` : `/enquiries/contact/${id}`;
    try {
      await api.patch(endpoint, { isRead });
      setItems((prev) =>
        prev.map((it) => (it.id === id ? { ...it, isRead } : it)),
      );
      if (activeItem?.id === id) {
        setActiveItem((prev) => ({ ...prev, isRead }));
      }
    } catch {
      // Quiet fail
    }
  };

  const handleStatusChange = async (newStatus) => {
    if (!activeItem) return;
    const endpoint = activeTab === 'admission' ? `/enquiries/admission/${activeItem.id}` : `/enquiries/contact/${activeItem.id}`;
    try {
      await api.patch(endpoint, { status: newStatus });
      toast.success(`Status updated to ${newStatus}.`);
      setActiveItem((prev) => ({ ...prev, status: newStatus }));
      setItems((prev) =>
        prev.map((it) => (it.id === activeItem.id ? { ...it, status: newStatus } : it)),
      );
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to update status.'));
    }
  };

  const handleSaveNotes = async () => {
    if (!activeItem) return;
    setSavingNotes(true);
    const endpoint = activeTab === 'admission' ? `/enquiries/admission/${activeItem.id}` : `/enquiries/contact/${activeItem.id}`;
    try {
      await api.patch(endpoint, { internalNotes });
      toast.success('Internal staff notes saved.');
      setActiveItem((prev) => ({ ...prev, internalNotes }));
      setItems((prev) =>
        prev.map((it) => (it.id === activeItem.id ? { ...it, internalNotes } : it)),
      );
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to save notes.'));
    } finally {
      setSavingNotes(false);
    }
  };

  const downloadDocument = async (id) => {
    try {
      const response = await api.get(`/enquiries/admission/${id}/document`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', activeItem?.documentName || 'admission-document.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      toast.error(apiMessage(err, 'Could not download attached document.'));
    }
  };

  const confirmDelete = (item) => {
    setDeleteDialog({ open: true, item, busy: false });
  };

  const handleDelete = async () => {
    if (!deleteDialog.item) return;
    setDeleteDialog((prev) => ({ ...prev, busy: true }));
    const endpoint = activeTab === 'admission' ? `/enquiries/admission/${deleteDialog.item.id}` : `/enquiries/contact/${deleteDialog.item.id}`;
    try {
      await api.delete(endpoint);
      toast.success('Enquiry deleted.');
      setDeleteDialog({ open: false, item: null, busy: false });
      if (activeItem?.id === deleteDialog.item.id) setModalOpen(false);
      await loadData();
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to delete enquiry.'));
      setDeleteDialog((prev) => ({ ...prev, busy: false }));
    }
  };

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Enquiries Management | Tropical High School Admin</title>
      </Helmet>

      <AdminPageHeader
        eyebrow="Community & Inquiries"
        title="School enquiries inbox"
        description="Review admission applications, general enquiries, parent messages and contact requests."
      />

      {/* Tabs */}
      <div className="flex gap-2 border-b border-forest-900/10 pb-3">
        <button
          type="button"
          onClick={() => setTab('admission')}
          className={cn(
            'flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold tracking-wide transition',
            activeTab === 'admission'
              ? 'bg-forest-900 text-cream shadow-sm'
              : 'bg-forest-50 text-forest-900/70 hover:bg-forest-100 hover:text-forest-950',
          )}
        >
          <ClipboardList className="h-4 w-4" />
          Admission enquiries
          {counts.unread > 0 && activeTab === 'admission' && (
            <span className="rounded-full bg-gold-400 px-1.5 py-0.2 text-[0.62rem] font-bold text-forest-950">
              {counts.unread}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setTab('contact')}
          className={cn(
            'flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold tracking-wide transition',
            activeTab === 'contact'
              ? 'bg-forest-900 text-cream shadow-sm'
              : 'bg-forest-50 text-forest-900/70 hover:bg-forest-100 hover:text-forest-950',
          )}
        >
          <Inbox className="h-4 w-4" />
          General messages
          {counts.unread > 0 && activeTab === 'contact' && (
            <span className="rounded-full bg-gold-400 px-1.5 py-0.2 text-[0.62rem] font-bold text-forest-950">
              {counts.unread}
            </span>
          )}
        </button>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-forest-900/10 bg-white p-4 shadow-soft sm:flex-row sm:items-center sm:justify-between">
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-forest-900/40" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              activeTab === 'admission'
                ? 'Search by student name, parent, phone or email...'
                : 'Search by sender name, subject, phone or message...'
            }
            className="admin-input pl-9"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="admin-input text-xs sm:w-40"
          >
            <option value="">All statuses</option>
            {activeTab === 'admission' ? (
              <>
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="application_sent">Application sent</option>
                <option value="enrolled">Enrolled</option>
                <option value="closed">Closed</option>
              </>
            ) : (
              <>
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="in_progress">In progress</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </>
            )}
          </select>

          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-forest-900/10 bg-forest-50/40 px-3 py-2 text-xs font-medium text-forest-900/70">
            <input
              type="checkbox"
              checked={unreadOnly}
              onChange={(e) => {
                setUnreadOnly(e.target.checked);
                setPage(1);
              }}
              className="rounded border-forest-300 text-forest-700"
            />
            Unread only
          </label>
        </div>
      </div>

      {/* Enquiries Table */}
      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-forest-900/10 bg-forest-50/50 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-forest-900/50">
              <tr>
                <th className="px-5 py-3.5">Ref</th>
                <th className="px-4 py-3.5">{activeTab === 'admission' ? 'Student & Parent' : 'Sender'}</th>
                <th className="px-4 py-3.5">{activeTab === 'admission' ? 'Class & Type' : 'Subject'}</th>
                <th className="px-4 py-3.5">Contact info</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest-900/5">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-forest-900/40">
                    <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                    <span className="mt-2 block text-xs">Loading enquiries…</span>
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <TableEmpty colSpan={7}>No enquiries found matching your filter criteria.</TableEmpty>
              ) : (
                items.map((it) => (
                  <tr
                    key={it.id}
                    onClick={() => openDetail(it)}
                    className={cn(
                      'cursor-pointer transition hover:bg-forest-50/40',
                      !it.isRead && 'bg-gold-50/20 font-medium',
                    )}
                  >
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-forest-800">
                      <div className="flex items-center gap-1.5">
                        {!it.isRead && <span className="h-2 w-2 rounded-full bg-gold-400" />}
                        {it.reference}
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      {activeTab === 'admission' ? (
                        <div>
                          <p className="text-forest-950">{it.studentName}</p>
                          <p className="text-[0.68rem] text-forest-900/50">Parent: {it.parentName}</p>
                        </div>
                      ) : (
                        <p className="text-forest-950">{it.fullName}</p>
                      )}
                    </td>

                    <td className="px-4 py-4">
                      {activeTab === 'admission' ? (
                        <span className="inline-flex rounded-full bg-cream px-2 py-0.5 text-xs text-forest-900">
                          {it.classLevel} · {it.boarding === 'boarding' ? 'Boarding' : 'Day'}
                        </span>
                      ) : (
                        <p className="line-clamp-1 text-xs text-forest-900/80">{it.subject}</p>
                      )}
                    </td>

                    <td className="px-4 py-4 text-xs text-forest-900/70">
                      <p>{it.phone}</p>
                      <p className="text-[0.68rem] text-forest-900/50">{it.email}</p>
                    </td>

                    <td className="px-4 py-4">
                      <StatusBadge status={it.status} type={activeTab} />
                    </td>

                    <td className="px-4 py-4 text-xs text-forest-900/55">
                      {formatDate(it.createdAt)}
                    </td>

                    <td className="px-5 py-4 text-right">
                      <div
                        className="flex items-center justify-end gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => openDetail(it)}
                          className="grid h-8 w-8 place-items-center rounded-lg text-forest-900/50 hover:bg-forest-100 hover:text-forest-950"
                          aria-label="View details"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => confirmDelete(it)}
                          className="grid h-8 w-8 place-items-center rounded-lg text-red-500/70 hover:bg-red-50 hover:text-red-600"
                          aria-label="Delete enquiry"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {pagination && pagination.pages > 1 && (
          <div className="border-t border-forest-900/10 p-4">
            <Pagination currentPage={page} totalPages={pagination.pages} onPageChange={(p) => setPage(p)} />
          </div>
        )}
      </div>

      {/* Enquiry Detail Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={activeItem?.reference}
        description={
          activeTab === 'admission'
            ? `Admission enquiry for ${activeItem?.studentName}`
            : `Message from ${activeItem?.fullName}`
        }
        size="lg"
        footer={
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => markReadStatus(activeItem?.id, !activeItem?.isRead)}
              className="btn-outline btn-sm"
            >
              Mark as {activeItem?.isRead ? 'unread' : 'read'}
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => confirmDelete(activeItem)}
                className="btn-outline btn-sm text-red-600 hover:bg-red-50"
              >
                Delete
              </button>
              <button type="button" onClick={() => setModalOpen(false)} className="btn-primary btn-sm">
                Done
              </button>
            </div>
          </div>
        }
      >
        {activeItem && (
          <div className="space-y-6">
            {/* Status Selector Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-forest-900/10 bg-forest-50/50 p-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-forest-900/50">Current status:</span>
                <StatusBadge status={activeItem.status} type={activeTab} />
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-forest-900/50">Update to:</span>
                <select
                  value={activeItem.status}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  className="admin-input text-xs py-1"
                >
                  {activeTab === 'admission' ? (
                    <>
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="application_sent">Application sent</option>
                      <option value="enrolled">Enrolled</option>
                      <option value="closed">Closed</option>
                    </>
                  ) : (
                    <>
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="in_progress">In progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                    </>
                  )}
                </select>
              </div>
            </div>

            {/* Applicant or Sender info */}
            {activeTab === 'admission' ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="admin-card p-4 space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-forest-900/40">Student Information</h4>
                  <p className="text-sm font-semibold text-forest-950">{activeItem.studentName}</p>
                  <p className="text-xs text-forest-900/70">
                    Applying for: <span className="font-semibold text-forest-900">{activeItem.classLevel}</span> ({activeItem.boarding})
                  </p>
                  {activeItem.dateOfBirth && (
                    <p className="text-xs text-forest-900/60">Date of Birth: {formatDate(activeItem.dateOfBirth)}</p>
                  )}
                  {activeItem.gender && (
                    <p className="text-xs text-forest-900/60">Gender: {activeItem.gender}</p>
                  )}
                  {activeItem.districtOfBirth && (
                    <p className="text-xs text-forest-900/60">District: {activeItem.districtOfBirth}</p>
                  )}
                  {activeItem.formerSchool && (
                    <p className="text-xs text-forest-900/60">Former School: {activeItem.formerSchool}</p>
                  )}
                </div>

                <div className="admin-card p-4 space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-forest-900/40">Parent / Guardian</h4>
                  <p className="text-sm font-semibold text-forest-950">{activeItem.parentName}</p>
                  <p className="text-xs text-forest-900/70 flex items-center gap-1.5">
                    <Phone className="h-3 w-3 text-forest-600" />
                    <a href={`tel:${activeItem.phone}`} className="hover:underline">{activeItem.phone}</a>
                  </p>
                  <p className="text-xs text-forest-900/70 flex items-center gap-1.5">
                    <Mail className="h-3 w-3 text-forest-600" />
                    <a href={`mailto:${activeItem.email}`} className="hover:underline">{activeItem.email}</a>
                  </p>
                  {activeItem.hearAbout && (
                    <p className="text-xs text-forest-900/50 pt-1">Learned of THS from: {activeItem.hearAbout}</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="admin-card p-4 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-forest-900/40">Sender Information</h4>
                <p className="text-sm font-semibold text-forest-950">{activeItem.fullName}</p>
                <div className="flex flex-wrap gap-4 text-xs text-forest-900/70">
                  <span className="flex items-center gap-1">
                    <Phone className="h-3 w-3 text-forest-600" />
                    <a href={`tel:${activeItem.phone}`} className="hover:underline">{activeItem.phone || 'No phone'}</a>
                  </span>
                  <span className="flex items-center gap-1">
                    <Mail className="h-3 w-3 text-forest-600" />
                    <a href={`mailto:${activeItem.email}`} className="hover:underline">{activeItem.email}</a>
                  </span>
                </div>
              </div>
            )}

            {/* Message / Remarks */}
            <div className="admin-card p-4 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-forest-900/40">
                {activeTab === 'admission' ? 'Additional Notes / Message' : `Subject: ${activeItem.subject}`}
              </h4>
              <p className="text-xs leading-relaxed text-forest-900/80 whitespace-pre-wrap">
                {activeItem.message || 'No additional message was submitted.'}
              </p>
            </div>

            {/* Attached document for admission */}
            {activeTab === 'admission' && activeItem.hasDocument && (
              <div className="flex items-center justify-between rounded-xl border border-forest-900/10 bg-forest-50/50 p-4">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-forest-100 text-forest-800">
                    <FileText className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-forest-950">
                      {activeItem.documentName || 'Attached application document'}
                    </p>
                    <p className="text-[0.62rem] text-forest-900/50">Stored securely on school server</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => downloadDocument(activeItem.id)}
                  className="btn-outline btn-sm inline-flex items-center gap-1.5"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download document
                </button>
              </div>
            )}

            {/* Internal staff notes */}
            <div className="space-y-2">
              <FormField label="Staff internal notes" hint="Internal notes are private and never visible to applicants">
                <textarea
                  rows={3}
                  value={internalNotes}
                  onChange={(e) => setInternalNotes(e.target.value)}
                  className="admin-input text-xs"
                  placeholder="e.g. Called parent on 15 Nov; confirmed arrival for interview next Monday..."
                />
              </FormField>
              <div className="text-right">
                <button
                  type="button"
                  onClick={handleSaveNotes}
                  disabled={savingNotes}
                  className="btn-outline btn-sm inline-flex items-center gap-1"
                >
                  {savingNotes && <Loader2 className="h-3 w-3 animate-spin" />}
                  Save staff notes
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, item: null, busy: false })}
        onConfirm={handleDelete}
        busy={deleteDialog.busy}
        title="Delete enquiry record"
        message={`Are you sure you want to permanently delete enquiry reference "${deleteDialog.item?.reference}"?`}
      />
    </div>
  );
}
