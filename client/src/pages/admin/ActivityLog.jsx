import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { History, Loader2, ShieldCheck, User } from 'lucide-react';
import { toast } from 'sonner';
import { AdminPageHeader, TableEmpty } from '../../components/admin/AdminUI';
import Pagination from '../../components/common/Pagination';
import { api, apiMessage } from '../../lib/api';
import { formatDateTime } from '../../lib/utils';

export default function ActivityLog() {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  const loadActivity = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/activity', {
        params: { page, limit: 25 },
      });
      setLogs(data.data.activity || []);
      setPagination(data.data.pagination);
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to load activity logs.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadActivity();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Audit & Activity Log | Tropical High School Admin</title>
      </Helmet>

      <AdminPageHeader
        eyebrow="Security & Auditing"
        title="System activity log"
        description="Every sign-in, content update, deletion and settings modification is recorded for transparency and compliance."
      />

      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-forest-900/10 bg-forest-50/50 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-forest-900/50">
              <tr>
                <th className="px-5 py-3.5">Timestamp</th>
                <th className="px-4 py-3.5">Administrator</th>
                <th className="px-4 py-3.5">Action</th>
                <th className="px-4 py-3.5">Details</th>
                <th className="px-5 py-3.5">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest-900/5">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-forest-900/40">
                    <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                    <span className="mt-2 block text-xs">Loading audit logs…</span>
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <TableEmpty colSpan={5}>No activity recorded yet.</TableEmpty>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="transition hover:bg-forest-50/30">
                    <td className="px-5 py-3.5 text-xs text-forest-900/60 whitespace-nowrap">
                      {formatDateTime(log.createdAt)}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-forest-950">
                      {log.userName || 'Website visitor / Public'}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="rounded bg-forest-100/70 px-2 py-0.5 font-mono text-[0.68rem] font-medium text-forest-900">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-forest-900/75">
                      {log.description || '—'}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-[0.68rem] text-forest-900/45 whitespace-nowrap">
                      {log.ipAddress || '—'}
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
    </div>
  );
}
