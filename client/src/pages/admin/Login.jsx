import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, Eye, EyeOff, Loader2, LockKeyhole, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import Logo from '../../components/common/Logo';
import SmartImage from '../../components/common/SmartImage';
import { useAuth } from '../../contexts/AuthContext';
import { api, apiMessage } from '../../lib/api';

export default function Login() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [setupRequired, setSetupRequired] = useState(false);

  useEffect(() => {
    api
      .get('/auth/setup-status')
      .then(({ data }) => setSetupRequired(Boolean(data.data?.setupRequired)))
      .catch(() => {});
  }, []);

  if (!loading && user) {
    return <Navigate to={location.state?.from || '/admin'} replace />;
  }

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await login(form.email.trim(), form.password);
      navigate(location.state?.from || '/admin', { replace: true });
    } catch (requestError) {
      const message = apiMessage(requestError, 'Sign-in failed. Please check your details and try again.');
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-mist lg:grid-cols-[1.05fr_0.95fr]">
      <Helmet>
        <title>Administrator Sign In | Tropical High School</title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>

      <div className="relative isolate hidden overflow-hidden bg-forest-950 text-cream lg:block">
        <SmartImage
          src="/uploads/school/campus-3.webp"
          alt="Tropical High School campus"
          className="absolute inset-0 h-full w-full"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-950/80 to-forest-950/35" aria-hidden="true" />
        <div className="pattern-grain pointer-events-none absolute inset-0 opacity-[0.07]" aria-hidden="true" />
        <div className="relative flex h-full flex-col justify-between p-10 xl:p-14">
          <Logo light />
          <div className="max-w-lg">
            <p className="eyebrow eyebrow-light">School administration</p>
            <h1 className="mt-5 text-4xl leading-[1.08] text-cream xl:text-5xl">
              The quiet work behind a thriving school.
            </h1>
            <p className="mt-5 text-sm leading-7 text-cream/60">
              Manage the website, admissions enquiries, news, events and school information from one secure place. Every change is
              logged so the school always knows who published what.
            </p>
            <div className="mt-8 flex flex-wrap gap-3 text-[0.68rem] font-medium uppercase tracking-[0.12em] text-cream/50">
              <span className="rounded-full border border-cream/15 px-3 py-2">Role-based access</span>
              <span className="rounded-full border border-cream/15 px-3 py-2">Activity log</span>
              <span className="rounded-full border border-cream/15 px-3 py-2">Secure sessions</span>
            </div>
          </div>
          <p className="text-xs leading-6 text-cream/35">
            “In God We Trust” · Where dreams are made real
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <div className="lg:hidden">
            <Logo />
          </div>

          <div className="mt-10 lg:mt-0">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-forest-800 text-cream">
              <LockKeyhole className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-3xl leading-tight">Administrator sign in</h2>
            <p className="mt-2 text-sm leading-6 text-forest-900/55">
              Enter the details for your school administration account.
            </p>
          </div>

          <form onSubmit={submit} className="mt-8 space-y-5" noValidate>
            {error ? (
              <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-800" role="alert">
                {error}
              </p>
            ) : null}

            <div>
              <label htmlFor="login-email" className="label">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="username"
                required
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                className="input"
                placeholder="name@tropicalhighschoolidudi.ac.ug"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="login-password" className="label">
                  Password
                </label>
                <Link to="/contact" className="mb-2 text-[0.68rem] font-semibold text-forest-700 hover:text-forest-950">
                  Forgot your password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={form.password}
                  onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                  className="input pr-12"
                  placeholder="Your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-forest-900/40 transition hover:bg-forest-50 hover:text-forest-900"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn-primary w-full" disabled={submitting}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
              Sign in securely
              {!submitting ? <ArrowRight className="h-4 w-4" aria-hidden="true" /> : null}
            </button>
          </form>

          <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-forest-900/10 bg-white/60 px-4 py-3 text-[0.7rem] leading-5 text-forest-900/50">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" aria-hidden="true" />
            <span>
              For security, sign-in attempts are rate limited. If you have lost your password, ask a super administrator to reset it
              from the administrator accounts page.
            </span>
          </div>

          {setupRequired ? (
            <p className="mt-6 rounded-2xl border border-gold-400/40 bg-gold-50/60 px-4 py-3 text-xs leading-6 text-forest-900/65">
              No administrator account exists yet.{' '}
              <Link to="/admin/setup" className="font-semibold text-forest-800 underline decoration-gold-400 decoration-2 underline-offset-4">
                Run the initial setup
              </Link>
              .
            </p>
          ) : null}

          <p className="mt-8 text-center text-xs text-forest-900/40">
            <Link to="/" className="font-medium text-forest-700 hover:text-forest-950">
              Return to the public website
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
