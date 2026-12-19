import { useState, type FormEvent } from 'react';
import { Lock, ShieldCheck, ArrowRight } from 'lucide-react';
import { cmsApi, setSessionToken } from './api';

export function AuthScreen({
  needsSetup,
  usesEnvPassword,
  onAuthenticated,
}: {
  needsSetup: boolean;
  usesEnvPassword: boolean;
  onAuthenticated: () => void;
}) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (needsSetup) {
      if (password.length < 8) {
        setError('Please choose a password with at least 8 characters.');
        return;
      }
      if (password !== confirm) {
        setError('Passwords do not match.');
        return;
      }
      setSubmitting(true);
      try {
        const res = await cmsApi.setupPassword(password);
        setSessionToken(res.token);
        onAuthenticated();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Setup failed.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!password) {
      setError('Enter your admin password.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await cmsApi.login(password);
      setSessionToken(res.token);
      onAuthenticated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F6F7F9]">
      <div className="lg:col-span-5 bg-[#14161B] text-white p-8 lg:p-12 flex flex-col justify-between">
        <div>
          <img
            src="/logofile.png"
            alt="SlapTite"
            className="h-14 w-auto object-contain"
          />
          <h1 className="text-3xl font-semibold tracking-tight mt-10 text-white">
            Site Content &amp; Waitlist Manager
          </h1>
          <p className="text-sm text-neutral-400 mt-3 leading-relaxed max-w-sm">
            Edit headlines, swap photography, update launch drops, upload media assets, and manage early-access signups from one backend.
          </p>
        </div>
        <div className="pt-8 border-t border-white/10 mt-10 flex items-center justify-between text-xs text-neutral-400">
          <span>SlapTite Backend</span>
          <a href="/" className="text-white hover:text-[#E8334A] transition-colors">
            View live site &rarr;
          </a>
        </div>
      </div>

      <div className="lg:col-span-7 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md bg-white border border-neutral-200 rounded-xl p-8">
          <div className="w-10 h-10 rounded-lg bg-[#F5F2EC] flex items-center justify-center text-[#E8334A] mb-5">
            {needsSetup ? <ShieldCheck className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
          </div>
          <h2 className="text-xl font-semibold text-[#14161B]">
            {needsSetup ? 'Create your admin password' : 'Sign in to SlapTite CMS'}
          </h2>
          <p className="text-sm text-neutral-500 mt-1.5">
            {needsSetup
              ? 'First-time setup. Choose a password to lock this CMS backend so only your team can publish edits.'
              : usesEnvPassword
                ? 'Enter the CMS password configured in your server secrets.'
                : 'Enter your CMS admin password to edit the website.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="cms-password" className="text-xs font-medium text-neutral-700">
                {needsSetup ? 'New Admin Password' : 'Password'}
              </label>
              <input
                id="cms-password"
                type="password"
                autoComplete={needsSetup ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={needsSetup ? 'At least 8 characters' : 'Enter password'}
                className="w-full h-11 px-3.5 rounded-lg bg-white border border-neutral-300 text-sm text-[#14161B] focus:outline-none focus:ring-2 focus:ring-[#E8334A]/25 focus:border-[#E8334A]"
              />
            </div>

            {needsSetup ? (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="cms-password-confirm" className="text-xs font-medium text-neutral-700">
                  Confirm Password
                </label>
                <input
                  id="cms-password-confirm"
                  type="password"
                  autoComplete="new-password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full h-11 px-3.5 rounded-lg bg-white border border-neutral-300 text-sm text-[#14161B] focus:outline-none focus:ring-2 focus:ring-[#E8334A]/25 focus:border-[#E8334A]"
                />
              </div>
            ) : null}

            {error ? (
              <div
                role="alert"
                className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-[#DC2626]"
              >
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-lg bg-[#E8334A] text-white text-sm font-medium hover:bg-[#d32a40] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{submitting ? 'Please wait…' : needsSetup ? 'Set Password & Open CMS' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {needsSetup ? (
            <p className="text-xs text-neutral-400 mt-5 leading-relaxed">
              Your password is stored as a salted hash on the server. You can also override it anytime with the <span className="font-mono text-neutral-600">CMS_ADMIN_PASSWORD</span> environment secret.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
