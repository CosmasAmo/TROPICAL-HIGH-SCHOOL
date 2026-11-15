import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Loader2, Plus, RotateCcw, Save, Trash2, Edit2, ShieldCheck, HeartHandshake } from 'lucide-react';
import { toast } from 'sonner';
import { AdminPageHeader, ConfirmDialog, FormField, HelpNote, Modal, Toggle } from '../../components/admin/AdminUI';
import { ListEditor } from '../../components/admin/ListEditor';
import { ImageField } from '../../components/admin/MediaPicker';
import IconBadge from '../../components/public/IconBadge';
import { ICON_OPTIONS } from '../../lib/constants';
import { useSettings } from '../../contexts/SettingsContext';
import { api, apiMessage } from '../../lib/api';

const EMPTY_VALUE = { title: '', description: '', icon: 'HeartHandshake', position: 0, isPublished: true };

export default function SchoolProfile() {
  const { profile: initialProfile, coreValues: initialValues, reload } = useSettings();
  const [profile, setProfile] = useState(initialProfile || {});
  const [values, setValues] = useState(initialValues || []);
  const [savingProfile, setSavingProfile] = useState(false);

  // Core Value modal state
  const [valueModal, setValueModal] = useState({ open: false, item: null, isEdit: false });
  const [valueForm, setValueForm] = useState(EMPTY_VALUE);
  const [savingValue, setSavingValue] = useState(false);

  // Delete confirm state
  const [deleteDialog, setDeleteDialog] = useState({ open: false, item: null, busy: false });

  useEffect(() => {
    if (initialProfile) setProfile(initialProfile);
  }, [initialProfile]);

  useEffect(() => {
    if (initialValues) setValues(initialValues);
  }, [initialValues]);

  const loadValues = async () => {
    try {
      const { data } = await api.get('/school/values/all');
      setValues(data.data.values || []);
    } catch {
      // Ignore
    }
  };

  const updateProfile = (key, val) => {
    setProfile((prev) => ({ ...prev, [key]: val }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await api.put('/school', profile);
      toast.success('School profile saved successfully.');
      await reload({ quiet: true });
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to save school profile.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const openAddValue = () => {
    setValueForm({ ...EMPTY_VALUE, position: values.length });
    setValueModal({ open: true, item: null, isEdit: false });
  };

  const openEditValue = (val) => {
    setValueForm({
      title: val.title || '',
      description: val.description || '',
      icon: val.icon || 'HeartHandshake',
      position: val.position ?? 0,
      isPublished: val.isPublished ?? true,
    });
    setValueModal({ open: true, item: val, isEdit: true });
  };

  const handleSaveValue = async (e) => {
    e.preventDefault();
    if (!valueForm.title.trim()) {
      toast.error('Please enter a value title.');
      return;
    }
    setSavingValue(true);
    try {
      if (valueModal.isEdit && valueModal.item) {
        await api.put(`/school/values/${valueModal.item.id}`, valueForm);
        toast.success('Core value updated.');
      } else {
        await api.post('/school/values', valueForm);
        toast.success('Core value added.');
      }
      setValueModal({ open: false, item: null, isEdit: false });
      await loadValues();
      await reload({ quiet: true });
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to save core value.'));
    } finally {
      setSavingValue(false);
    }
  };

  const confirmDeleteValue = (item) => {
    setDeleteDialog({ open: true, item, busy: false });
  };

  const handleDeleteValue = async () => {
    if (!deleteDialog.item) return;
    setDeleteDialog((prev) => ({ ...prev, busy: true }));
    try {
      await api.delete(`/school/values/${deleteDialog.item.id}`);
      toast.success('Core value removed.');
      setDeleteDialog({ open: false, item: null, busy: false });
      await loadValues();
      await reload({ quiet: true });
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to delete core value.'));
      setDeleteDialog((prev) => ({ ...prev, busy: false }));
    }
  };

  return (
    <div className="space-y-8">
      <Helmet>
        <title>School Profile | Tropical High School Admin</title>
      </Helmet>

      <AdminPageHeader
        eyebrow="School Details"
        title="School profile & values"
        description="Official institution identity, registration, founding history, vision, mission and core values."
      />

      <form onSubmit={handleSaveProfile} className="space-y-6">
        <section className="admin-card overflow-hidden">
          <header className="border-b border-forest-900/10 bg-forest-50/40 px-5 py-4">
            <h2 className="font-sans text-sm font-semibold text-forest-950">Basic information</h2>
          </header>
          <div className="grid gap-5 p-5 sm:grid-cols-2">
            <FormField label="School name" required>
              <input
                type="text"
                value={profile.name || ''}
                onChange={(e) => updateProfile('name', e.target.value)}
                className="admin-input"
                required
              />
            </FormField>

            <FormField label="Short name (monogram)" hint="Abbreviation used in logo badges, e.g. THS">
              <input
                type="text"
                value={profile.shortName || ''}
                onChange={(e) => updateProfile('shortName', e.target.value)}
                className="admin-input"
              />
            </FormField>

            <FormField label="Motto">
              <input
                type="text"
                value={profile.motto || ''}
                onChange={(e) => updateProfile('motto', e.target.value)}
                className="admin-input"
              />
            </FormField>

            <FormField label="Tagline">
              <input
                type="text"
                value={profile.tagline || ''}
                onChange={(e) => updateProfile('tagline', e.target.value)}
                className="admin-input"
              />
            </FormField>

            <FormField label="Founded year">
              <input
                type="number"
                value={profile.foundedYear || ''}
                onChange={(e) => updateProfile('foundedYear', Number(e.target.value) || null)}
                className="admin-input"
              />
            </FormField>

            <FormField label="Founders">
              <input
                type="text"
                value={profile.founders || ''}
                onChange={(e) => updateProfile('founders', e.target.value)}
                className="admin-input"
              />
            </FormField>

            <FormField label="UNEB centre number">
              <input
                type="text"
                value={profile.unebCentre || ''}
                onChange={(e) => updateProfile('unebCentre', e.target.value)}
                className="admin-input"
              />
            </FormField>

            <FormField label="Regulator">
              <input
                type="text"
                value={profile.regulator || ''}
                onChange={(e) => updateProfile('regulator', e.target.value)}
                className="admin-input"
              />
            </FormField>

            <FormField label="School type">
              <input
                type="text"
                value={profile.schoolType || ''}
                onChange={(e) => updateProfile('schoolType', e.target.value)}
                className="admin-input"
              />
            </FormField>

            <FormField label="Class levels">
              <input
                type="text"
                value={profile.levels || ''}
                onChange={(e) => updateProfile('levels', e.target.value)}
                className="admin-input"
              />
            </FormField>

            <FormField label="Sections">
              <input
                type="text"
                value={profile.sections || ''}
                onChange={(e) => updateProfile('sections', e.target.value)}
                className="admin-input"
              />
            </FormField>

            <div className="sm:col-span-2">
              <ImageField
                label="Official school logo"
                value={profile.logoUrl || ''}
                onChange={(url) => updateProfile('logoUrl', url)}
                folder="brand"
                hint="School crest or logo. Leave empty to use THS monogram badge."
              />
            </div>
          </div>
        </section>

        <section className="admin-card overflow-hidden">
          <header className="border-b border-forest-900/10 bg-forest-50/40 px-5 py-4">
            <h2 className="font-sans text-sm font-semibold text-forest-950">Location & administrative details</h2>
          </header>
          <div className="grid gap-5 p-5 sm:grid-cols-2">
            <FormField label="Town / trading centre" required>
              <input
                type="text"
                value={profile.location || ''}
                onChange={(e) => updateProfile('location', e.target.value)}
                className="admin-input"
                required
              />
            </FormField>

            <FormField label="District" required>
              <input
                type="text"
                value={profile.district || ''}
                onChange={(e) => updateProfile('district', e.target.value)}
                className="admin-input"
                required
              />
            </FormField>

            <FormField label="Region" required>
              <input
                type="text"
                value={profile.region || ''}
                onChange={(e) => updateProfile('region', e.target.value)}
                className="admin-input"
                required
              />
            </FormField>

            <FormField label="Country">
              <input
                type="text"
                value={profile.country || 'Uganda'}
                onChange={(e) => updateProfile('country', e.target.value)}
                className="admin-input"
              />
            </FormField>
          </div>
        </section>

        <section className="admin-card overflow-hidden">
          <header className="border-b border-forest-900/10 bg-forest-50/40 px-5 py-4">
            <h2 className="font-sans text-sm font-semibold text-forest-950">Philosophy, vision & narrative</h2>
          </header>
          <div className="space-y-5 p-5">
            <FormField label="School vision">
              <textarea
                rows={3}
                value={profile.vision || ''}
                onChange={(e) => updateProfile('vision', e.target.value)}
                className="admin-input"
              />
            </FormField>

            <FormField label="School mission">
              <textarea
                rows={3}
                value={profile.mission || ''}
                onChange={(e) => updateProfile('mission', e.target.value)}
                className="admin-input"
              />
            </FormField>

            <FormField label="Educational philosophy">
              <textarea
                rows={4}
                value={profile.philosophy || ''}
                onChange={(e) => updateProfile('philosophy', e.target.value)}
                className="admin-input"
              />
            </FormField>

            <FormField label="School history">
              <textarea
                rows={6}
                value={profile.history || ''}
                onChange={(e) => updateProfile('history', e.target.value)}
                className="admin-input"
              />
            </FormField>

            <FormField label="Headteacher / leadership note">
              <textarea
                rows={4}
                value={profile.leadershipNote || ''}
                onChange={(e) => updateProfile('leadershipNote', e.target.value)}
                className="admin-input"
              />
            </FormField>

            <div>
              <ListEditor
                label="Core school objectives"
                items={profile.objectives || []}
                onChange={(items) => updateProfile('objectives', items)}
                placeholder="Enter objective"
                addLabel="Add objective"
                numbered
              />
            </div>
          </div>
        </section>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="submit"
            disabled={savingProfile}
            className="btn-primary btn-md inline-flex items-center gap-2"
          >
            {savingProfile ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save school profile
          </button>
        </div>
      </form>

      {/* Core Values Section */}
      <section className="admin-card overflow-hidden">
        <header className="flex items-center justify-between border-b border-forest-900/10 bg-forest-50/40 px-5 py-4">
          <div>
            <h2 className="font-sans text-sm font-semibold text-forest-950">Core values</h2>
            <p className="text-xs text-forest-900/50">Values displayed on the homepage and about page</p>
          </div>
          <button type="button" onClick={openAddValue} className="btn-primary btn-sm inline-flex items-center gap-1.5">
            <Plus className="h-3.5 w-3.5" />
            Add core value
          </button>
        </header>

        <div className="divide-y divide-forest-900/5">
          {values.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-forest-900/40">No core values listed yet.</p>
          ) : (
            values.map((val) => (
              <div key={val.id} className="flex items-center justify-between gap-4 p-4 transition hover:bg-forest-50/30">
                <div className="flex items-center gap-3">
                  <IconBadge name={val.icon} />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-forest-950">{val.title}</h3>
                      {!val.isPublished && (
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[0.62rem] text-slate-500">Draft</span>
                      )}
                    </div>
                    {val.description && (
                      <p className="mt-0.5 line-clamp-1 text-xs text-forest-900/60">{val.description}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditValue(val)}
                    className="grid h-8 w-8 place-items-center rounded-lg text-forest-900/50 hover:bg-forest-100 hover:text-forest-950"
                    aria-label="Edit value"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => confirmDeleteValue(val)}
                    className="grid h-8 w-8 place-items-center rounded-lg text-red-500/70 hover:bg-red-50 hover:text-red-600"
                    aria-label="Delete value"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Core Value Modal */}
      <Modal
        open={valueModal.open}
        onClose={() => setValueModal({ open: false, item: null, isEdit: false })}
        title={valueModal.isEdit ? 'Edit core value' : 'Add core value'}
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setValueModal({ open: false, item: null, isEdit: false })}
              className="btn-outline btn-sm"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveValue}
              disabled={savingValue}
              className="btn-primary btn-sm inline-flex items-center gap-1.5"
            >
              {savingValue && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save value
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <FormField label="Title" required>
            <input
              type="text"
              value={valueForm.title}
              onChange={(e) => setValueForm((prev) => ({ ...prev, title: e.target.value }))}
              className="admin-input"
              placeholder="e.g. Respect for one another"
              required
            />
          </FormField>

          <FormField label="Description">
            <textarea
              rows={3}
              value={valueForm.description}
              onChange={(e) => setValueForm((prev) => ({ ...prev, description: e.target.value }))}
              className="admin-input"
              placeholder="Short description of this value..."
            />
          </FormField>

          <FormField label="Icon">
            <div className="flex items-center gap-3">
              <IconBadge name={valueForm.icon} />
              <select
                value={valueForm.icon}
                onChange={(e) => setValueForm((prev) => ({ ...prev, icon: e.target.value }))}
                className="admin-input"
              >
                {ICON_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </FormField>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Display position">
              <input
                type="number"
                value={valueForm.position}
                onChange={(e) => setValueForm((prev) => ({ ...prev, position: Number(e.target.value) || 0 }))}
                className="admin-input"
              />
            </FormField>

            <div className="pt-6">
              <Toggle
                label="Published"
                checked={valueForm.isPublished}
                onChange={(checked) => setValueForm((prev) => ({ ...prev, isPublished: checked }))}
              />
            </div>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, item: null, busy: false })}
        onConfirm={handleDeleteValue}
        busy={deleteDialog.busy}
        title="Delete core value"
        message={`Are you sure you want to delete the core value "${deleteDialog.item?.title}"?`}
      />
    </div>
  );
}
