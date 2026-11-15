import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Edit2, FolderPlus, Loader2, Newspaper, Plus, Search, Star, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { AdminPageHeader, ConfirmDialog, FormField, Modal, TableEmpty } from '../../components/admin/AdminUI';
import SmartImage from '../../components/common/SmartImage';
import Pagination from '../../components/common/Pagination';
import { api, apiMessage } from '../../lib/api';
import { formatDate } from '../../lib/utils';

export default function NewsAdmin() {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [page, setPage] = useState(1);

  // Categories modal state
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [savingCat, setSavingCat] = useState(false);

  // Delete article confirm state
  const [deleteDialog, setDeleteDialog] = useState({ open: false, item: null, busy: false });

  const loadArticles = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/news/admin', {
        params: {
          page,
          limit: 15,
          q: search || undefined,
          category: selectedCategory || undefined,
        },
      });
      setArticles(data.data.articles || []);
      setPagination(data.data.pagination);
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to load news articles.'));
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const { data } = await api.get('/news/categories');
      setCategories(data.data.categories || []);
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    loadArticles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, selectedCategory]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    loadArticles();
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    setSavingCat(true);
    try {
      await api.post('/news/categories', { name: newCatName.trim() });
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
      await api.delete(`/news/categories/${id}`);
      toast.success('Category removed.');
      await loadCategories();
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to delete category.'));
    }
  };

  const confirmDeleteArticle = (art) => {
    setDeleteDialog({ open: true, item: art, busy: false });
  };

  const handleDeleteArticle = async () => {
    if (!deleteDialog.item) return;
    setDeleteDialog((prev) => ({ ...prev, busy: true }));
    try {
      await api.delete(`/news/${deleteDialog.item.id}`);
      toast.success('Article deleted.');
      setDeleteDialog({ open: false, item: null, busy: false });
      await loadArticles();
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to delete article.'));
      setDeleteDialog((prev) => ({ ...prev, busy: false }));
    }
  };

  return (
    <div className="space-y-6">
      <Helmet>
        <title>News Management | Tropical High School Admin</title>
      </Helmet>

      <AdminPageHeader
        eyebrow="Publishing"
        title="News & stories"
        description="Publish announcements, term updates, academic reports and student achievements."
        actions={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCatModalOpen(true)}
              className="btn-outline btn-sm inline-flex items-center gap-1.5"
            >
              <FolderPlus className="h-3.5 w-3.5" />
              Manage categories
            </button>
            <Link to="/admin/news/new" className="btn-primary btn-sm inline-flex items-center gap-1.5">
              <Plus className="h-3.5 w-3.5" />
              Write article
            </Link>
          </div>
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
            placeholder="Search news by title or content..."
            className="admin-input pl-9"
          />
        </form>

        <div className="flex items-center gap-2">
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setPage(1);
            }}
            className="admin-input sm:w-48"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Articles Table */}
      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-forest-900/10 bg-forest-50/50 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-forest-900/50">
              <tr>
                <th className="px-5 py-3.5">Article</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Author</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Published</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest-900/5">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-forest-900/40">
                    <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                    <span className="mt-2 block text-xs">Loading articles…</span>
                  </td>
                </tr>
              ) : articles.length === 0 ? (
                <TableEmpty colSpan={6}>No articles found. Try adjusting your search or write a new one.</TableEmpty>
              ) : (
                articles.map((art) => (
                  <tr key={art.id} className="transition hover:bg-forest-50/30">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {art.coverImageUrl ? (
                          <SmartImage
                            src={art.coverImageUrl}
                            alt=""
                            className="h-10 w-14 shrink-0 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="grid h-10 w-14 shrink-0 place-items-center rounded-lg bg-forest-100 text-forest-700">
                            <Newspaper className="h-5 w-5" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <Link
                            to={`/admin/news/${art.id}/edit`}
                            className="font-semibold text-forest-950 hover:text-forest-700 hover:underline"
                          >
                            {art.title}
                          </Link>
                          {art.isFeatured ? (
                            <span className="ml-2 inline-flex items-center gap-0.5 rounded bg-amber-50 px-1.5 py-0.5 text-[0.62rem] font-medium text-amber-800">
                              <Star className="h-2.5 w-2.5 fill-amber-500 text-amber-500" />
                              Featured
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-xs text-forest-900/70">
                      {art.category?.name || '—'}
                    </td>
                    <td className="px-4 py-4 text-xs text-forest-900/70">
                      {art.author || 'Admin'}
                    </td>
                    <td className="px-4 py-4">
                      {art.isPublished ? (
                        <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[0.65rem] font-semibold text-emerald-800">
                          Published
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[0.65rem] font-semibold text-slate-600">
                          Draft
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-xs text-forest-900/60">
                      {formatDate(art.publishedAt || art.createdAt)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          to={`/admin/news/${art.id}/edit`}
                          className="grid h-8 w-8 place-items-center rounded-lg text-forest-900/50 hover:bg-forest-100 hover:text-forest-950"
                          aria-label="Edit article"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => confirmDeleteArticle(art)}
                          className="grid h-8 w-8 place-items-center rounded-lg text-red-500/70 hover:bg-red-50 hover:text-red-600"
                          aria-label="Delete article"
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
            <Pagination
              currentPage={page}
              totalPages={pagination.pages}
              onPageChange={(p) => setPage(p)}
            />
          </div>
        )}
      </div>

      {/* Categories Modal */}
      <Modal
        open={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        title="News categories"
        description="Organise articles into topics for easier browsing."
        footer={
          <button type="button" onClick={() => setCatModalOpen(false)} className="btn-outline btn-sm">
            Close
          </button>
        }
      >
        <div className="space-y-5">
          <form onSubmit={handleAddCategory} className="flex gap-2">
            <input
              type="text"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="New category name (e.g. Sports, Academics)..."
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
                      {c.articleCount} article{c.articleCount === 1 ? '' : 's'}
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

      {/* Delete Article Confirm */}
      <ConfirmDialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, item: null, busy: false })}
        onConfirm={handleDeleteArticle}
        busy={deleteDialog.busy}
        title="Delete news article"
        message={`Are you sure you want to permanently delete "${deleteDialog.item?.title}"?`}
      />
    </div>
  );
}
