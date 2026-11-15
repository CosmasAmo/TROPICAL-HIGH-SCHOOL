import { useState } from 'react';
import { CheckCircle2, Loader2, Send, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { api, apiFieldErrors, apiMessage, ensureCsrfToken } from '../../lib/api';
import { CONTACT_SUBJECTS } from '../../lib/constants';
import { cn } from '../../lib/utils';

const INITIAL = {
  fullName: '',
  email: '',
  phone: '',
  subject: '',
  message: '',
  consent: false,
  website: '',
};

function validate(values) {
  const errors = {};
  const name = values.fullName.trim();
  if (name.length < 2) errors.fullName = 'Please enter your full name.';
  if (name.length > 150) errors.fullName = 'Please use 150 characters or fewer.';

  const email = values.email.trim();
  if (!email) errors.email = 'Please enter your email address.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = 'Enter a valid email address.';

  if (values.phone.trim().length > 60) errors.phone = 'Please use 60 characters or fewer.';
  if (!values.subject) errors.subject = 'Please choose a subject.';
  if (values.message.trim().length < 10) errors.message = 'Please write a message of at least 10 characters.';
  if (values.message.trim().length > 5000) errors.message = 'Please keep your message under 5,000 characters.';
  if (!values.consent) errors.consent = 'Please confirm that the school may contact you about this enquiry.';

  return errors;
}

export default function ContactForm({ className, subjectDefault = '', onSubmitted }) {
  const [values, setValues] = useState({ ...INITIAL, subject: subjectDefault });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [result, setResult] = useState(null);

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

  const reset = () => {
    setValues({ ...INITIAL, subject: subjectDefault });
    setErrors({});
    setFormError('');
    setResult(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const found = validate(values);
    if (Object.keys(found).length) {
      setErrors(found);
      setFormError('Please correct the highlighted fields and try again.');
      document.getElementById('contact-form-error')?.focus();
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      await ensureCsrfToken();
      const { data } = await api.post('/enquiries/contact', {
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        subject: values.subject,
        message: values.message.trim(),
        consent: values.consent,
        website: values.website,
      });
      setResult({
        reference: data?.data?.reference,
        message: data?.message || 'Thank you. Your message has been received. The school office will be in touch.',
      });
      toast.success('Your enquiry has been sent.');
      onSubmitted?.(data?.data);
    } catch (error) {
      const fieldErrors = apiFieldErrors(error);
      if (Object.keys(fieldErrors).length) setErrors(fieldErrors);
      const message = apiMessage(error, 'Your message could not be sent. Please try again.');
      setFormError(message);
      toast.error(message);
      document.getElementById('contact-form-error')?.focus();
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
        <h2 className="mt-6 text-2xl sm:text-3xl">Thank you for writing to us.</h2>
        <p className="mt-3 max-w-xl text-sm leading-7 text-forest-900/65">{result.message}</p>
        {result.reference ? (
          <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-forest-900/10 bg-cream px-4 py-2 text-xs font-semibold tracking-wide text-forest-800">
            Your reference
            <span className="font-mono text-[0.72rem] tracking-tight">{result.reference}</span>
          </p>
        ) : null}
        <p className="mt-5 text-xs leading-6 text-forest-900/50">
          Please keep your reference for any follow-up with the school office. You can send another message at any time.
        </p>
        <button type="button" onClick={reset} className="btn-outline btn-sm mt-7">
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={cn('rounded-4xl border border-forest-900/10 bg-white p-6 shadow-soft sm:p-8 lg:p-10', className)}
    >
      <div className="flex items-start gap-3 rounded-2xl border border-forest-100 bg-forest-50/70 px-4 py-3 text-xs leading-6 text-forest-900/65">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" aria-hidden="true" />
        <p>Your details are sent directly to the school office and are not shared publicly.</p>
      </div>

      {formError ? (
        <div
          id="contact-form-error"
          role="alert"
          tabIndex={-1}
          className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-800"
        >
          {formError}
        </div>
      ) : null}

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="contact-full-name">
            Full name <span className="text-red-500">*</span>
          </label>
          <input
            id="contact-full-name"
            name="fullName"
            type="text"
            autoComplete="name"
            value={values.fullName}
            onChange={update('fullName')}
            className={cn('input', errors.fullName && 'input-error')}
            placeholder="Your full name"
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? 'contact-full-name-error' : undefined}
            required
          />
          {errors.fullName ? (
            <p id="contact-full-name-error" className="field-error">
              {errors.fullName}
            </p>
          ) : null}
        </div>

        <div>
          <label className="label" htmlFor="contact-email">
            Email address <span className="text-red-500">*</span>
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={values.email}
            onChange={update('email')}
            className={cn('input', errors.email && 'input-error')}
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'contact-email-error' : undefined}
            required
          />
          {errors.email ? (
            <p id="contact-email-error" className="field-error">
              {errors.email}
            </p>
          ) : null}
        </div>

        <div>
          <label className="label" htmlFor="contact-phone">
            Telephone <span className="font-normal normal-case tracking-normal text-forest-900/40">(optional)</span>
          </label>
          <input
            id="contact-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={values.phone}
            onChange={update('phone')}
            className={cn('input', errors.phone && 'input-error')}
            placeholder="+256 …"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? 'contact-phone-error' : undefined}
          />
          {errors.phone ? (
            <p id="contact-phone-error" className="field-error">
              {errors.phone}
            </p>
          ) : null}
        </div>

        <div>
          <label className="label" htmlFor="contact-subject">
            Subject <span className="text-red-500">*</span>
          </label>
          <select
            id="contact-subject"
            name="subject"
            value={values.subject}
            onChange={update('subject')}
            className={cn('input', errors.subject && 'input-error')}
            aria-invalid={Boolean(errors.subject)}
            aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
            required
          >
            <option value="">Choose a subject</option>
            {CONTACT_SUBJECTS.map((subject) => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </select>
          {errors.subject ? (
            <p id="contact-subject-error" className="field-error">
              {errors.subject}
            </p>
          ) : null}
        </div>

        <div className="sm:col-span-2">
          <label className="label" htmlFor="contact-message">
            Your message <span className="text-red-500">*</span>
          </label>
          <textarea
            id="contact-message"
            name="message"
            rows={6}
            value={values.message}
            onChange={update('message')}
            className={cn('input resize-y', errors.message && 'input-error')}
            placeholder="Tell us how we can help. Please include the learner’s class if your enquiry is about admissions."
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? 'contact-message-error' : 'contact-message-help'}
            required
          />
          {errors.message ? (
            <p id="contact-message-error" className="field-error">
              {errors.message}
            </p>
          ) : (
            <p id="contact-message-help" className="field-help">
              Please avoid including sensitive information such as medical records in this form.
            </p>
          )}
        </div>
      </div>

      {/* Honeypot — hidden from people, available to bots. */}
      <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={update('website')}
        />
      </div>

      <div className="mt-6">
        <label htmlFor="contact-consent" className="flex cursor-pointer items-start gap-3 text-xs leading-6 text-forest-900/65">
          <input
            id="contact-consent"
            name="consent"
            type="checkbox"
            checked={values.consent}
            onChange={update('consent')}
            className={cn('check mt-1', errors.consent && 'border-red-400')}
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={errors.consent ? 'contact-consent-error' : undefined}
            required
          />
          <span>
            I confirm that Tropical High School may contact me about this enquiry using the details provided above.
          </span>
        </label>
        {errors.consent ? (
          <p id="contact-consent-error" className="field-error">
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
          {submitting ? 'Sending…' : 'Send enquiry'}
        </button>
      </div>
    </form>
  );
}
