import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { toast } from 'sonner';
import { AdminPageHeader, FormField, Toggle } from '../../components/admin/AdminUI';
import { ImageField } from '../../components/admin/MediaPicker';
import { api, apiMessage } from '../../lib/api';
import { dateTimeInputValue } from '../../lib/utils';

const EMPTY_EVENT = {
  title: '',
  slug: '',
  summary: '',
  description: '',
  startsAt: '',
  endsAt: '',
  location: 'Tropical High School Campus, Idudi',
  coverImageUrl: '',
  isFeatured: false,
  isPublished: true,
};

export default function EventEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState(EMPTY_EVENT);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isEdit) {
      api
        .get(`/events/admin/${id}`)
        .then(({ data }) => {
          const ev = data.data.event;
          setForm({
            title: ev.title || '',
            slug: ev.slug || '',
            summary: ev.summary || '',
            description: ev.description || '',
            startsAt: ev.startsAt ? dateTimeInputValue(ev.startsAt) : '',
            endsAt: ev.endsAt ? dateTimeInputValue(ev.endsAt) : '',
            location: ev.location || 'Tropical High School Campus, Idudi',
            coverImageUrl: ev.coverImageUrl || '',
            isFeatured: ev.isFeatured ?? false,
            isPublished: ev.isPublished ?? true,
          });
        })
        .catch((err) => {
          toast.error(apiMessage(err, 'Failed to load event details.'));
          navigate('/admin/events');
        })
        .finally(() => setLoading(false));
    }
  }, [id, isEdit, navigate]);

  const update = (key, val) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error('Event title is required.');
      return;
    }
    if (!form.startsAt) {
      toast.error('Start date and time are required.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        startsAt: new Date(form.startsAt).toISOString(),
        endsAt: form.endsAt ? new Date(form.endsAt).toISOString() : null,
      };

      if (isEdit) {
        await api.put(`/events/${id}`, payload);
        toast.success('Event updated.');
      } else {
        await api.post('/events', payload);
        toast.success('Event scheduled.');
      }
      navigate('/admin/events');
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to save event.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center">
        <Loader2 className="mx-auto h-7 w-7 animate-spin text-forest-900/40" />
        <p className="mt-3 text-xs text-forest-900/50">Opening event details…</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Helmet>
        <title>{isEdit ? 'Edit Event' : 'Add Event'} | Tropical High School Admin</title>
      </Helmet>

      <div className="mb-2">
        <Link
          to="/admin/events"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-700 hover:text-forest-950"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to events list
        </Link>
      </div>

      <AdminPageHeader
        eyebrow="Calendar"
        title={isEdit ? 'Edit school event' : 'Schedule a new event'}
        description="Term events, academic calendar deadlines, games fixtures and community celebrations."
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          {/* Main Info */}
          <div className="space-y-5">
            <section className="admin-card space-y-4 p-5">
              <FormField label="Event title" required>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => update('title', e.target.value)}
                  className="admin-input font-medium"
                  placeholder="e.g. End of Term II Visitation Day"
                  required
                />
              </FormField>

              <FormField label="URL Slug" hint="Leave blank to automatically generate from title">
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => update('slug', e.target.value)}
                  className="admin-input text-xs font-mono"
                  placeholder="term-two-visitation-day"
                />
              </FormField>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Event starts at" required>
                  <input
                    type="datetime-local"
                    value={form.startsAt}
                    onChange={(e) => update('startsAt', e.target.value)}
                    className="admin-input"
                    required
                  />
                </FormField>

                <FormField label="Event ends at (optional)">
                  <input
                    type="datetime-local"
                    value={form.endsAt}
                    onChange={(e) => update('endsAt', e.target.value)}
                    className="admin-input"
                  />
                </FormField>
              </div>

              <FormField label="Location / venue" hint="Specific building, pitch or campus area">
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => update('location', e.target.value)}
                  className="admin-input"
                  placeholder="e.g. School Main Hall or Sports Grounds"
                />
              </FormField>

              <FormField label="Brief summary" hint="1-2 sentences for card listings">
                <textarea
                  rows={2}
                  value={form.summary}
                  onChange={(e) => update('summary', e.target.value)}
                  className="admin-input"
                  placeholder="Brief summary of the occasion..."
                />
              </FormField>

              <FormField label="Full description">
                <textarea
                  rows={8}
                  value={form.description}
                  onChange={(e) => update('description', e.target.value)}
                  className="admin-input leading-relaxed"
                  placeholder="Detailed schedule, guidelines for parents or visitors..."
                />
              </FormField>
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            <section className="admin-card space-y-4 p-5">
              <h2 className="text-sm font-semibold text-forest-950">Publishing options</h2>

              <div className="space-y-3">
                <Toggle
                  label="Published status"
                  description="Visible on the public school calendar"
                  checked={form.isPublished}
                  onChange={(val) => update('isPublished', val)}
                />

                <Toggle
                  label="Featured event"
                  description="Highlighted on the website homepage"
                  checked={form.isFeatured}
                  onChange={(val) => update('isFeatured', val)}
                />
              </div>
            </section>

            <section className="admin-card space-y-4 p-5">
              <h2 className="text-sm font-semibold text-forest-950">Cover photo</h2>
              <ImageField
                label="Promotional banner / image"
                value={form.coverImageUrl}
                onChange={(url) => update('coverImageUrl', url)}
                folder="school"
              />
            </section>

            <button
              type="submit"
              disabled={saving}
              className="btn-primary btn-md w-full inline-flex items-center justify-center gap-2"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {isEdit ? 'Save event changes' : 'Schedule event'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
