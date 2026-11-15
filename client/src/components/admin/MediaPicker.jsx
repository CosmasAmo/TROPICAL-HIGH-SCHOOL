import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, ImagePlus, Loader2, Search, UploadCloud } from 'lucide-react';
import { toast } from 'sonner';
import { api, apiMessage } from '../../lib/api';
import { UPLOAD_FOLDERS } from '../../lib/constants';
import { cn, formatDate } from '../../lib/utils';
import { Modal } from './AdminUI';

const EMPTY_FORM = { folder: 'school', file: null };

export function MediaPicker({ open, onClose, onSelect, defaultFolder = '' }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [folder, setFolder] = useState(defaultFolder);
  const [uploadForm, setUploadForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/media', { params: folder ? { folder } : {} });
      setFiles(data.data.files || []);
    } catch (error) {
      toast.error(apiMessage(error, 'The media library could not be loaded.'));
    } finally {
      setLoading(false);
    }
  }, [folder]);

  useEffect(() => {
    if (open) load();
  }, [open, load]);

  const upload = async (event) => {
    event.preventDefault();
    if (!uploadForm.file) {
      toast.error('Choose an image to upload.');
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', uploadForm.file);
      formData.append('folder', uploadForm.folder);
      const { data } = await api.post('/admin/upload', formData);
      toast.success('Image uploaded.');
      setUploadForm((current) => ({ ...current, file: null }));
      if (fileRef.current) fileRef.current.value = '';
      setFolder('');
      await load();
      onSelect?.(data.data.image.url);
      onClose?.();
    } catch (error) {
      toast.error(apiMessage(error, 'The image could not be uploaded.'));
    } finally {
      setUploading(false);
    }
  };

  const visible = files.filter((file) => {
    if (!query.trim()) return true;
    const term = query.toLowerCase();
    return file.name.toLowerCase().includes(term) || file.folder.toLowerCase().includes(term);
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Choose an image"
      description="Select a photograph already on the website, or upload a new one."
      size="lg"
      footer={
        <form onSubmit={upload} className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={(event) => setUploadForm((current) => ({ ...current, file: event.target.files?.[0] || null }))}
            className="block w-full text-xs text-forest-900/60 file:mr-3 file:rounded-full file:border-0 file:bg-forest-800 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-cream hover:file:bg-forest-900"
            aria-label="New image file"
          />
          <select
            value={uploadForm.folder}
            onChange={(event) => setUploadForm((current) => ({ ...current, folder: event.target.value }))}
            className="admin-input sm:w-40"
            aria-label="Upload folder"
          >
            {UPLOAD_FOLDERS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          <button type="submit" className="btn-primary btn-sm shrink-0" disabled={uploading}>
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <UploadCloud className="h-4 w-4" aria-hidden="true" />}
            Upload
          </button>
        </form>
      }
    >
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-forest-900/35" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search the media library"
            className="admin-input pl-9"
            aria-label="Search media library"
          />
        </div>
        <select
          value={folder}
          onChange={(event) => setFolder(event.target.value)}
          className="admin-input sm:w-44"
          aria-label="Filter by folder"
        >
          <option value="">All folders</option>
          {UPLOAD_FOLDERS.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="grid place-items-center py-20 text-forest-900/40">
          <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
          <span className="mt-3 text-xs">Loading media…</span>
        </div>
      ) : visible.length === 0 ? (
        <div className="grid place-items-center rounded-2xl border border-dashed border-forest-900/15 py-16 text-center">
          <ImagePlus className="h-7 w-7 text-forest-900/25" aria-hidden="true" />
          <p className="mt-3 text-sm text-forest-900/50">No images found. Upload one using the form below.</p>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {visible.map((file) => (
            <li key={`${file.folder}/${file.name}`}>
              <button
                type="button"
                onClick={() => {
                  onSelect?.(file.url);
                  onClose?.();
                }}
                className="group w-full overflow-hidden rounded-xl border border-forest-900/10 bg-white text-left transition hover:border-forest-600 hover:shadow-sm"
              >
                <span className="relative block aspect-[4/3] overflow-hidden bg-forest-50">
                  <img
                    src={file.url}
                    alt=""
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                  <span className="absolute inset-0 hidden place-items-center bg-forest-950/35 text-cream group-hover:grid">
                    <Check className="h-5 w-5" aria-hidden="true" />
                  </span>
                </span>
                <span className="block px-2.5 py-2">
                  <span className="block truncate text-[0.7rem] font-medium text-forest-950">{file.name}</span>
                  <span className="mt-0.5 block text-[0.62rem] uppercase tracking-[0.1em] text-forest-900/40">
                    {file.folder} · {formatDate(file.modifiedAt)}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}

export function ImageField({ label, value, onChange, folder = 'school', hint }) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      {label ? <span className="admin-label">{label}</span> : null}
      <div className="flex flex-col gap-3 rounded-xl border border-forest-900/10 bg-white p-3 sm:flex-row sm:items-start">
        <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-lg bg-forest-50 sm:w-36">
          {value ? (
            <img src={value} alt="Selected" className="h-full w-full object-cover" />
          ) : (
            <span className="grid h-full place-items-center text-forest-900/25">
              <ImagePlus className="h-6 w-6" aria-hidden="true" />
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <input
            type="text"
            value={value || ''}
            onChange={(event) => onChange(event.target.value)}
            placeholder="/uploads/school/photo.webp"
            className="admin-input"
            aria-label={`${label || 'Image'} URL`}
          />
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" onClick={() => setOpen(true)} className="btn-outline btn-sm">
              <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
              Choose image
            </button>
            {value ? (
              <button type="button" onClick={() => onChange('')} className="btn-sm btn text-forest-900/55 hover:bg-forest-50">
                Remove
              </button>
            ) : null}
          </div>
          {hint ? <p className="mt-1.5 text-[0.68rem] leading-5 text-forest-900/45">{hint}</p> : null}
        </div>
      </div>
      <MediaPicker
        open={open}
        onClose={() => setOpen(false)}
        onSelect={(url) => onChange(url)}
        defaultFolder={folder}
      />
    </div>
  );
}

export function classForFileSize(size) {
  if (!size) return '';
  if (size < 1024 * 1024) return `${Math.round(size / 1024)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export { cn };
