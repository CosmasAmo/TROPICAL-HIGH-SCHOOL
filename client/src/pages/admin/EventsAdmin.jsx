import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { CalendarDays, Edit2, Loader2, MapPin, Plus, Search, Star, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { AdminPageHeader, ConfirmDialog, TableEmpty } from '../../components/admin/AdminUI';
import Pagination from '../../components/common/Pagination';
import { api, apiMessage } from '../../lib/api';
import { formatEventDates } from '../../lib/utils';

export default function EventsAdmin() {
  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  // Delete event confirm
  const [deleteDialog, setDeleteDialog] = useState({ open: false, item: null, busy: false });

  const loadEvents = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/events/admin', {
        params: { page, limit: 15, q: search || undefined },
      });
      setEvents(data.data.events || []);
      setPagination(data.data.pagination);
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to load school events.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    loadEvents();
  };

  const confirmDeleteEvent = (ev) => {
    setDeleteDialog({ open: true, item: ev, busy: false });
  };

  const handleDeleteEvent = async () => {
    if (!deleteDialog.item) return;
    setDeleteDialog((prev) => ({ ...prev, busy: true }));
    try {
      await api.delete(`/events/${deleteDialog.item.id}`);
      toast.success('Event deleted.');
      setDeleteDialog({ open: false, item: null, busy: false });
      await loadEvents();
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to delete event.'));
      setDeleteDialog((prev) => ({ ...prev, busy: false }));
    }
  };

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Events Management | Tropical High School Admin</title>
      </Helmet>

      <AdminPageHeader
        eyebrow="Publishing"
        title="School events & calendar"
        description="Organise academic schedules, parent visits, sporting matches and term fixtures."
        actions={
          <Link to="/admin/events/new" className="btn-primary btn-sm inline-flex items-center gap-1.5">
            <Plus className="h-3.5 w-3.5" />
            Add new event
          </Link>
        }
      />

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-forest-900/10 bg-white p-4 shadow-soft sm:flex-row sm:items-center sm:justify-between">
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-forest-900/40" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events by title or summary..."
            className="admin-input pl-9"
          />
        </form>
      </div>

      {/* Events Table */}
      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-forest-900/10 bg-forest-50/50 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-forest-900/50">
              <tr>
                <th className="px-5 py-3.5">Event</th>
                <th className="px-4 py-3.5">Dates & timing</th>
                <th className="px-4 py-3.5">Location</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest-900/5">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-forest-900/40">
                    <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                    <span className="mt-2 block text-xs">Loading events…</span>
                  </td>
                </tr>
              ) : events.length === 0 ? (
                <TableEmpty colSpan={5}>No events found. Add your first school fixture or term activity.</TableEmpty>
              ) : (
                events.map((ev) => {
                  const isUpcoming = new Date(ev.endsAt || ev.startsAt) >= new Date();
                  return (
                    <tr key={ev.id} className="transition hover:bg-forest-50/30">
                      <td className="px-5 py-4">
                        <div className="min-w-0">
                          <Link
                            to={`/admin/events/${ev.id}/edit`}
                            className="font-semibold text-forest-950 hover:text-forest-700 hover:underline"
                          >
                            {ev.title}
                          </Link>
                          {ev.isFeatured ? (
                            <span className="ml-2 inline-flex items-center gap-0.5 rounded bg-amber-50 px-1.5 py-0.5 text-[0.62rem] font-medium text-amber-800">
                              <Star className="h-2.5 w-2.5 fill-amber-500 text-amber-500" />
                              Featured
                            </span>
                          ) : null}
                          {ev.summary && (
                            <p className="mt-0.5 line-clamp-1 text-xs text-forest-900/55">{ev.summary}</p>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-xs text-forest-900/70">
                        {formatEventDates(ev.startsAt, ev.endsAt)}
                      </td>
                      <td className="px-4 py-4 text-xs text-forest-900/70">
                        {ev.location || 'School Campus'}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          {ev.isPublished ? (
                            <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[0.65rem] font-semibold text-emerald-800">
                              Published
                            </span>
                          ) : (
                            <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[0.65rem] font-semibold text-slate-600">
                              Draft
                            </span>
                          )}
                          <span
                            className={`inline-flex rounded-full px-2 py-0.5 text-[0.65rem] font-semibold ${
                              isUpcoming ? 'bg-blue-50 text-blue-800' : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {isUpcoming ? 'Upcoming' : 'Past'}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            to={`/admin/events/${ev.id}/edit`}
                            className="grid h-8 w-8 place-items-center rounded-lg text-forest-900/50 hover:bg-forest-100 hover:text-forest-950"
                            aria-label="Edit event"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => confirmDeleteEvent(ev)}
                            className="grid h-8 w-8 place-items-center rounded-lg text-red-500/70 hover:bg-red-50 hover:text-red-600"
                            aria-label="Delete event"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {pagination && pagination.pages > 1 && (
          <div className="border-t border-forest-900/10 p-4">
            <Pagination
              currentPage={page}
              totalPages={pagination.pages}
              onPageChange={(p) => setPage(p)}
            />
          </div>
        )}
      </div>

      {/* Delete Event Confirm */}
      <ConfirmDialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, item: null, busy: false })}
        onConfirm={handleDeleteEvent}
        busy={deleteDialog.busy}
        title="Delete school event"
        message={`Are you sure you want to permanently delete "${deleteDialog.item?.title}"?`}
      />
    </div>
  );
}
