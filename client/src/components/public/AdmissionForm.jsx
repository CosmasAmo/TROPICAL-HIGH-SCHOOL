import { useRef, useState } from 'react';
import { CheckCircle2, FileText, Loader2, Paperclip, Send, ShieldCheck, X } from 'lucide-react';
import { toast } from 'sonner';
import { api, apiFieldErrors, apiMessage, ensureCsrfToken } from '../../lib/api';
import { CLASS_LEVELS, GENDER_OPTIONS, HEAR_ABOUT_OPTIONS } from '../../lib/constants';
import { cn } from '../../lib/utils';

const INITIAL = {
  studentName: '',
  parentName: '',
  email: '',
  phone: '',
  dateOfBirth: '',
  gender: '',
  districtOfBirth: '',
  classLevel: '',
  boarding: '',
  formerSchool: '',
  hearAbout: '',
  message: '',
  consent: false,
  website: '',
};

const DOCUMENT_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
const MAX_DOCUMENT_BYTES = 8 * 1024 * 1024;

function validate(values, file) {
  const errors = {};
  const student = values.studentName.trim();
  if (student.length < 2) errors.studentName = 'Please enter the student’s full name.';
  if (student.length > 150) errors.studentName = 'Please use 150 characters or fewer.';

  const parent = values.parentName.trim();
  if (parent.length < 2) errors.parentName = 'Please enter the parent or guardian’s name.';
  if (parent.length > 150) errors.parentName = 'Please use 150 characters or fewer.';

  const email = values.email.trim();
  if (!email) errors.email = 'Please enter an email address.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = 'Enter a valid email address.';

  const phone = values.phone.trim();
  if (phone.length < 7) errors.phone = 'Please enter a telephone number.';
  if (phone.length > 60) errors.phone = 'Please use 60 characters or fewer.';

  if (values.dateOfBirth) {
    const birth = new Date(values.dateOfBirth);
    if (Number.isNaN(birth.getTime())) errors.dateOfBirth = 'Enter a valid date.';
    else if (birth > new Date()) errors.dateOfBirth = 'The date of birth cannot be in the future.';
  }

  if (!values.classLevel) errors.classLevel = 'Please choose a class.';
  if (!values.boarding) errors.boarding = 'Please choose day or boarding.';

  if (!values.consent) errors.consent = 'Please confirm the details and consent to being contacted.';

  if (file) {
    if (!DOCUMENT_TYPES.includes(file.type)) errors.document = 'Attach a PDF, JPG, PNG or WebP file.';
    else if (file.size > MAX_DOCUMENT_BYTES) errors.document = 'The file must be 8 MB or smaller.';
  }

  return errors;
}

