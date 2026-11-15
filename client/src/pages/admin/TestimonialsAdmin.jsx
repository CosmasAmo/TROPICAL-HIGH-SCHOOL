import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Edit2, Loader2, Plus, Quote, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { AdminPageHeader, ConfirmDialog, FormField, Modal, Toggle } from '../../components/admin/AdminUI';
import { api, apiMessage } from '../../lib/api';

const EMPTY_TESTIMONIAL = {
  name: '',
  relationship: '',
  content: '',
  position: 0,
  isPublished: true,
};

export default function TestimonialsAdmin() {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);

  // Testimonial modal state
  const [modal, setModal] = useState({ open: false, isEdit: false, item: null });
  const [form, setForm] = useState(EMPTY_TESTIMONIAL);
  const [saving, setSaving] = useState(false);

  // Delete confirm state
  const [deleteDialog, setDeleteDialog] = useState({ open: false, item: null, busy: false });

  const loadTestimonials = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/testimonials/all');
      setTestimonials(data.data.testimonials || []);
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to load testimonials.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTestimonials();
  }, []);

  const openAdd = () => {
    setForm({ ...EMPTY_TESTIMONIAL, position: testimonials.length });
    setModal({ open: true, isEdit: false, item: null });
  };

  const openEdit = (item) => {
    setForm({
      name: item.name || '',
      relationship: item.relationship || '',
      content: item.content || '',
      position: item.position ?? 0,
      isPublished: item.isPublished ?? true,
    });
    setModal({ open: true, isEdit: true, item });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.content.trim()) {
      toast.error('Person name and quote content are required.');
      return;
    }

    setSaving(true);
    try {
      if (modal.isEdit && modal.item) {
        await api.put(`/testimonials/${modal.item.id}`, form);
        toast.success('Testimonial updated.');
      } else {
        await api.post('/testimonials', form);
        toast.success('Testimonial added.');
      }
      setModal({ open: false, isEdit: false, item: null });
      await loadTestimonials();
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to save testimonial.'));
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
      await api.delete(`/testimonials/${deleteDialog.item.id}`);
      toast.success('Testimonial removed.');
      setDeleteDialog({ open: false, item: null, busy: false });
      await loadTestimonials();
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to delete testimonial.'));
      setDeleteDialog((prev) => ({ ...prev, busy: false }));
    }
  };

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Testimonials Management | Tropical High School Admin</title>
      </Helmet>

      <AdminPageHeader
        eyebrow="Community"
        title="Testimonials & parent voices"
        description="Share genuine reflections and praise from parents, old students and community partners."
        actions={
          <button type="button" onClick={openAdd} className="btn-primary btn-sm inline-flex items-center gap-1.5">
            <Plus className="h-3.5 w-3.5" />
            Add testimonial
          </button>
        }
      />

      {loading ? (
        <div className="py-20 text-center">
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-forest-900/30" />
          <p className="mt-2 text-xs text-forest-900/40">Loading testimonials…</p>
        </div>
      ) : testimonials.length === 0 ? (
        <div className="admin-card py-16 text-center">
          <Quote className="mx-auto h-8 w-8 text-forest-900/30" />
          <p className="mt-3 text-sm text-forest-900/50">No testimonials published yet.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((test) => (
            <div key={test.id} className="admin-card flex flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="grid h-8 w-8 place-items-center rounded-xl bg-forest-50 text-forest-700">
                    <Quote className="h-4 w-4" />
                  </span>
                  {!test.isPublished && (
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[0.62rem] text-slate-500">Draft</span>
                  )}
                </div>

                <p className="mt-3 line-clamp-4 font-serif text-sm italic leading-relaxed text-forest-900/80">
                  “{test.content}”
                </p>

                <div className="mt-4 pt-3 border-t border-forest-900/5">
                  <p className="text-xs font-semibold text-forest-950">{test.name}</p>
                  {test.relationship && (
                    <p className="text-[0.68rem] text-forest-900/50">{test.relationship}</p>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-end gap-1 border-t border-forest-900/5 pt-3">
                <button
                  type="button"
                  onClick={() => openEdit(test)}
                  className="grid h-8 w-8 place-items-center rounded-lg text-forest-900/50 hover:bg-forest-100 hover:text-forest-950"
                  aria-label="Edit testimonial"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => confirmDelete(test)}
                  className="grid h-8 w-8 place-items-center rounded-lg text-red-500/70 hover:bg-red-50 hover:text-red-600"
                  aria-label="Delete testimonial"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Testimonial Modal */}
      <Modal
        open={modal.open}
        onClose={() => setModal({ open: false, isEdit: false, item: null })}
        title={modal.isEdit ? 'Edit testimonial' : 'Add testimonial'}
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
              Save testimonial
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <FormField label="Person’s name" required>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              className="admin-input"
              placeholder="e.g. Hajji Musa Isabirye"
              required
            />
          </FormField>

          <FormField label="Relationship to school" hint="e.g. Parent of S4 Candidate, Alumni, Community Elder">
            <input
              type="text"
              value={form.relationship}
              onChange={(e) => setForm((prev) => ({ ...prev, relationship: e.target.value }))}
              className="admin-input"
              placeholder="Parent of Senior 3 Boarder"
            />
          </FormField>

          <FormField label="Quote / Testimonial content" required>
            <textarea
              rows={4}
              value={form.content}
              onChange={(e) => setForm((prev) => ({ ...prev, content: e.target.value }))}
              className="admin-input leading-relaxed"
              placeholder="Their words about Tropical High School..."
              required
            />
          </FormField>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Position">
              <input
                type="number"
                value={form.position}
                onChange={(e) => setForm((prev) => ({ ...prev, position: Number(e.target.value) || 0 }))}
                className="admin-input"
              />
            </FormField>

            <div className="pt-6">
              <Toggle
                label="Published"
                checked={form.isPublished}
                onChange={(checked) => setForm((prev) => ({ ...prev, isPublished: checked }))}
              />
            </div>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, item: null, busy: false })}
        onConfirm={handleDelete}
        busy={deleteDialog.busy}
        title="Delete testimonial"
        message={`Are you sure you want to delete the testimonial from "${deleteDialog.item?.name}"?`}
      />
    </div>
  );
}
