import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Edit2, HelpCircle, Loader2, Plus, Save, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { AdminPageHeader, ConfirmDialog, FormField, Modal, Toggle } from '../../components/admin/AdminUI';
import { ListEditor } from '../../components/admin/ListEditor';
import { api, apiMessage } from '../../lib/api';

const EMPTY_FAQ = { question: '', answer: '', position: 0, isPublished: true };

export default function AdmissionsAdmin() {
  const [info, setInfo] = useState({
    intro: '',
    requirements: [],
    procedure: [],
    documents: [],
    datesNote: '',
    closingNote: '',
  });
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingInfo, setSavingInfo] = useState(false);

  // FAQ Modal
  const [faqModal, setFaqModal] = useState({ open: false, isEdit: false, item: null });
  const [faqForm, setFaqForm] = useState(EMPTY_FAQ);
  const [savingFaq, setSavingFaq] = useState(false);

  // Delete dialog
  const [deleteDialog, setDeleteDialog] = useState({ open: false, item: null, busy: false });

  const loadData = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admissions/all');
      if (data.data?.info) setInfo(data.data.info);
      if (data.data?.faqs) setFaqs(data.data.faqs);
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to load admission configuration.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const updateInfo = (key, val) => {
    setInfo((prev) => ({ ...prev, [key]: val }));
  };

  const handleSaveInfo = async (e) => {
    e.preventDefault();
    setSavingInfo(true);
    try {
      await api.put('/admissions', info);
      toast.success('Admission criteria and requirements saved.');
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to save admission information.'));
    } finally {
      setSavingInfo(false);
    }
  };

  const openAddFaq = () => {
    setFaqForm({ ...EMPTY_FAQ, position: faqs.length });
    setFaqModal({ open: true, isEdit: false, item: null });
  };

  const openEditFaq = (faq) => {
    setFaqForm({
      question: faq.question || '',
      answer: faq.answer || '',
      position: faq.position ?? 0,
      isPublished: faq.isPublished ?? true,
    });
    setFaqModal({ open: true, isEdit: true, item: faq });
  };

  const handleSaveFaq = async (e) => {
    e.preventDefault();
    if (!faqForm.question.trim() || !faqForm.answer.trim()) {
      toast.error('Question and answer are required.');
      return;
    }
    setSavingFaq(true);
    try {
      if (faqModal.isEdit && faqModal.item) {
        await api.put(`/admissions/faqs/${faqModal.item.id}`, faqForm);
        toast.success('FAQ updated.');
      } else {
        await api.post('/admissions/faqs', faqForm);
        toast.success('FAQ added.');
      }
      setFaqModal({ open: false, isEdit: false, item: null });
      await loadData();
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to save FAQ.'));
    } finally {
      setSavingFaq(false);
    }
  };

  const confirmDeleteFaq = (faq) => {
    setDeleteDialog({ open: true, item: faq, busy: false });
  };

  const handleDeleteFaq = async () => {
    if (!deleteDialog.item) return;
    setDeleteDialog((prev) => ({ ...prev, busy: true }));
    try {
      await api.delete(`/admissions/faqs/${deleteDialog.item.id}`);
      toast.success('FAQ removed.');
      setDeleteDialog({ open: false, item: null, busy: false });
      await loadData();
    } catch (err) {
      toast.error(apiMessage(err, 'Failed to delete FAQ.'));
      setDeleteDialog((prev) => ({ ...prev, busy: false }));
    }
  };

  return (
    <div className="space-y-8">
      <Helmet>
        <title>Admissions Management | Tropical High School Admin</title>
      </Helmet>

      <AdminPageHeader
        eyebrow="Admissions"
        title="Admission requirements & FAQs"
        description="Configure entry criteria, application procedures, required documentation and frequently asked questions."
      />

      {loading ? (
        <div className="py-20 text-center">
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-forest-900/30" />
          <p className="mt-2 text-xs text-forest-900/40">Loading admission data…</p>
        </div>
      ) : (
        <>
          <form onSubmit={handleSaveInfo} className="space-y-6">
            <section className="admin-card overflow-hidden">
              <header className="border-b border-forest-900/10 bg-forest-50/40 px-5 py-4">
                <h2 className="font-sans text-sm font-semibold text-forest-950">Application guidelines</h2>
              </header>
              <div className="space-y-5 p-5">
                <FormField label="Introductory note">
                  <textarea
                    rows={3}
                    value={info.intro || ''}
                    onChange={(e) => updateInfo('intro', e.target.value)}
                    className="admin-input"
                    placeholder="General guidance for prospective parents and students..."
                  />
                </FormField>

                <ListEditor
                  label="Admission requirements"
                  items={info.requirements || []}
                  onChange={(items) => updateInfo('requirements', items)}
                  placeholder="e.g. PLE aggregate score of 4-12 for S1 entry"
                  addLabel="Add requirement"
                />

                <ListEditor
                  label="Application procedure steps"
                  items={info.procedure || []}
                  onChange={(items) => updateInfo('procedure', items)}
                  placeholder="e.g. Fill the online enquiry or visit the bursar's office"
                  addLabel="Add step"
                  numbered
                />

                <ListEditor
                  label="Required documents"
                  items={info.documents || []}
                  onChange={(items) => updateInfo('documents', items)}
                  placeholder="e.g. Original PLE/UCE result slip"
                  addLabel="Add document item"
                />

                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField label="Important dates & deadlines note">
                    <textarea
                      rows={3}
                      value={info.datesNote || ''}
                      onChange={(e) => updateInfo('datesNote', e.target.value)}
                      className="admin-input"
                      placeholder="e.g. Term intake dates, interview schedules..."
                    />
                  </FormField>

                  <FormField label="Closing remarks / help note">
                    <textarea
                      rows={3}
                      value={info.closingNote || ''}
                      onChange={(e) => updateInfo('closingNote', e.target.value)}
                      className="admin-input"
                      placeholder="e.g. Bursaries and fee payment options note..."
                    />
                  </FormField>
                </div>
              </div>

              <div className="border-t border-forest-900/10 bg-forest-50/30 px-5 py-4 text-right">
                <button
                  type="submit"
                  disabled={savingInfo}
                  className="btn-primary btn-md inline-flex items-center gap-2"
                >
                  {savingInfo ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Save admission information
                </button>
              </div>
            </section>
          </form>

          {/* Admission FAQs */}
          <section className="admin-card overflow-hidden">
            <header className="flex items-center justify-between border-b border-forest-900/10 bg-forest-50/40 px-5 py-4">
              <div>
                <h2 className="font-sans text-sm font-semibold text-forest-950">Frequently asked questions</h2>
                <p className="text-xs text-forest-900/50">Questions displayed on the public admissions page</p>
              </div>
              <button type="button" onClick={openAddFaq} className="btn-primary btn-sm inline-flex items-center gap-1.5">
                <Plus className="h-3.5 w-3.5" />
                Add FAQ
              </button>
            </header>

            <div className="divide-y divide-forest-900/5">
              {faqs.length === 0 ? (
                <p className="px-5 py-8 text-center text-sm text-forest-900/40">No admission FAQs added yet.</p>
              ) : (
                faqs.map((faq) => (
                  <div key={faq.id} className="flex items-start justify-between gap-4 p-5 transition hover:bg-forest-50/30">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-forest-950">{faq.question}</h3>
                        {!faq.isPublished && (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[0.62rem] text-slate-500">Draft</span>
                        )}
                      </div>
                      <p className="text-xs leading-5 text-forest-900/60">{faq.answer}</p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditFaq(faq)}
                        className="grid h-8 w-8 place-items-center rounded-lg text-forest-900/50 hover:bg-forest-100 hover:text-forest-950"
                        aria-label="Edit FAQ"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => confirmDeleteFaq(faq)}
                        className="grid h-8 w-8 place-items-center rounded-lg text-red-500/70 hover:bg-red-50 hover:text-red-600"
                        aria-label="Delete FAQ"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </>
      )}

      {/* FAQ Modal */}
      <Modal
        open={faqModal.open}
        onClose={() => setFaqModal({ open: false, isEdit: false, item: null })}
        title={faqModal.isEdit ? 'Edit admission FAQ' : 'Add admission FAQ'}
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setFaqModal({ open: false, isEdit: false, item: null })}
              className="btn-outline btn-sm"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveFaq}
              disabled={savingFaq}
              className="btn-primary btn-sm inline-flex items-center gap-1.5"
            >
              {savingFaq && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save FAQ
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <FormField label="Question" required>
            <input
              type="text"
              value={faqForm.question}
              onChange={(e) => setFaqForm((prev) => ({ ...prev, question: e.target.value }))}
              className="admin-input"
              placeholder="e.g. Do you offer bursaries for exceptional students?"
              required
            />
          </FormField>

          <FormField label="Answer" required>
            <textarea
              rows={4}
              value={faqForm.answer}
              onChange={(e) => setFaqForm((prev) => ({ ...prev, answer: e.target.value }))}
              className="admin-input"
              placeholder="Detailed answer..."
              required
            />
          </FormField>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Position">
              <input
                type="number"
                value={faqForm.position}
                onChange={(e) => setFaqForm((prev) => ({ ...prev, position: Number(e.target.value) || 0 }))}
                className="admin-input"
              />
            </FormField>

            <div className="pt-6">
              <Toggle
                label="Published"
                checked={faqForm.isPublished}
                onChange={(checked) => setFaqForm((prev) => ({ ...prev, isPublished: checked }))}
              />
            </div>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, item: null, busy: false })}
        onConfirm={handleDeleteFaq}
        busy={deleteDialog.busy}
        title="Delete admission FAQ"
        message={`Are you sure you want to delete this FAQ: "${deleteDialog.item?.question}"?`}
      />
    </div>
  );
}
