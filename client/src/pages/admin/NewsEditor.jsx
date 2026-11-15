import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { toast } from 'sonner';
import { AdminPageHeader, FormField, Toggle } from '../../components/admin/AdminUI';
import { ImageField } from '../../components/admin/MediaPicker';
import { api, apiMessage } from '../../lib/api';
import { dateTimeInputValue } from '../../lib/utils';

const EMPTY_ARTICLE = {
  title: '',
  slug: '',
  categoryId: '',
  excerpt: '',
  content: '',
  coverImageUrl: '',
  coverImageAlt: '',
  author: '',
  isFeatured: false,
  isPublished: true,
  publishedAt: '',
  seoTitle: '',
  seoDescription: '',
};

export default function NewsEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState(EMPTY_ARTICLE);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get('/news/categories')
      .then(({ data }) => setCategories(data.data.categories || []))
      .catch(() => {});

    if (isEdit) {
      api
        .get(`/news/admin/${id}`)
        .then(({ data }) => {
          const art = data.data.article;
          setForm({
            title: art.title || '',
            slug: art.slug || '',
            categoryId: art.categoryId || '',
            excerpt: art.excerpt || '',
            content: art.content || '',
            coverImageUrl: art.coverImageUrl || '',
            coverImageAlt: art.coverImageAlt || '',
            author: art.author || '',
            isFeatured: art.isFeatured ?? false,
            isPublished: art.isPublished ?? true,
            publishedAt: art.publishedAt ? dateTimeInputValue(art.publishedAt) : '',
            seoTitle: art.seoTitle || '',
            seoDescription: art.seoDescription || '',
          });
        })
        .catch((err) => {
          toast.error(apiMessage(err, 'Failed to load article.'));
          navigate('/admin/news');
        })
        .finally(() => setLoading(false));
    }
  }, [id, isEdit, navigate]);

  const update = (key, val) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      toast.error('Title and content are required.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        categoryId: form.categoryId ? Number(form.categoryId) : null,
        publishedAt: form.publishedAt ? new Date(form.publishedAt).toISOString() : null,
      };

      if (isEdit) {
        await api.put(`/news/${id}`, payload);
        toast.success('Article updated.');
      } else {
        await api.post('/news', payload);
        toast.success('Article published.');
      }
      navigate('/admin/news');
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to save article.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center">
        <Loader2 className="mx-auto h-7 w-7 animate-spin text-forest-900/40" />
        <p className="mt-3 text-xs text-forest-900/50">Opening article editor…</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Helmet>
        <title>{isEdit ? 'Edit Article' : 'Write Article'} | Tropical High School Admin</title>
      </Helmet>

      <div className="mb-2">
        <Link
          to="/admin/news"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-700 hover:text-forest-950"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to news list
        </Link>
      </div>

      <AdminPageHeader
        eyebrow="News Editor"
        title={isEdit ? 'Edit news story' : 'Write a new story'}
        description="Craft an announcement, academic update, report or celebration of student life."
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          {/* Main Content Area */}
          <div className="space-y-5">
            <section className="admin-card space-y-4 p-5">
              <FormField label="Article headline / title" required>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => update('title', e.target.value)}
                  className="admin-input font-medium"
                  placeholder="e.g. Tropical High School celebrates exceptional UNEB UCE results"
                  required
                />
              </FormField>

              <FormField label="URL Slug" hint="Leave blank to automatically generate from headline">
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => update('slug', e.target.value)}
                  className="admin-input text-xs font-mono"
                  placeholder="ths-celebrates-uneb-results"
                />
              </FormField>

              <FormField label="Short excerpt / teaser" hint="Displayed on cards and in search results">
                <textarea
                  rows={2}
                  value={form.excerpt}
                  onChange={(e) => update('excerpt', e.target.value)}
                  className="admin-input"
                  placeholder="Brief 1-2 sentence overview..."
                />
              </FormField>

              <FormField label="Story content" required hint="Full article narrative">
                <textarea
                  rows={14}
                  value={form.content}
                  onChange={(e) => update('content', e.target.value)}
                  className="admin-input leading-relaxed"
                  placeholder="Write the full story here. Separate paragraphs with blank lines..."
                  required
                />
              </FormField>
            </section>

            <section className="admin-card space-y-4 p-5">
              <h2 className="text-sm font-semibold text-forest-950">Search Engine Optimization (SEO)</h2>
              <FormField label="SEO Title (optional)" hint="Overrides page title for search engines">
                <input
                  type="text"
                  value={form.seoTitle}
                  onChange={(e) => update('seoTitle', e.target.value)}
                  className="admin-input"
                />
              </FormField>
              <FormField label="SEO Description (optional)" hint="Overrides meta description">
                <textarea
                  rows={2}
                  value={form.seoDescription}
                  onChange={(e) => update('seoDescription', e.target.value)}
                  className="admin-input"
                />
              </FormField>
            </section>
          </div>

          {/* Sidebar Settings Area */}
          <div className="space-y-5">
            <section className="admin-card space-y-4 p-5">
              <h2 className="text-sm font-semibold text-forest-950">Publishing details</h2>

              <FormField label="Category">
                <select
                  value={form.categoryId}
                  onChange={(e) => update('categoryId', e.target.value)}
                  className="admin-input"
                >
                  <option value="">General announcement</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Author byline">
                <input
                  type="text"
                  value={form.author}
                  onChange={(e) => update('author', e.target.value)}
                  className="admin-input"
                  placeholder="e.g. School Administration or Kato Moses"
                />
              </FormField>

              <FormField label="Publication date & time" hint="Defaults to current date/time when published">
                <input
                  type="datetime-local"
                  value={form.publishedAt}
                  onChange={(e) => update('publishedAt', e.target.value)}
                  className="admin-input text-xs"
                />
              </FormField>

              <div className="space-y-3 pt-2">
                <Toggle
                  label="Published status"
                  description="When active, this story is visible to public visitors"
                  checked={form.isPublished}
                  onChange={(val) => update('isPublished', val)}
                />

                <Toggle
                  label="Featured story"
                  description="Pins this story to the top of news and homepage"
                  checked={form.isFeatured}
                  onChange={(val) => update('isFeatured', val)}
                />
              </div>
            </section>

            <section className="admin-card space-y-4 p-5">
              <h2 className="text-sm font-semibold text-forest-950">Cover image</h2>
              <ImageField
                label="Story banner image"
                value={form.coverImageUrl}
                onChange={(url) => update('coverImageUrl', url)}
                folder="news"
                hint="High-resolution landscape image (16:9 or 4:3)"
              />

              <FormField label="Image description (Alt text)">
                <input
                  type="text"
                  value={form.coverImageAlt}
                  onChange={(e) => update('coverImageAlt', e.target.value)}
                  className="admin-input text-xs"
                  placeholder="Descriptive text for accessibility"
                />
              </FormField>
            </section>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={saving}
                className="btn-primary btn-md w-full inline-flex items-center justify-center gap-2"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                {isEdit ? 'Save changes' : 'Publish story'}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
