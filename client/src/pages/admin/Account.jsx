import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { KeyRound, Loader2, Lock, ShieldCheck, User } from 'lucide-react';
import { toast } from 'sonner';
import { AdminPageHeader, FormField } from '../../components/admin/AdminUI';
import { ROLE_LABELS } from '../../lib/constants';
import { useAuth } from '../../contexts/AuthContext';
import { formatDateTime } from '../../lib/utils';

export default function Account() {
  const { user, changePassword } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [saving, setSaving] = useState(false);

  const update = (key, val) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!form.currentPassword) {
      toast.error('Enter your current password.');
      return;
    }
    if (form.newPassword.length < 10 || !/[A-Za-z]/.test(form.newPassword) || !/[0-9]/.test(form.newPassword)) {
      toast.error('New password must have at least 10 characters, including letters and numbers.');
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      toast.error('The new passwords do not match.');
      return;
    }

    setSaving(true);
    try {
      const msg = await changePassword(form.currentPassword, form.newPassword);
      toast.success(msg || 'Password updated. Please sign in with your new credentials.');
      navigate('/admin/login', { replace: true });
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || 'Failed to change password.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <Helmet>
        <title>My Account | Tropical High School Admin</title>
      </Helmet>

      <AdminPageHeader
        eyebrow="Profile"
        title="My administrator account"
        description="View your active staff credentials and update your security settings."
      />

      <div className="grid gap-6 md:grid-cols-[1fr_1.2fr]">
        {/* User Card */}
        <div className="admin-card p-6 space-y-4">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-forest-800 text-cream font-display text-xl font-bold">
              {user?.name?.[0]?.toUpperCase() || 'A'}
            </span>
            <div>
              <h2 className="text-lg font-semibold text-forest-950">{user?.name}</h2>
              <p className="text-xs text-forest-900/60">{user?.email}</p>
            </div>
          </div>

          <div className="divide-y divide-forest-900/5 pt-2 text-xs">
            <div className="flex justify-between py-2.5">
              <span className="text-forest-900/50">System Role</span>
              <span className="font-semibold text-forest-900">{ROLE_LABELS[user?.role] || user?.role}</span>
            </div>
            <div className="flex justify-between py-2.5">
              <span className="text-forest-900/50">Status</span>
              <span className="font-semibold text-emerald-700">Active</span>
            </div>
            <div className="flex justify-between py-2.5">
              <span className="text-forest-900/50">Last Login</span>
              <span className="text-forest-900/70">{user?.lastLoginAt ? formatDateTime(user.lastLoginAt) : 'Current session'}</span>
            </div>
          </div>
        </div>

        {/* Change Password Form */}
        <div className="admin-card overflow-hidden">
          <header className="border-b border-forest-900/10 bg-forest-50/40 px-5 py-4">
            <h3 className="font-sans text-sm font-semibold text-forest-950 flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-forest-700" />
              Change account password
            </h3>
          </header>

          <form onSubmit={handleChangePassword} className="space-y-4 p-5">
            <FormField label="Current password" required>
              <input
                type="password"
                value={form.currentPassword}
                onChange={(e) => update('currentPassword', e.target.value)}
                className="admin-input"
                placeholder="••••••••••••"
                required
              />
            </FormField>

            <FormField label="New password" required hint="Minimum 10 characters, combining letters and numbers">
              <input
                type="password"
                value={form.newPassword}
                onChange={(e) => update('newPassword', e.target.value)}
                className="admin-input"
                placeholder="••••••••••••"
                required
              />
            </FormField>

            <FormField label="Confirm new password" required>
              <input
                type="password"
                value={form.confirmPassword}
                onChange={(e) => update('confirmPassword', e.target.value)}
                className="admin-input"
                placeholder="••••••••••••"
                required
              />
            </FormField>

            <div className="pt-2 text-right">
              <button
                type="submit"
                disabled={saving}
                className="btn-primary btn-md inline-flex items-center gap-2"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Update password
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
