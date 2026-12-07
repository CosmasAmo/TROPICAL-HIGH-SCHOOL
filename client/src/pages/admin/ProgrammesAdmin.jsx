import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { BookOpen, Edit2, GraduationCap, Loader2, Plus, Trash2, Layers } from 'lucide-react';
import { toast } from 'sonner';
import { AdminPageHeader, ConfirmDialog, FormField, Modal, Toggle, TableEmpty } from '../../components/admin/AdminUI';
import { ListEditor } from '../../components/admin/ListEditor';
import { ImageField } from '../../components/admin/MediaPicker';
import { api, apiMessage } from '../../lib/api';
import { cn } from '../../lib/utils';
import { useSettings } from '../../contexts/SettingsContext';
import { DEPARTMENT_IMAGES } from '../../lib/siteImages';
import { withDefaults } from '../../lib/pageDefaults';

const DEPT_SETTING_KEYS = {
  sciences: 'dept_sciences_image',
  'arts-and-humanities': 'dept_arts_image',
  'vocational-and-technical-studies': 'dept_vocational_image',
};

const EMPTY_PROGRAMME = {
  title: '',
  slug: '',
  level: 'Secondary',
  summary: '',
  description: '',
  highlights: [],
  duration: '',
  imageUrl: '',
  position: 0,
  isPublished: true,
  seoTitle: '',
  seoDescription: '',
};

const EMPTY_DEPARTMENT = {
  name: '',
  slug: '',
  description: '',
  imageUrl: '',
  position: 0,
  isPublished: true,
};

const EMPTY_SUBJECT = {
  departmentId: null,
  name: '',
  level: '',
  description: '',
  position: 0,
  isPublished: true,
};

