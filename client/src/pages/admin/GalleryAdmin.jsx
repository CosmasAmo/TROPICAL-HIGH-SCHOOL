import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Edit2, FolderPlus, Images, Loader2, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { AdminPageHeader, ConfirmDialog, FormField, Modal, Toggle, TableEmpty } from '../../components/admin/AdminUI';
import { ImageField } from '../../components/admin/MediaPicker';
import SmartImage from '../../components/common/SmartImage';
import Pagination from '../../components/common/Pagination';
import { api, apiMessage } from '../../lib/api';

const EMPTY_IMAGE = {
  title: '',
  altText: '',
  caption: '',
  categoryId: '',
  url: '',
  position: 0,
  isPublished: true,
};

export default function GalleryAdmin() {
  const [images, setImages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [page, setPage] = useState(1);

  // Image modal state
  const [imgModal, setImgModal] = useState({ open: false, isEdit: false, item: null });
  const [imgForm, setImgForm] = useState(EMPTY_IMAGE);
  const [savingImg, setSavingImg] = useState(false);

  // Categories modal state
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [savingCat, setSavingCat] = useState(false);

  // Delete confirm state
  const [deleteDialog, setDeleteDialog] = useState({ open: false, type: '', item: null, busy: false });

  const loadCategories = async () => {
    try {
      const { data } = await api.get('/gallery/categories/all');
      setCategories(data.data.categories || []);
    } catch {
      // Ignore
    }
  };

  const loadImages = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/gallery/admin', {
        params: { page, limit: 18, category: selectedCategory || undefined },
      });
      setImages(data.data.images || []);
      setPagination(data.data.pagination);
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to load gallery images.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    loadImages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, selectedCategory]);

  const openAddImage = () => {
    const matchedCat = categories.find((c) => c.slug === selectedCategory);
    setImgForm({
      ...EMPTY_IMAGE,
      categoryId: matchedCat?.id || categories[0]?.id || '',
      position: images.length,
    });
    setImgModal({ open: true, isEdit: false, item: null });
  };

  const openEditImage = (img) => {
    setImgForm({
      title: img.title || '',
      altText: img.altText || '',
      caption: img.caption || '',
      categoryId: img.categoryId || '',
      url: img.url || '',
      position: img.position ?? 0,
      isPublished: img.isPublished ?? true,
    });
    setImgModal({ open: true, isEdit: true, item: img });
  };

  const handleSaveImage = async (e) => {
    e.preventDefault();
    if (!imgForm.url) {
      toast.error('Please choose an image to display.');
      return;
    }
    if (!imgForm.title.trim()) {
      toast.error('Image title is required.');
      return;
    }

    setSavingImg(true);
    try {
      const payload = {
        ...imgForm,
        categoryId: imgForm.categoryId ? Number(imgForm.categoryId) : null,
      };

      if (imgModal.isEdit && imgModal.item) {
        await api.put(`/gallery/images/${imgModal.item.id}`, payload);
        toast.success('Image details updated.');
      } else {
        await api.post('/gallery/images', payload);
        toast.success('Image added to gallery.');
      }
      setImgModal({ open: false, isEdit: false, item: null });
      await Promise.all([loadImages(), loadCategories()]);
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to save gallery image.'));
    } finally {
      setSavingImg(false);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    setSavingCat(true);
    try {
      await api.post('/gallery/categories', { name: newCatName.trim() });
      toast.success('Category created.');
      setNewCatName('');
      await loadCategories();
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to create category.'));
    } finally {
      setSavingCat(false);
    }
  };

  const handleDeleteCategory = async (id) => {
    try {
      await api.delete(`/gallery/categories/${id}`);
      toast.success('Category removed.');
      await loadCategories();
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to delete category.'));
    }
  };

  const confirmDelete = (type, item) => {
    setDeleteDialog({ open: true, type, item, busy: false });
  };

  const handleDelete = async () => {
    const { type, item } = deleteDialog;
    if (!item) return;
    setDeleteDialog((prev) => ({ ...prev, busy: true }));
    try {
      if (type === 'image') {
        await api.delete(`/gallery/images/${item.id}`);
        toast.success('Image removed from gallery.');
      }
      setDeleteDialog({ open: false, type: '', item: null, busy: false });
      await Promise.all([loadImages(), loadCategories()]);
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to delete item.'));
      setDeleteDialog((prev) => ({ ...prev, busy: false }));
    }
  };

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Gallery Management | Tropical High School Admin</title>
      </Helmet>

      <AdminPageHeader
        eyebrow="Media"
        title="Photo gallery"
        description="Showcase campus life, co-curricular tournaments, science exhibitions and student moments."
        actions={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCatModalOpen(true)}
              className="btn-outline btn-sm inline-flex items-center gap-1.5"
            >
              <FolderPlus className="h-3.5 w-3.5" />
              Categories
            </button>
            <button
              type="button"
              onClick={openAddImage}
              className="btn-primary btn-sm inline-flex items-center gap-1.5"
            >
              <Plus className="h-3.5 w-3.5" />
              Add photo
            </button>
          </div>
        }
      />

      {/* Filter Bar */}
      <div className="flex items-center justify-between rounded-2xl border border-forest-900/10 bg-white p-4 shadow-soft">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-forest-900/50">Category filter:</span>
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setPage(1);
            }}
            className="admin-input sm:w-56"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Gallery Grid */}
      {loading ? (
        <div className="py-20 text-center">
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-forest-900/30" />
          <p className="mt-2 text-xs text-forest-900/40">Loading gallery photos…</p>
        </div>
      ) : images.length === 0 ? (
        <div className="admin-card py-16 text-center">
          <Images className="mx-auto h-8 w-8 text-forest-900/30" />
          <p className="mt-3 text-sm text-forest-900/50">No photos in this category yet.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {images.map((img) => (
            <div key={img.id} className="group relative overflow-hidden rounded-3xl border border-forest-900/10 bg-white shadow-soft transition hover:shadow-card">
              <SmartImage src={img.url} alt={img.altText || img.title} className="aspect-square w-full object-cover" />
              
              <div className="p-3">
                <p className="line-clamp-1 text-xs font-semibold text-forest-950">{img.title}</p>
                <div className="mt-1 flex items-center justify-between text-[0.62rem] text-forest-900/50">
                  <span>{img.category?.name || 'General'}</span>
                  {!img.isPublished && <span className="rounded bg-slate-100 px-1 py-0.2 text-slate-500">Draft</span>}
                </div>
              </div>

              {/* Hover Actions */}
              <div className="absolute right-2 top-2 flex gap-1 rounded-xl bg-forest-950/70 p-1 opacity-0 backdrop-blur transition group-hover:opacity-100">
                <button
                  type="button"
                  onClick={() => openEditImage(img)}
                  className="grid h-7 w-7 place-items-center rounded-lg text-cream hover:bg-white/20"
                  aria-label="Edit image"
                >
                  <Edit2 className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => confirmDelete('image', img)}
                  className="grid h-7 w-7 place-items-center rounded-lg text-red-300 hover:bg-red-500/30"
                  aria-label="Delete image"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="border-t border-forest-900/10 pt-4">
          <Pagination page={page} totalPages={pagination.totalPages} onChange={(p) => setPage(p)} />
        </div>
      )}

      {/* Add / Edit Image Modal */}
      <Modal
        open={imgModal.open}
        onClose={() => setImgModal({ open: false, isEdit: false, item: null })}
        title={imgModal.isEdit ? 'Edit gallery photo' : 'Add photo to gallery'}
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setImgModal({ open: false, isEdit: false, item: null })}
              className="btn-outline btn-sm"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveImage}
              disabled={savingImg}
              className="btn-primary btn-sm inline-flex items-center gap-1.5"
            >
              {savingImg && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save photo
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <ImageField
            label="Photo"
            value={imgForm.url}
            onChange={(url) => setImgForm((prev) => ({ ...prev, url }))}
            folder="gallery"
          />

          <FormField label="Title / Heading" required>
            <input
              type="text"
              value={imgForm.title}
              onChange={(e) => setImgForm((prev) => ({ ...prev, title: e.target.value }))}
              className="admin-input"
              placeholder="e.g. Science Laboratory Session"
              required
            />
          </FormField>

          <FormField label="Category">
            <select
              value={imgForm.categoryId}
              onChange={(e) => setImgForm((prev) => ({ ...prev, categoryId: e.target.value }))}
              className="admin-input"
            >
              <option value="">Uncategorised</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Caption / Narrative">
            <textarea
              rows={2}
              value={imgForm.caption}
              onChange={(e) => setImgForm((prev) => ({ ...prev, caption: e.target.value }))}
              className="admin-input"
              placeholder="Brief description of the moment..."
            />
          </FormField>

          <FormField label="Accessibility description (Alt text)">
            <input
              type="text"
              value={imgForm.altText}
              onChange={(e) => setImgForm((prev) => ({ ...prev, altText: e.target.value }))}
              className="admin-input"
              placeholder="Descriptive text for screen readers"
            />
          </FormField>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Display position">
              <input
                type="number"
                value={imgForm.position}
                onChange={(e) => setImgForm((prev) => ({ ...prev, position: Number(e.target.value) || 0 }))}
                className="admin-input"
              />
            </FormField>

            <div className="pt-6">
              <Toggle
                label="Published"
                checked={imgForm.isPublished}
                onChange={(checked) => setImgForm((prev) => ({ ...prev, isPublished: checked }))}
              />
            </div>
          </div>
        </div>
      </Modal>

      {/* Category Management Modal */}
      <Modal
        open={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        title="Gallery categories"
        footer={
          <button type="button" onClick={() => setCatModalOpen(false)} className="btn-outline btn-sm">
            Close
          </button>
        }
      >
        <div className="space-y-4">
          <form onSubmit={handleAddCategory} className="flex gap-2">
            <input
              type="text"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="New category name (e.g. Sports, Labs)..."
              className="admin-input flex-1"
            />
            <button
              type="submit"
              disabled={savingCat || !newCatName.trim()}
              className="btn-primary btn-sm inline-flex items-center gap-1"
            >
              {savingCat ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
              Add
            </button>
          </form>

          <div className="divide-y divide-forest-900/10 rounded-xl border border-forest-900/10">
            {categories.length === 0 ? (
              <p className="p-4 text-center text-xs text-forest-900/40">No categories created yet.</p>
            ) : (
              categories.map((c) => (
                <div key={c.id} className="flex items-center justify-between p-3">
                  <div>
                    <p className="text-xs font-semibold text-forest-950">{c.name}</p>
                    <p className="text-[0.62rem] text-forest-900/50">
                      {c.imageCount} photo{c.imageCount === 1 ? '' : 's'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(c.id)}
                    className="grid h-7 w-7 place-items-center rounded text-red-500/70 hover:bg-red-50 hover:text-red-600"
                    aria-label="Delete category"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, type: '', item: null, busy: false })}
        onConfirm={handleDelete}
        busy={deleteDialog.busy}
        title="Remove photo"
        message={`Are you sure you want to remove "${deleteDialog.item?.title}" from the gallery?`}
      />
    </div>
  );
}