function formatBytes(bytes) {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function AdmissionForm({ className, onSubmitted }) {
  const [values, setValues] = useState(INITIAL);
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [result, setResult] = useState(null);
  const fileInputRef = useRef(null);

  const update = (key) => (event) => {
    const value = key === 'consent' ? event.target.checked : event.target.value;
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  };

  const chooseFile = (event) => {
    const selected = event.target.files?.[0] || null;
    if (!selected) {
      setFile(null);
      return;
    }
    const nextErrors = { ...errors };
    if (!DOCUMENT_TYPES.includes(selected.type)) {
      nextErrors.document = 'Attach a PDF, JPG, PNG or WebP file.';
      setErrors(nextErrors);
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    if (selected.size > MAX_DOCUMENT_BYTES) {
      nextErrors.document = 'The file must be 8 MB or smaller.';
      setErrors(nextErrors);
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    delete nextErrors.document;
    setErrors(nextErrors);
    setFile(selected);
  };

  const removeFile = () => {
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setErrors((current) => {
      if (!current.document) return current;
      const next = { ...current };
      delete next.document;
      return next;
    });
  };

  const reset = () => {
    setValues(INITIAL);
    setFile(null);
    setErrors({});
    setFormError('');
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const found = validate(values, file);
    if (Object.keys(found).length) {
      setErrors(found);
      setFormError('Please correct the highlighted fields and try again.');
      document.getElementById('admission-form-error')?.focus();
      return;
    }

    setSubmitting(true);
    setFormError('');

    try {
      await ensureCsrfToken();
      const payload = new FormData();
      payload.append('studentName', values.studentName.trim());
      payload.append('parentName', values.parentName.trim());
      payload.append('email', values.email.trim());
      payload.append('phone', values.phone.trim());
      payload.append('dateOfBirth', values.dateOfBirth);
      payload.append('gender', values.gender);
      payload.append('districtOfBirth', values.districtOfBirth.trim());
      payload.append('classLevel', values.classLevel);
      payload.append('boarding', values.boarding);
      payload.append('formerSchool', values.formerSchool.trim());
      payload.append('hearAbout', values.hearAbout);
      payload.append('message', values.message.trim());
      payload.append('consent', String(values.consent));
      payload.append('website', values.website);
      if (file) payload.append('document', file);

      const { data } = await api.post('/enquiries/admission', payload);
      setResult({
        reference: data?.data?.reference,
        message:
          data?.message ||
          'Thank you. Your admission enquiry has been received. The school office will contact you to discuss the next steps.',
      });
      toast.success('Your admission enquiry has been sent.');
      onSubmitted?.(data?.data);
    } catch (error) {
      const fieldErrors = apiFieldErrors(error);
      if (Object.keys(fieldErrors).length) setErrors(fieldErrors);
      const message = apiMessage(error, 'Your enquiry could not be sent. Please try again.');
      setFormError(message);
      toast.error(message);
      document.getElementById('admission-form-error')?.focus();
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    return (
      <div className={cn('rounded-4xl border border-forest-200 bg-white p-7 shadow-soft sm:p-10', className)}>
        <span className="grid h-14 w-14 place-items-center rounded-full bg-forest-50 text-forest-700">
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        </span>
        <h2 className="mt-6 text-2xl sm:text-3xl">Your enquiry is with the school office.</h2>
        <p className="mt-3 max-w-xl text-sm leading-7 text-forest-900/65">{result.message}</p>
        {result.reference ? (
          <p className="mt-5 inline-flex flex-wrap items-center gap-2 rounded-full border border-forest-900/10 bg-cream px-4 py-2 text-xs font-semibold tracking-wide text-forest-800">
            Your reference
            <span className="font-mono text-[0.72rem] tracking-tight">{result.reference}</span>
          </p>
        ) : null}
        <div className="mt-5 rounded-2xl border border-gold-400/30 bg-gold-50/50 p-4 text-xs leading-6 text-forest-900/65">
          Submitting this enquiry does not by itself confirm a place at the school. Admission decisions and placement are
          made by Tropical High School after the application has been reviewed.
        </div>
        <button type="button" onClick={reset} className="btn-outline btn-sm mt-7">
          Submit another enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={cn('card p-6 sm:p-8 lg:p-10', className)}>
      <div className="flex items-start gap-3 rounded-2xl border border-forest-100 bg-forest-50/70 px-4 py-3 text-xs leading-6 text-forest-900/65">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" aria-hidden="true" />
        <p>
          Your details go directly to the school office. Attached documents are stored securely and are not published on the
          website.
        </p>
      </div>

      {formError ? (
        <div
          id="admission-form-error"
          role="alert"
          tabIndex={-1}
          className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-800"
        >
          {formError}
        </div>
      ) : null}

      <fieldset className="mt-7">
        <legend className="font-display text-xl text-forest-950">The student</legend>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="admission-student-name">
              Student’s full name <span className="text-red-500">*</span>
            </label>
            <input
              id="admission-student-name"
              type="text"
              autoComplete="off"
              value={values.studentName}
              onChange={update('studentName')}
              className={cn('input', errors.studentName && 'input-error')}
              placeholder="As it appears on school documents"
              aria-invalid={Boolean(errors.studentName)}
              aria-describedby={errors.studentName ? 'admission-student-name-error' : undefined}
            />
            {errors.studentName ? (
              <p id="admission-student-name-error" className="field-error">
                {errors.studentName}
              </p>
            ) : null}
          </div>

          <div>
            <label className="label" htmlFor="admission-date-of-birth">
              Date of birth
            </label>
            <input
              id="admission-date-of-birth"
              type="date"
              value={values.dateOfBirth}
              onChange={update('dateOfBirth')}
              max={new Date().toISOString().slice(0, 10)}
              className={cn('input', errors.dateOfBirth && 'input-error')}
              aria-invalid={Boolean(errors.dateOfBirth)}
              aria-describedby={errors.dateOfBirth ? 'admission-date-of-birth-error' : undefined}
            />
            {errors.dateOfBirth ? (
              <p id="admission-date-of-birth-error" className="field-error">
                {errors.dateOfBirth}
              </p>
            ) : null}
          </div>

          <div>
            <label className="label" htmlFor="admission-gender">
              Gender
            </label>
            <select
              id="admission-gender"
              value={values.gender}
              onChange={update('gender')}
              className="input"
            >
              {GENDER_OPTIONS.map((option) => (
                <option key={option.value || 'unspecified'} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label" htmlFor="admission-district">
              District of birth or origin
            </label>
            <input
              id="admission-district"
              type="text"
              value={values.districtOfBirth}
              onChange={update('districtOfBirth')}
              className="input"
              placeholder="For example: Bugweri"
            />
          </div>

          <div>
            <label className="label" htmlFor="admission-class-level">
              Class applying for <span className="text-red-500">*</span>
            </label>
            <select
              id="admission-class-level"
              value={values.classLevel}
              onChange={update('classLevel')}
              className={cn('input', errors.classLevel && 'input-error')}
              aria-invalid={Boolean(errors.classLevel)}
              aria-describedby={errors.classLevel ? 'admission-class-level-error' : undefined}
            >
              <option value="">Choose a class</option>
              {CLASS_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
            {errors.classLevel ? (
              <p id="admission-class-level-error" className="field-error">
                {errors.classLevel}
              </p>
            ) : null}
          </div>

          <div>
            <label className="label" htmlFor="admission-former-school">
              Former or current school
            </label>
            <input
              id="admission-former-school"
              type="text"
              value={values.formerSchool}
              onChange={update('formerSchool')}
              className="input"
              placeholder="School name (optional)"
            />
          </div>
        </div>

        <div className="mt-5">
          <span className="label">
            Day or boarding <span className="text-red-500">*</span>
          </span>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { value: 'day', label: 'Day section', note: 'The learner attends from home each school day.' },
              { value: 'boarding', label: 'Boarding section', note: 'The learner stays at school during term.' },
            ].map((option) => (
              <label
                key={option.value}
                className={cn(
                  'flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition',
                  values.boarding === option.value
                    ? 'border-forest-600 bg-forest-50/70 ring-1 ring-forest-600/20'
                    : 'border-forest-900/15 bg-white hover:border-forest-600/40',
                )}
              >
                <input
                  type="radio"
                  name="boarding"
                  value={option.value}
                  checked={values.boarding === option.value}
                  onChange={update('boarding')}
                  className="mt-0.5 h-4 w-4 border-forest-900/25 text-forest-700 focus:ring-forest-500"
                />
                <span>
                  <span className="block text-sm font-semibold text-forest-950">{option.label}</span>
                  <span className="mt-1 block text-xs leading-5 text-forest-900/55">{option.note}</span>
                </span>
              </label>
            ))}
          </div>
          {errors.boarding ? <p className="field-error">{errors.boarding}</p> : null}
        </div>
      </fieldset>

      <fieldset className="mt-8 border-t border-forest-900/10 pt-7">
        <legend className="font-display text-xl text-forest-950">Parent or guardian</legend>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="admission-parent-name">
              Parent or guardian’s name <span className="text-red-500">*</span>
            </label>
            <input
              id="admission-parent-name"
              type="text"
              autoComplete="name"
              value={values.parentName}
              onChange={update('parentName')}
              className={cn('input', errors.parentName && 'input-error')}
              placeholder="Full name"
              aria-invalid={Boolean(errors.parentName)}
              aria-describedby={errors.parentName ? 'admission-parent-name-error' : undefined}
            />
            {errors.parentName ? (
              <p id="admission-parent-name-error" className="field-error">
                {errors.parentName}
              </p>
            ) : null}
          </div>

          <div>
            <label className="label" htmlFor="admission-email">
              Email address <span className="text-red-500">*</span>
            </label>
            <input
              id="admission-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={values.email}
              onChange={update('email')}
              className={cn('input', errors.email && 'input-error')}
              placeholder="you@example.com"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'admission-email-error' : undefined}
            />
            {errors.email ? (
              <p id="admission-email-error" className="field-error">
                {errors.email}
              </p>
            ) : null}
          </div>

          <div>
            <label className="label" htmlFor="admission-phone">
              Telephone <span className="text-red-500">*</span>
            </label>
            <input
              id="admission-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={values.phone}
              onChange={update('phone')}
              className={cn('input', errors.phone && 'input-error')}
              placeholder="+256 …"
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? 'admission-phone-error' : undefined}
            />
            {errors.phone ? (
              <p id="admission-phone-error" className="field-error">
                {errors.phone}
              </p>
            ) : null}
          </div>

          <div>
            <label className="label" htmlFor="admission-hear-about">
              How did you hear about the school?
            </label>
            <select
              id="admission-hear-about"
              value={values.hearAbout}
              onChange={update('hearAbout')}
              className="input"
            >
              <option value="">Prefer not to say</option>
              {HEAR_ABOUT_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>
      </fieldset>

      <fieldset className="mt-8 border-t border-forest-900/10 pt-7">
        <legend className="font-display text-xl text-forest-950">Supporting document</legend>
        <p className="mt-2 text-xs leading-6 text-forest-900/55">
          Optional. Attach the learner’s most recent report card or result slip. PDF, JPG, PNG or WebP, up to 8 MB.
        </p>

        <div className="mt-4">
          {file ? (
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-forest-200 bg-forest-50/60 px-4 py-3">
              <FileText className="h-5 w-5 shrink-0 text-forest-700" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-forest-950">{file.name}</span>
                <span className="mt-0.5 block text-xs text-forest-900/50">{formatBytes(file.size)}</span>
              </span>
              <button
                type="button"
                onClick={removeFile}
                className="inline-flex items-center gap-1 rounded-full border border-forest-900/15 bg-white px-3 py-1.5 text-xs font-semibold text-forest-900 transition hover:border-red-300 hover:text-red-700"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Remove
              </button>
            </div>
          ) : (
            <label
              htmlFor="admission-document"
              className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border border-dashed border-forest-900/25 bg-cream/60 px-5 py-7 text-center transition hover:border-forest-600/50 hover:bg-forest-50/50"
            >
              <Paperclip className="h-5 w-5 text-forest-700" aria-hidden="true" />
              <span className="text-sm font-semibold text-forest-900">Attach a document</span>
              <span className="text-xs text-forest-900/50">Choose a file from your device</span>
              <input
                ref={fileInputRef}
                id="admission-document"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
                onChange={chooseFile}
                className="sr-only"
              />
            </label>
          )}
          {errors.document ? (
            <p className="field-error" role="alert">
              {errors.document}
            </p>
          ) : null}
        </div>
      </fieldset>

      <div className="mt-8 border-t border-forest-900/10 pt-7">
        <label className="label" htmlFor="admission-message">
          Anything else the school should know?
        </label>
        <textarea
          id="admission-message"
          rows={4}
          value={values.message}
          onChange={update('message')}
          className="input resize-y"
          placeholder="For example: the subjects the learner is interested in, or any questions about the admission process."
        />
      </div>

      {/* Honeypot — hidden from people, available to bots. */}
      <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor="admission-website">Website</label>
        <input
          id="admission-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={update('website')}
        />
      </div>

      <div className="mt-6">
        <label htmlFor="admission-consent" className="flex cursor-pointer items-start gap-3 text-xs leading-6 text-forest-900/65">
          <input
            id="admission-consent"
            type="checkbox"
            checked={values.consent}
            onChange={update('consent')}
            className={cn('check mt-1', errors.consent && 'border-red-400')}
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={errors.consent ? 'admission-consent-error' : undefined}
          />
          <span>
            I confirm that the details above are accurate and that Tropical High School may contact me about this admission
            enquiry. I understand that this enquiry does not confirm a place at the school.
          </span>
        </label>
        {errors.consent ? (
          <p id="admission-consent-error" className="field-error">
            {errors.consent}
          </p>
        ) : null}
      </div>

      <div className="mt-7 flex flex-col gap-4 border-t border-forest-900/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-6 text-forest-900/45">
          Fields marked <span className="text-red-500">*</span> are required.
        </p>
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
          {submitting ? 'Sending enquiry…' : 'Send admission enquiry'}
        </button>
      </div>
    </form>
  );
}