export default function ProgrammesAdmin() {
  const { settings, reload: reloadSettings } = useSettings();
  const academicsPage = withDefaults('academics_page', settings?.academics_page);
  const [tab, setTab] = useState('programmes'); // 'programmes' | 'departments'
  const [programmes, setProgrammes] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Programme modal
  const [progModal, setProgModal] = useState({ open: false, isEdit: false, item: null });
  const [progForm, setProgForm] = useState(EMPTY_PROGRAMME);
  const [savingProg, setSavingProg] = useState(false);

  // Department modal
  const [deptModal, setDeptModal] = useState({ open: false, isEdit: false, item: null });
  const [deptForm, setDeptForm] = useState(EMPTY_DEPARTMENT);
  const [savingDept, setSavingDept] = useState(false);

  // Subject modal
  const [subjModal, setSubjModal] = useState({ open: false, isEdit: false, item: null, deptId: null });
  const [subjForm, setSubjForm] = useState(EMPTY_SUBJECT);
  const [savingSubj, setSavingSubj] = useState(false);

  // Generic delete dialog
  const [deleteDialog, setDeleteDialog] = useState({ open: false, type: '', item: null, busy: false });

  const loadData = async () => {
    setLoading(true);
    try {
      const [progRes, deptRes] = await Promise.all([
        api.get('/programmes/all'),
        api.get('/departments/all'),
      ]);
      setProgrammes(progRes.data.data.programmes || []);
      setDepartments(deptRes.data.data.departments || []);
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to load programmes and departments.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // --- Programme actions ---
  const openAddProg = () => {
    setProgForm({ ...EMPTY_PROGRAMME, position: programmes.length });
    setProgModal({ open: true, isEdit: false, item: null });
  };

  const openEditProg = (item) => {
    setProgForm({
      title: item.title || '',
      slug: item.slug || '',
      level: item.level || 'Secondary',
      summary: item.summary || '',
      description: item.description || '',
      highlights: item.highlights || [],
      duration: item.duration || '',
      imageUrl: item.imageUrl || '',
      position: item.position ?? 0,
      isPublished: item.isPublished ?? true,
      seoTitle: item.seoTitle || '',
      seoDescription: item.seoDescription || '',
    });
    setProgModal({ open: true, isEdit: true, item });
  };

  const handleSaveProg = async (e) => {
    e.preventDefault();
    if (!progForm.title.trim()) {
      toast.error('Programme title is required.');
      return;
    }
    setSavingProg(true);
    try {
      if (progModal.isEdit && progModal.item) {
        await api.put(`/programmes/${progModal.item.id}`, progForm);
        toast.success('Programme updated.');
      } else {
        await api.post('/programmes', progForm);
        toast.success('Programme created.');
      }
      setProgModal({ open: false, isEdit: false, item: null });
      await loadData();
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to save programme.'));
    } finally {
      setSavingProg(false);
    }
  };

  const getDeptImage = (dept) => {
    if (!dept) return '';
    const namedKey = DEPT_SETTING_KEYS[dept.slug];
    return (
      (namedKey && academicsPage[namedKey]) ||
      academicsPage.department_images?.[dept.slug] ||
      DEPARTMENT_IMAGES[dept.slug] ||
      ''
    );
  };

  // --- Department actions ---
  const openAddDept = () => {
    setDeptForm({ ...EMPTY_DEPARTMENT, position: departments.length });
    setDeptModal({ open: true, isEdit: false, item: null });
  };

  const openEditDept = (item) => {
    setDeptForm({
      name: item.name || '',
      slug: item.slug || '',
      description: item.description || '',
      imageUrl: getDeptImage(item),
      position: item.position ?? 0,
      isPublished: item.isPublished ?? true,
    });
    setDeptModal({ open: true, isEdit: true, item });
  };

  const handleSaveDept = async (e) => {
    e.preventDefault();
    if (!deptForm.name.trim()) {
      toast.error('Department name is required.');
      return;
    }
    setSavingDept(true);
    try {
      const { imageUrl, ...deptPayload } = deptForm;
      let savedDept;
      if (deptModal.isEdit && deptModal.item) {
        const res = await api.put(`/departments/${deptModal.item.id}`, deptPayload);
        savedDept = res.data?.data?.department;
        toast.success('Department updated.');
      } else {
        const res = await api.post('/departments', deptPayload);
        savedDept = res.data?.data?.department;
        toast.success('Department created.');
      }

      const deptSlug = savedDept?.slug || deptModal.item?.slug;
      if (deptSlug && imageUrl !== undefined) {
        const currentPageSettings = { ...(settings?.academics_page || {}) };
        const nextDeptImages = { ...(currentPageSettings.department_images || {}) };
        if (imageUrl) {
          nextDeptImages[deptSlug] = imageUrl;
        } else {
          delete nextDeptImages[deptSlug];
        }
        currentPageSettings.department_images = nextDeptImages;
        const namedKey = DEPT_SETTING_KEYS[deptSlug];
        if (namedKey) {
          currentPageSettings[namedKey] = imageUrl || '';
        }
        await api.put('/settings', { settings: { academics_page: currentPageSettings } });
        await reloadSettings({ quiet: true });
      }

      setDeptModal({ open: false, isEdit: false, item: null });
      await loadData();
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to save department.'));
    } finally {
      setSavingDept(false);
    }
  };

  // --- Subject actions ---
  const openAddSubj = (deptId) => {
    setSubjForm({ ...EMPTY_SUBJECT, departmentId: deptId });
    setSubjModal({ open: true, isEdit: false, item: null, deptId });
  };

  const openEditSubj = (subj) => {
    setSubjForm({
      departmentId: subj.departmentId,
      name: subj.name || '',
      level: subj.level || '',
      description: subj.description || '',
      position: subj.position ?? 0,
      isPublished: subj.isPublished ?? true,
    });
    setSubjModal({ open: true, isEdit: true, item: subj, deptId: subj.departmentId });
  };

  const handleSaveSubj = async (e) => {
    e.preventDefault();
    if (!subjForm.name.trim()) {
      toast.error('Subject name is required.');
      return;
    }
    setSavingSubj(true);
    try {
      if (subjModal.isEdit && subjModal.item) {
        await api.put(`/departments/subjects/${subjModal.item.id}`, subjForm);
        toast.success('Subject updated.');
      } else {
        await api.post(`/departments/${subjForm.departmentId}/subjects`, subjForm);
        toast.success('Subject added.');
      }
      setSubjModal({ open: false, isEdit: false, item: null, deptId: null });
      await loadData();
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to save subject.'));
    } finally {
      setSavingSubj(false);
    }
  };

  // --- Delete handling ---
  const confirmDelete = (type, item) => {
    setDeleteDialog({ open: true, type, item, busy: false });
  };

  const handleDelete = async () => {
    const { type, item } = deleteDialog;
    if (!item) return;
    setDeleteDialog((prev) => ({ ...prev, busy: true }));
    try {
      if (type === 'programme') {
        await api.delete(`/programmes/${item.id}`);
        toast.success('Programme deleted.');
      } else if (type === 'department') {
        await api.delete(`/departments/${item.id}`);
        toast.success('Department deleted.');
      } else if (type === 'subject') {
        await api.delete(`/departments/subjects/${item.id}`);
        toast.success('Subject removed.');
      }
      setDeleteDialog({ open: false, type: '', item: null, busy: false });
      await loadData();
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to delete item.'));
      setDeleteDialog((prev) => ({ ...prev, busy: false }));
    }
  };

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Academic Programmes | Tropical High School Admin</title>
      </Helmet>

      <AdminPageHeader
        eyebrow="Academics"
        title="Programmes & departments"
        description="Manage O-Level, A-Level and UVTAB vocational programmes, academic departments and subjects."
        actions={
          tab === 'programmes' ? (
            <button type="button" onClick={openAddProg} className="btn-primary btn-sm inline-flex items-center gap-1.5">
              <Plus className="h-3.5 w-3.5" />
              Add programme
            </button>
          ) : (
            <button type="button" onClick={openAddDept} className="btn-primary btn-sm inline-flex items-center gap-1.5">
              <Plus className="h-3.5 w-3.5" />
              Add department
            </button>
          )
        }
      />

      {/* Tabs */}
      <div className="flex gap-2 border-b border-forest-900/10 pb-3">
        <button
          type="button"
          onClick={() => setTab('programmes')}
          className={cn(
            'flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold tracking-wide transition',
            tab === 'programmes'
              ? 'bg-forest-900 text-cream shadow-sm'
              : 'bg-forest-50 text-forest-900/70 hover:bg-forest-100 hover:text-forest-950',
          )}
        >
          <GraduationCap className="h-4 w-4" />
          Programmes ({programmes.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('departments')}
          className={cn(
            'flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold tracking-wide transition',
            tab === 'departments'
              ? 'bg-forest-900 text-cream shadow-sm'
              : 'bg-forest-50 text-forest-900/70 hover:bg-forest-100 hover:text-forest-950',
          )}
        >
          <Layers className="h-4 w-4" />
          Departments & subjects ({departments.length})
        </button>
      </div>

      {loading ? (
        <div className="py-20 text-center">
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-forest-900/30" />
          <p className="mt-2 text-xs text-forest-900/40">Loading academic data…</p>
        </div>
      ) : tab === 'programmes' ? (
        /* Programmes View */
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {programmes.length === 0 ? (
            <p className="col-span-full py-12 text-center text-sm text-forest-900/40">No programmes created yet.</p>
          ) : (
            programmes.map((p) => (
              <div key={p.id} className="admin-card flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-forest-100 px-2.5 py-0.5 text-[0.68rem] font-semibold text-forest-800">
                      {p.level}
                    </span>
                    {!p.isPublished && (
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[0.62rem] text-slate-500">Draft</span>
                    )}
                  </div>
                  <h3 className="mt-3 text-lg font-semibold text-forest-950">{p.title}</h3>
                  <p className="mt-1 line-clamp-3 text-xs leading-5 text-forest-900/60">{p.summary}</p>
                  {p.highlights?.length ? (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {p.highlights.slice(0, 3).map((h, i) => (
                        <span key={i} className="rounded bg-cream px-2 py-0.5 text-[0.62rem] text-forest-900/70">
                          {h}
                        </span>
                      ))}
                      {p.highlights.length > 3 && (
                        <span className="text-[0.62rem] text-forest-900/40">+{p.highlights.length - 3} more</span>
                      )}
                    </div>
                  ) : null}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-forest-900/5 pt-3">
                  <span className="text-[0.65rem] text-forest-900/40">{p.duration || 'Standard'}</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditProg(p)}
                      className="grid h-8 w-8 place-items-center rounded-lg text-forest-900/50 hover:bg-forest-100 hover:text-forest-950"
                      aria-label="Edit programme"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => confirmDelete('programme', p)}
                      className="grid h-8 w-8 place-items-center rounded-lg text-red-500/70 hover:bg-red-50 hover:text-red-600"
                      aria-label="Delete programme"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        /* Departments & Subjects View */
        <div className="space-y-6">
          {departments.length === 0 ? (
            <p className="py-12 text-center text-sm text-forest-900/40">No departments created yet.</p>
          ) : (
            departments.map((d) => (
              <div key={d.id} className="admin-card overflow-hidden">
                <header className="flex items-center justify-between gap-4 border-b border-forest-900/10 bg-forest-50/40 px-5 py-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    {getDeptImage(d) ? (
                      <img
                        src={getDeptImage(d)}
                        alt={d.name}
                        className="h-12 w-16 shrink-0 rounded-xl border border-forest-900/10 object-cover"
                      />
                    ) : null}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-sans text-base font-semibold text-forest-950">{d.name}</h3>
                        {!d.isPublished && (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[0.62rem] text-slate-500">Draft</span>
                        )}
                      </div>
                      {d.description && <p className="mt-0.5 text-xs text-forest-900/60">{d.description}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openAddSubj(d.id)}
                      className="btn-outline btn-sm inline-flex items-center gap-1"
                    >
                      <Plus className="h-3 w-3" />
                      Add subject
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditDept(d)}
                      className="grid h-8 w-8 place-items-center rounded-lg text-forest-900/50 hover:bg-forest-100 hover:text-forest-950"
                      aria-label="Edit department"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => confirmDelete('department', d)}
                      className="grid h-8 w-8 place-items-center rounded-lg text-red-500/70 hover:bg-red-50 hover:text-red-600"
                      aria-label="Delete department"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </header>

                <div className="p-4">
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {d.subjects?.length === 0 ? (
                      <p className="col-span-full py-4 text-xs italic text-forest-900/40">No subjects in this department yet.</p>
                    ) : (
                      d.subjects.map((s) => (
                        <div key={s.id} className="flex items-center justify-between rounded-xl border border-forest-900/10 bg-cream/40 p-3">
                          <div>
                            <p className="text-xs font-semibold text-forest-950">{s.name}</p>
                            {s.level && <p className="text-[0.65rem] text-forest-900/50">{s.level}</p>}
                          </div>
                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={() => openEditSubj(s)}
                              className="grid h-7 w-7 place-items-center rounded text-forest-900/50 hover:bg-forest-100"
                              aria-label="Edit subject"
                            >
                              <Edit2 className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => confirmDelete('subject', s)}
                              className="grid h-7 w-7 place-items-center rounded text-red-500/70 hover:bg-red-50"
                              aria-label="Delete subject"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Programme Modal */}
      <Modal
        open={progModal.open}
        onClose={() => setProgModal({ open: false, isEdit: false, item: null })}
        title={progModal.isEdit ? 'Edit academic programme' : 'Add academic programme'}
        size="lg"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setProgModal({ open: false, isEdit: false, item: null })}
              className="btn-outline btn-sm"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveProg}
              disabled={savingProg}
              className="btn-primary btn-sm inline-flex items-center gap-1.5"
            >
              {savingProg && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save programme
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Title" required>
              <input
                type="text"
                value={progForm.title}
                onChange={(e) => setProgForm((prev) => ({ ...prev, title: e.target.value }))}
                className="admin-input"
                placeholder="e.g. O-Level Secondary Education"
                required
              />
            </FormField>

            <FormField label="URL Slug" hint="Leave blank to auto-generate from title">
              <input
                type="text"
                value={progForm.slug}
                onChange={(e) => setProgForm((prev) => ({ ...prev, slug: e.target.value }))}
                className="admin-input"
                placeholder="o-level-secondary"
              />
            </FormField>

            <FormField label="Level" hint="e.g. Secondary (S1-S4) or Vocational (UVTAB)">
              <input
                type="text"
                value={progForm.level}
                onChange={(e) => setProgForm((prev) => ({ ...prev, level: e.target.value }))}
                className="admin-input"
              />
            </FormField>

            <FormField label="Duration" hint="e.g. 4 Years or 2 Years">
              <input
                type="text"
                value={progForm.duration}
                onChange={(e) => setProgForm((prev) => ({ ...prev, duration: e.target.value }))}
                className="admin-input"
              />
            </FormField>
          </div>

          <FormField label="Summary" required hint="Brief summary shown on overview cards">
            <textarea
              rows={2}
              value={progForm.summary}
              onChange={(e) => setProgForm((prev) => ({ ...prev, summary: e.target.value }))}
              className="admin-input"
              required
            />
          </FormField>

          <FormField label="Full description">
            <textarea
              rows={4}
              value={progForm.description}
              onChange={(e) => setProgForm((prev) => ({ ...prev, description: e.target.value }))}
              className="admin-input"
            />
          </FormField>

          <ListEditor
            label="Key highlights / course modules"
            items={progForm.highlights || []}
            onChange={(items) => setProgForm((prev) => ({ ...prev, highlights: items }))}
            placeholder="Add highlight..."
            addLabel="Add highlight"
          />

          <ImageField
            label="Cover image"
            value={progForm.imageUrl}
            onChange={(url) => setProgForm((prev) => ({ ...prev, imageUrl: url }))}
            folder="programmes"
          />

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Display position">
              <input
                type="number"
                value={progForm.position}
                onChange={(e) => setProgForm((prev) => ({ ...prev, position: Number(e.target.value) || 0 }))}
                className="admin-input"
              />
            </FormField>

            <div className="pt-6">
              <Toggle
                label="Published"
                checked={progForm.isPublished}
                onChange={(checked) => setProgForm((prev) => ({ ...prev, isPublished: checked }))}
              />
            </div>
          </div>
        </div>
      </Modal>

      {/* Department Modal */}
      <Modal
        open={deptModal.open}
        onClose={() => setDeptModal({ open: false, isEdit: false, item: null })}
        title={deptModal.isEdit ? 'Edit department' : 'Add department'}
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDeptModal({ open: false, isEdit: false, item: null })}
              className="btn-outline btn-sm"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveDept}
              disabled={savingDept}
              className="btn-primary btn-sm inline-flex items-center gap-1.5"
            >
              {savingDept && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save department
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <FormField label="Department name" required>
            <input
              type="text"
              value={deptForm.name}
              onChange={(e) => setDeptForm((prev) => ({ ...prev, name: e.target.value }))}
              className="admin-input"
              placeholder="e.g. Sciences & Mathematics"
              required
            />
          </FormField>

          <FormField label="Description">
            <textarea
              rows={3}
              value={deptForm.description}
              onChange={(e) => setDeptForm((prev) => ({ ...prev, description: e.target.value }))}
              className="admin-input"
              placeholder="Department scope and aims..."
            />
          </FormField>

          <ImageField
            label="Department photo"
            value={deptForm.imageUrl}
            onChange={(url) => setDeptForm((prev) => ({ ...prev, imageUrl: url }))}
            folder="school"
            hint="Displayed on the department card on the Academics page."
          />

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Position">
              <input
                type="number"
                value={deptForm.position}
                onChange={(e) => setDeptForm((prev) => ({ ...prev, position: Number(e.target.value) || 0 }))}
                className="admin-input"
              />
            </FormField>

            <div className="pt-6">
              <Toggle
                label="Published"
                checked={deptForm.isPublished}
                onChange={(checked) => setDeptForm((prev) => ({ ...prev, isPublished: checked }))}
              />
            </div>
          </div>
        </div>
      </Modal>

      {/* Subject Modal */}
      <Modal
        open={subjModal.open}
        onClose={() => setSubjModal({ open: false, isEdit: false, item: null, deptId: null })}
        title={subjModal.isEdit ? 'Edit subject' : 'Add subject'}
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setSubjModal({ open: false, isEdit: false, item: null, deptId: null })}
              className="btn-outline btn-sm"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveSubj}
              disabled={savingSubj}
              className="btn-primary btn-sm inline-flex items-center gap-1.5"
            >
              {savingSubj && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save subject
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <FormField label="Subject name" required>
            <input
              type="text"
              value={subjForm.name}
              onChange={(e) => setSubjForm((prev) => ({ ...prev, name: e.target.value }))}
              className="admin-input"
              placeholder="e.g. Physics"
              required
            />
          </FormField>

          <FormField label="Level" hint="e.g. O-Level, A-Level, or Both">
            <input
              type="text"
              value={subjForm.level}
              onChange={(e) => setSubjForm((prev) => ({ ...prev, level: e.target.value }))}
              className="admin-input"
              placeholder="O-Level & A-Level"
            />
          </FormField>

          <FormField label="Description">
            <textarea
              rows={2}
              value={subjForm.description}
              onChange={(e) => setSubjForm((prev) => ({ ...prev, description: e.target.value }))}
              className="admin-input"
            />
          </FormField>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Position">
              <input
                type="number"
                value={subjForm.position}
                onChange={(e) => setSubjForm((prev) => ({ ...prev, position: Number(e.target.value) || 0 }))}
                className="admin-input"
              />
            </FormField>

            <div className="pt-6">
              <Toggle
                label="Published"
                checked={subjForm.isPublished}
                onChange={(checked) => setSubjForm((prev) => ({ ...prev, isPublished: checked }))}
              />
            </div>
          </div>
        </div>
      </Modal>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, type: '', item: null, busy: false })}
        onConfirm={handleDelete}
        busy={deleteDialog.busy}
        title={`Delete ${deleteDialog.type}`}
        message={`Are you sure you want to delete "${deleteDialog.item?.title || deleteDialog.item?.name}"?`}
      />
    </div>
  );
}
