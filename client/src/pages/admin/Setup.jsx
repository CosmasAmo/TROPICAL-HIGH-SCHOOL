import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { AlertTriangle, ArrowRight, CheckCircle2, Eye, EyeOff, Loader2, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import Logo from '../../components/common/Logo';
import { useAuth } from '../../contexts/AuthContext';
import { api, apiMessage } from '../../lib/api';

const EMPTY = { name: '', email: '', password: '', confirmPassword: '', setupToken: '' };

export default function Setup() {
  const { user, loading, setup } = useAuth();
  const navigate = useNavigate();
  const [status, setStatus] = useState({ checking: true, setupRequired: false, tokenRequired: false });
  const [form, setForm] = useState(EMPTY);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/auth/setup-status')
      .then(({ data }) => {
        setStatus({
          checking: false,
          setupRequired: Boolean(data.data?.setupRequired),
          tokenRequired: Boolean(data.data?.tokenRequired),
        });
      })
      .catch((requestError) => {
        setStatus({ checking: false, setupRequired: false, tokenRequired: false });
        setError(apiMessage(requestError, 'The setup status could not be checked.'));
      });
  }, []);

  if (!loading && user) return <Navigate to="/admin" replace />;

  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('The two passwords do not match.');
      return;
    }
    if (form.password.length < 10 || !/[A-Za-z]/.test(form.password) || !/[0-9]/.test(form.password)) {
      setError('Use at least 10 characters, including at least one letter and one number.');
      return;
    }

    setSubmitting(true);
    try {
      await setup({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        setupToken: form.setupToken.trim(),
      });
      toast.success('Administrator account created. Welcome to the school dashboard.');
      navigate('/admin', { replace: true });
    } catch (requestError) {
      const message = apiMessage(requestError, 'The administrator account could not be created.');
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!status.checking && !status.setupRequired && !user) {
    return (
      <div className="grid min-h-screen place-items-center bg-mist px-5 py-16">
        <Helmet>
          <title>Setup Complete | Tropical High School</title>
          <meta name="robots" content="noindex,nofollow" />
        </Helmet>
        <div className="w-full max-w-lg rounded-4xl border border-forest-900/10 bg-white p-8 text-center shadow-lift">
          <CheckCircle2 className="mx-auto h-10 w-10 text-forest-600" aria-hidden="true" />
          <h1 className="mt-4 text-3xl">Setup is already complete</h1>
          <p className="mt-3 text-sm leading-7 text-forest-900/60">
            An administrator account already exists for this installation. Sign in with your account to manage the website.
          </p>
          <Link to="/admin/login" className="btn-primary btn-sm mt-6">
            Go to sign in
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-mist">
      <Helmet>
        <title>Initial Setup | Tropical High School</title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>

      <div className="border-b border-forest-900/10 bg-white/80 backdrop-blur">
        <div className="container-page flex h-20 items-center justify-between">
          <Logo />
          <Link to="/admin/login" className="text-xs font-semibold text-forest-700 hover:text-forest-950">
            Administrator sign in
          </Link>
        </div>
      </div>

      <div className="container-page grid gap-10 py-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:py-20">
        <div>
          <p className="eyebrow">First-time setup</p>
          <h1 className="mt-4 text-4xl leading-[1.06] sm:text-5xl">Create the first administrator account.</h1>
          <p className="mt-5 text-sm leading-7 text-forest-900/60">
            This page is only available while no administrator account exists. The first account is a super administrator with full
            access to the website, settings and other administrator accounts.
          </p>

          <div className="mt-8 space-y-4">
            {[
              'Choose a strong password of at least 10 characters, including a letter and a number.',
              'Keep the super administrator account for the school’s most trusted manager.',
              'Additional administrators and editors can be created from the dashboard afterwards.',
            ].map((item) => (
              <p key={item} className="flex items-start gap-3 text-sm leading-7 text-forest-900/65">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-forest-600" aria-hidden="true" />
                {item}
              </p>
            ))}
          </div>

          {error ? (
            <p className="mt-8 flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-800" role="alert">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {error}
            </p>
          ) : null}
        </div>

        <div className="rounded-4xl border border-forest-900/10 bg-white p-6 shadow-soft sm:p-8">
          <form onSubmit={submit} className="space-y-5" noValidate>
            <div>
              <label htmlFor="setup-name" className="label">
                Your full name
              </label>
              <input id="setup-name" className="input" value={form.name} onChange={update('name')} autoComplete="name" required />
            </div>

            <div>
              <label htmlFor="setup-email" className="label">
                Email address
              </label>
              <input
                id="setup-email"
                type="email"
                className="input"
                value={form.email}
                onChange={update('email')}
                autoComplete="email"
                required
              />
              <p className="field-help">This becomes your sign-in address.</p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="setup-password" className="label">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="setup-password"
                    type={showPassword ? 'text' : 'password'}
                    className="input pr-11"
                    value={form.password}
                    onChange={update('password')}
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-forest-900/40 hover:bg-forest-50 hover:text-forest-900"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                  </button>
                </div>
              </div>
              <div>
                <label htmlFor="setup-confirm" className="label">
                  Confirm password
                </label>
                <input
                  id="setup-confirm"
                  type={showPassword ? 'text' : 'password'}
                  className="input"
                  value={form.confirmPassword}
                  onChange={update('confirmPassword')}
                  autoComplete="new-password"
                  required
                />
              </div>
            </div>

            {status.tokenRequired ? (
              <div>
                <label htmlFor="setup-token" className="label">
                  One-time setup token
                </label>
                <input
                  id="setup-token"
                  className="input font-mono text-xs"
                  value={form.setupToken}
                  onChange={update('setupToken')}
                  autoComplete="off"
                  required
                />
                <p className="field-help">
                  This token is stored in the server environment as <code>ADMIN_SETUP_TOKEN</code>.
                </p>
              </div>
            ) : null}

            <div className="flex items-start gap-2.5 rounded-2xl border border-forest-900/10 bg-forest-50/60 px-4 py-3 text-[0.72rem] leading-5 text-forest-900/60">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" aria-hidden="true" />
              Create this account only on the official school server. Once it exists, this setup page can no longer be used.
            </div>

            <button type="submit" className="btn-primary w-full" disabled={submitting || status.checking}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
              Create administrator account
              {!submitting ? <ArrowRight className="h-4 w-4" aria-hidden="true" /> : null}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
