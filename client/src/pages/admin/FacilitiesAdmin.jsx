import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Building2, Edit2, Loader2, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { AdminPageHeader, ConfirmDialog, FormField, Modal, Toggle } from '../../components/admin/AdminUI';
import { ListEditor } from '../../components/admin/ListEditor';
import { ImageField } from '../../components/admin/MediaPicker';
import IconBadge from '../../components/public/IconBadge';
import { ICON_OPTIONS } from '../../lib/constants';
import { api, apiMessage } from '../../lib/api';

const EMPTY_FACILITY = {
  title: '',
  slug: '',
  summary: '',
  description: '',
  features: [],
  icon: 'School',
  imageUrl: '',
  position: 0,
  isPublished: true,
};

export default function FacilitiesAdmin() {
  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(true);

  // Facility modal state
  const [modal, setModal] = useState({ open: false, isEdit: false, item: null });
  const [form, setForm] = useState(EMPTY_FACILITY);
  const [saving, setSaving] = useState(false);

  // Delete confirm state
  const [deleteDialog, setDeleteDialog] = useState({ open: false, item: null, busy: false });

  const loadFacilities = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/facilities/all');
      setFacilities(data.data.facilities || []);
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to load school facilities.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFacilities();
  }, []);

  const openAdd = () => {
    setForm({ ...EMPTY_FACILITY, position: facilities.length });
    setModal({ open: true, isEdit: false, item: null });
  };

  const openEdit = (item) => {
    setForm({
      title: item.title || '',
      slug: item.slug || '',
      summary: item.summary || '',
      description: item.description || '',
      features: item.features || [],
      icon: item.icon || 'School',
      imageUrl: item.imageUrl || '',
      position: item.position ?? 0,
      isPublished: item.isPublished ?? true,
    });
    setModal({ open: true, isEdit: true, item });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.summary.trim()) {
      toast.error('Title and summary are required.');
      return;
    }

    setSaving(true);
    try {
      if (modal.isEdit && modal.item) {
        await api.put(`/facilities/${modal.item.id}`, form);
        toast.success('Facility details updated.');
      } else {
        await api.post('/facilities', form);
        toast.success('Facility added.');
      }
      setModal({ open: false, isEdit: false, item: null });
      await loadFacilities();
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to save facility.'));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = (item) => {
    setDeleteDialog({ open: true, item, busy: false });
  };

  const handleDelete = async () => {
    if (!deleteDialog.item) return;
    setDeleteDialog((prev) => ({ ...prev, busy: true }));
    try {
      await api.delete(`/facilities/${deleteDialog.item.id}`);
      toast.success('Facility removed.');
      setDeleteDialog({ open: false, item: null, busy: false });
      await loadFacilities();
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to delete facility.'));
      setDeleteDialog((prev) => ({ ...prev, busy: false }));
    }
  };

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Facilities Management | Tropical High School Admin</title>
      </Helmet>

      <AdminPageHeader
        eyebrow="Campus"
        title="School facilities"
        description="Showcase science laboratories, ICT suites, library, boarding dormitories, dining and sports grounds."
        actions={
          <button type="button" onClick={openAdd} className="btn-primary btn-sm inline-flex items-center gap-1.5">
            <Plus className="h-3.5 w-3.5" />
            Add facility
          </button>
        }
      />

      {loading ? (
        <div className="py-20 text-center">
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-forest-900/30" />
          <p className="mt-2 text-xs text-forest-900/40">Loading facilities…</p>
        </div>
      ) : facilities.length === 0 ? (
        <div className="admin-card py-16 text-center">
          <Building2 className="mx-auto h-8 w-8 text-forest-900/30" />
          <p className="mt-3 text-sm text-forest-900/50">No facilities listed yet.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {facilities.map((fac) => (
            <div key={fac.id} className="admin-card flex flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <IconBadge name={fac.icon} />
                  {!fac.isPublished && (
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[0.62rem] text-slate-500">Draft</span>
                  )}
                </div>

                <h3 className="mt-3 font-sans text-lg font-semibold text-forest-950">{fac.title}</h3>
                <p className="mt-1 line-clamp-3 text-xs leading-5 text-forest-900/60">{fac.summary}</p>

                {fac.features?.length ? (
                  <div className="mt-4 flex flex-wrap gap-1">
                    {fac.features.slice(0, 3).map((f, i) => (
                      <span key={i} className="rounded bg-cream px-2 py-0.5 text-[0.62rem] text-forest-900/70">
                        {f}
                      </span>
                    ))}
                    {fac.features.length > 3 && (
                      <span className="text-[0.62rem] text-forest-900/40">+{fac.features.length - 3} more</span>
                    )}
                  </div>
                ) : null}
              </div>

              <div className="mt-5 flex items-center justify-end gap-1 border-t border-forest-900/5 pt-3">
                <button
                  type="button"
                  onClick={() => openEdit(fac)}
                  className="grid h-8 w-8 place-items-center rounded-lg text-forest-900/50 hover:bg-forest-100 hover:text-forest-950"
                  aria-label="Edit facility"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => confirmDelete(fac)}
                  className="grid h-8 w-8 place-items-center rounded-lg text-red-500/70 hover:bg-red-50 hover:text-red-600"
                  aria-label="Delete facility"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Facility Modal */}
      <Modal
        open={modal.open}
        onClose={() => setModal({ open: false, isEdit: false, item: null })}
        title={modal.isEdit ? 'Edit facility' : 'Add campus facility'}
        size="lg"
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
              Save facility
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Facility title" required>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                className="admin-input"
                placeholder="e.g. Science Laboratory"
                required
              />
            </FormField>

            <FormField label="URL Slug" hint="Leave blank to generate automatically">
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm((prev) => ({ ...prev, slug: e.target.value }))}
                className="admin-input"
                placeholder="science-laboratory"
              />
            </FormField>
          </div>

          <FormField label="Summary" required hint="Short overview for facility cards">
            <textarea
              rows={2}
              value={form.summary}
              onChange={(e) => setForm((prev) => ({ ...prev, summary: e.target.value }))}
              className="admin-input"
              placeholder="Brief description of the facility and equipment..."
              required
            />
          </FormField>

          <FormField label="Full description">
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              className="admin-input"
              placeholder="Detailed information regarding capacity, usage rules and features..."
            />
          </FormField>

          <ListEditor
            label="Key features & equipment"
            items={form.features || []}
            onChange={(items) => setForm((prev) => ({ ...prev, features: items }))}
            placeholder="e.g. 40 desktop computers connected to high-speed internet"
            addLabel="Add feature"
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Icon">
              <div className="flex items-center gap-3">
                <IconBadge name={form.icon} />
                <select
                  value={form.icon}
                  onChange={(e) => setForm((prev) => ({ ...prev, icon: e.target.value }))}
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

            <FormField label="Display position">
              <input
                type="number"
                value={form.position}
                onChange={(e) => setForm((prev) => ({ ...prev, position: Number(e.target.value) || 0 }))}
                className="admin-input"
              />
            </FormField>
          </div>

          <ImageField
            label="Facility photograph"
            value={form.imageUrl}
            onChange={(url) => setForm((prev) => ({ ...prev, imageUrl: url }))}
            folder="facilities"
          />

          <div className="pt-2">
            <Toggle
              label="Published"
              checked={form.isPublished}
              onChange={(checked) => setForm((prev) => ({ ...prev, isPublished: checked }))}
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
        title="Delete facility"
        message={`Are you sure you want to permanently delete "${deleteDialog.item?.title}"?`}
      />
    </div>
  );
}
