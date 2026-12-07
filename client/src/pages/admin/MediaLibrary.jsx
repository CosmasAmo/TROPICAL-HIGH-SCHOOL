import { useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Check, Copy, FolderOpen, Loader2, Trash2, UploadCloud } from 'lucide-react';
import { toast } from 'sonner';
import { AdminPageHeader, ConfirmDialog } from '../../components/admin/AdminUI';
import SmartImage from '../../components/common/SmartImage';
import { api, apiMessage } from '../../lib/api';
import { formatDate } from '../../lib/utils';

const FOLDERS = ['school', 'news', 'gallery', 'facilities', 'programmes', 'brand'];

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export default function MediaLibrary() {
  const [activeFolder, setActiveFolder] = useState('school');
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState('');
  const fileInputRef = useRef(null);

  // Delete confirm
  const [deleteDialog, setDeleteDialog] = useState({ open: false, item: null, busy: false });

  const loadMedia = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/media', {
        params: { folder: activeFolder || undefined },
      });
      setFiles(data.data.files || []);
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to load media assets.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMedia();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeFolder]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('folder', activeFolder);

      await api.post('/admin/upload', formData);
      toast.success('Image uploaded successfully.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      await loadMedia();
    } catch (err) {
      toast.error(apiMessage(err, 'Upload failed. Check file type and size.'));
    } finally {
      setUploading(false);
    }
  };

  const copyUrl = (url) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    toast.success('Image URL copied to clipboard.');
    setTimeout(() => setCopiedUrl(''), 2500);
  };

  const confirmDelete = (file) => {
    setDeleteDialog({ open: true, item: file, busy: false });
  };

  const handleDelete = async () => {
    if (!deleteDialog.item) return;
    setDeleteDialog((prev) => ({ ...prev, busy: true }));
    try {
      await api.delete('/admin/upload', {
        params: { url: deleteDialog.item.url },
        data: { url: deleteDialog.item.url },
      });
      toast.success('File deleted.');
      setDeleteDialog({ open: false, item: null, busy: false });
      await loadMedia();
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to delete file.'));
      setDeleteDialog((prev) => ({ ...prev, busy: false }));
    }
  };

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Media Library | Tropical High School Admin</title>
      </Helmet>

      <AdminPageHeader
        eyebrow="Storage"
        title="Media library"
        description="Upload, browse and manage stored images across all sections of the website."
        actions={
          <div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleUpload}
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="btn-primary btn-sm inline-flex items-center gap-1.5"
            >
              {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UploadCloud className="h-3.5 w-3.5" />}
              Upload to {activeFolder}
            </button>
          </div>
        }
      />

      {/* Folder Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-forest-900/10 pb-3">
        {FOLDERS.map((folder) => (
          <button
            key={folder}
            type="button"
            onClick={() => setActiveFolder(folder)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold capitalize tracking-wide transition ${
              activeFolder === folder
                ? 'bg-forest-900 text-cream shadow-sm'
                : 'bg-forest-50 text-forest-900/70 hover:bg-forest-100 hover:text-forest-950'
            }`}
          >
            {folder}
          </button>
        ))}
      </div>

      {/* Media Grid */}
      {loading ? (
        <div className="py-20 text-center">
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-forest-900/30" />
          <p className="mt-2 text-xs text-forest-900/40">Loading media files…</p>
        </div>
      ) : files.length === 0 ? (
        <div className="admin-card py-16 text-center">
          <FolderOpen className="mx-auto h-8 w-8 text-forest-900/30" />
          <p className="mt-3 text-sm text-forest-900/50">No files found in folder “{activeFolder}”.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {files.map((f) => (
            <div
              key={f.url}
              className="group relative overflow-hidden rounded-3xl border border-forest-900/10 bg-white shadow-soft transition hover:shadow-card"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-forest-950/5">
                <SmartImage src={f.url} alt={f.name} className="h-full w-full object-cover" />
              </div>

              <div className="p-3">
                <p className="truncate text-xs font-semibold text-forest-950" title={f.name}>
                  {f.name}
                </p>
                <div className="mt-1 flex items-center justify-between text-[0.62rem] text-forest-900/50">
                  <span>{formatBytes(f.size)}</span>
                  <span>{formatDate(f.modifiedAt)}</span>
                </div>
              </div>

              {/* Action Buttons on Hover */}
              <div className="absolute right-2 top-2 flex gap-1 rounded-xl bg-forest-950/70 p-1 opacity-0 backdrop-blur transition group-hover:opacity-100">
                <button
                  type="button"
                  onClick={() => copyUrl(f.url)}
                  className="grid h-7 w-7 place-items-center rounded-lg text-cream hover:bg-white/20"
                  aria-label="Copy URL"
                  title="Copy URL"
                >
                  {copiedUrl === f.url ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                </button>
                <button
                  type="button"
                  onClick={() => confirmDelete(f)}
                  className="grid h-7 w-7 place-items-center rounded-lg text-red-300 hover:bg-red-500/30"
                  aria-label="Delete image"
                  title="Delete image"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, item: null, busy: false })}
        onConfirm={handleDelete}
        busy={deleteDialog.busy}
        title="Delete image"
        message={`Are you sure you want to permanently delete "${deleteDialog.item?.name}" from storage?`}
      />
    </div>
  );
}
