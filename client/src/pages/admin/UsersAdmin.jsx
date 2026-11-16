import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Edit2, Loader2, Plus, ShieldCheck, Trash2, UserPlus, Users } from 'lucide-react';
import { toast } from 'sonner';
import { AdminPageHeader, ConfirmDialog, FormField, Modal, Toggle, TableEmpty } from '../../components/admin/AdminUI';
import { ROLE_LABELS } from '../../lib/constants';
import { useAuth } from '../../contexts/AuthContext';
import { api, apiMessage } from '../../lib/api';
import { formatDateTime } from '../../lib/utils';

const EMPTY_USER = {
  name: '',
  email: '',
  password: '',
  role: 'admin',
  isActive: true,
};

export default function UsersAdmin() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // User modal state
  const [modal, setModal] = useState({ open: false, isEdit: false, item: null });
  const [form, setForm] = useState(EMPTY_USER);
  const [saving, setSaving] = useState(false);

  // Delete confirm state
  const [deleteDialog, setDeleteDialog] = useState({ open: false, item: null, busy: false });

  const loadUsers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/users');
      setUsers(data.data.users || []);
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to load administrators.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const openAdd = () => {
    setForm(EMPTY_USER);
    setModal({ open: true, isEdit: false, item: null });
  };

  const openEdit = (u) => {
    setForm({
      name: u.name || '',
      email: u.email || '',
      password: '', // blank unless changing
      role: u.role || 'admin',
      isActive: u.isActive ?? true,
    });
    setModal({ open: true, isEdit: true, item: u });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      toast.error('Name and email are required.');
      return;
    }
    if (!modal.isEdit && (!form.password || form.password.length < 8)) {
      toast.error('A password of at least 8 characters is required for new accounts.');
      return;
    }

    setSaving(true);
    try {
      if (modal.isEdit && modal.item) {
        const payload = {
          name: form.name.trim(),
          email: form.email.trim(),
          role: form.role,
          isActive: form.isActive,
        };
        if (form.password) payload.password = form.password;
        await api.put(`/admin/users/${modal.item.id}`, payload);
        toast.success('Administrator account updated.');
      } else {
        await api.post('/admin/users', {
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          role: form.role,
          isActive: form.isActive,
        });
        toast.success('Administrator account created.');
      }
      setModal({ open: false, isEdit: false, item: null });
      await loadUsers();
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to save administrator account.'));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = (u) => {
    setDeleteDialog({ open: true, item: u, busy: false });
  };

  const handleDelete = async () => {
    if (!deleteDialog.item) return;
    setDeleteDialog((prev) => ({ ...prev, busy: true }));
    try {
      await api.delete(`/admin/users/${deleteDialog.item.id}`);
      toast.success('Administrator account deleted.');
      setDeleteDialog({ open: false, item: null, busy: false });
      await loadUsers();
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to delete administrator.'));
      setDeleteDialog((prev) => ({ ...prev, busy: false }));
    }
  };

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Administrators Management | Tropical High School Admin</title>
      </Helmet>

      <AdminPageHeader
        eyebrow="Security & Staff"
        title="Administrator accounts"
        description="Manage staff members who have access to the Tropical High School portal and control their permissions."
        actions={
          <button type="button" onClick={openAdd} className="btn-primary btn-sm inline-flex items-center gap-1.5">
            <UserPlus className="h-3.5 w-3.5" />
            Add administrator
          </button>
        }
      />

      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-forest-900/10 bg-forest-50/50 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-forest-900/50">
              <tr>
                <th className="px-5 py-3.5">Name</th>
                <th className="px-4 py-3.5">Email address</th>
                <th className="px-4 py-3.5">Role</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Last login</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest-900/5">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-forest-900/40">
                    <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                    <span className="mt-2 block text-xs">Loading administrators…</span>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <TableEmpty colSpan={6}>No administrators found.</TableEmpty>
              ) : (
                users.map((u) => {
                  const isCurrent = currentUser?.id === u.id;
                  return (
                    <tr key={u.id} className="transition hover:bg-forest-50/30">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-forest-950">{u.name}</p>
                          {isCurrent && (
                            <span className="rounded bg-forest-100 px-1.5 py-0.5 text-[0.62rem] font-medium text-forest-800">
                              You
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-xs text-forest-900/70">{u.email}</td>
                      <td className="px-4 py-4 text-xs font-medium text-forest-900">
                        {ROLE_LABELS[u.role] || u.role}
                      </td>
                      <td className="px-4 py-4">
                        {u.isActive ? (
                          <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[0.65rem] font-semibold text-emerald-800">
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[0.65rem] font-semibold text-slate-600">
                            Inactive
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-xs text-forest-900/55">
                        {u.lastLoginAt ? formatDateTime(u.lastLoginAt) : 'Never'}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(u)}
                            className="grid h-8 w-8 place-items-center rounded-lg text-forest-900/50 hover:bg-forest-100 hover:text-forest-950"
                            aria-label="Edit administrator"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          {!isCurrent && (
                            <button
                              type="button"
                              onClick={() => confirmDelete(u)}
                              className="grid h-8 w-8 place-items-center rounded-lg text-red-500/70 hover:bg-red-50 hover:text-red-600"
                              aria-label="Delete administrator"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Modal */}
      <Modal
        open={modal.open}
        onClose={() => setModal({ open: false, isEdit: false, item: null })}
        title={modal.isEdit ? 'Edit administrator account' : 'Add administrator account'}
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModal({ open: false, isEdit: false, item: null })}
              className="btn-outline btn-sm"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="btn-primary btn-sm inline-flex items-center gap-1.5"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save account
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <FormField label="Full name" required>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              className="admin-input"
              placeholder="e.g. Kato Moses"
              required
            />
          </FormField>

          <FormField label="Email address" required>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
              className="admin-input"
              placeholder="admin@tropicalhighschoolidudi.ac.ug"
              required
            />
          </FormField>

          <FormField
            label={modal.isEdit ? 'Reset password (leave blank to keep current)' : 'Password'}
            required={!modal.isEdit}
            hint="Minimum 8 characters with at least one letter and number"
          >
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
              className="admin-input"
              placeholder="••••••••••••"
              required={!modal.isEdit}
            />
          </FormField>

          <FormField label="Access role" required>
            <select
              value={form.role}
              onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value }))}
              className="admin-input"
            >
              <option value="editor">Editor — can write news, events, gallery</option>
              <option value="admin">Administrator — full school content & admissions</option>
              <option value="super_admin">Super administrator — can manage staff accounts</option>
            </select>
          </FormField>

          <div className="pt-2">
            <Toggle
              label="Account active"
              description="Inactive accounts cannot sign in to the portal"
              checked={form.isActive}
              onChange={(checked) => setForm((prev) => ({ ...prev, isActive: checked }))}
            />
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, item: null, busy: false })}
        onConfirm={handleDelete}
        busy={deleteDialog.busy}
        title="Delete administrator"
        message={`Are you sure you want to permanently delete the administrator account for "${deleteDialog.item?.email}"?`}
      />
    </div>
  );
}
