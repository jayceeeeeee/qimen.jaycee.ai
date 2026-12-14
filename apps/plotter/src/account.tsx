import { useI18n } from './i18n';
import { useEffect, useId, useState } from 'react';
import type { FormEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabase';

function confirmationUrl() {
  const { origin, pathname } = window.location;
  return origin + pathname;
}

export function useAccountSession() {
  const [session, setSession] = useState<Session | null>();
  useEffect(() => {
    if (!supabase) return;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });
    return () => subscription.unsubscribe();
  }, []);
  return session;
}

export function Account({ session }: { readonly session: Session | null | undefined }) {
  const { t } = useI18n();
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ readonly error: boolean; readonly text: string }>();

  const auth = supabase?.auth;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!auth || busy) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const credentials = { email: String(values.get('email')).trim(), password: String(values.get('password')) };
    setMessage(undefined);
    setBusy(true);
    try {
      const { data, error } = creating
        ? await auth.signUp({ ...credentials, options: { emailRedirectTo: confirmationUrl() } })
        : await auth.signInWithPassword(credentials);
      if (error) throw error;
      form.reset();
      if (creating && !data.session) {
        setMessage({ error: false, text: 'Check your email for the confirmation link.' });
      } else {
        setOpen(false);
      }
    } catch (reason) {
      setMessage({ error: true, text: reason instanceof Error ? reason.message : 'Account request failed. Try again.' });
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    if (!auth || busy) return;
    setMessage(undefined);
    setBusy(true);
    try {
      const { error } = await auth.signOut({ scope: 'local' });
      if (error) throw error;
      setCreating(false);
      setOpen(false);
    } catch (reason) {
      setMessage({ error: true, text: reason instanceof Error ? reason.message : 'Sign-out failed. Try again.' });
    } finally {
      setBusy(false);
    }
  }

  if (!auth) return null;
  return (
    <div className="account">
      <button type="button" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(!open)}>
        {t(session ? 'Account' : 'Sign in')}
      </button>
      <div className="account-panel" id={panelId} hidden={!open}>
        {session === undefined ? <p role="status">{t('Checking session…')}</p> : session ? (
          <>
            <p className="account-email">{session.user.email}</p>
            <button type="button" disabled={busy} onClick={signOut}>{t('Sign out')}</button>
          </>
        ) : (
          <form onSubmit={submit}>
            <label>
              {t('Email')}
              <input name="email" type="email" autoComplete="email" required disabled={busy} />
            </label>
            <label>
              {t('Password')}
              <input name="password" type="password" autoComplete={creating ? 'new-password' : 'current-password'} required disabled={busy} />
            </label>
            <button type="submit" disabled={busy}>{t(creating ? 'Create account' : 'Sign in')}</button>
            <button className="account-switch" type="button" disabled={busy} onClick={() => {
              setCreating(!creating);
              setMessage(undefined);
            }}>{t(creating ? 'Back to sign in' : 'Create an account')}</button>
          </form>
        )}
        {message && <p role={message.error ? 'alert' : 'status'}>{t(message.text, 'La demande a échoué. Réessayez.')}</p>}
      </div>
    </div>
  );
}
