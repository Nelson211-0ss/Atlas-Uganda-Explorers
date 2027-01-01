'use client';
import type { Session } from '@supabase/supabase-js';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { db } from '@/lib/admin';
import { staffKey } from '@/lib/track';

const Toast = createContext<(text: string, bad?: boolean) => void>(() => {});
export const useToast = () => useContext(Toast);
const Me = createContext('');
export const useMe = () => useContext(Me);
/** Runs a change, shows the result, and says whether it worked. */
export function useAct() {
  const say = useToast(), [busy, setBusy] = useState(false);
  const act = async (work: () => Promise<unknown>, done?: string) => {
    setBusy(true);
    try { await work(); if (done) say(done); return true; } catch (e) { say((e as Error).message, true); return false; } finally { setBusy(false); }
  };
  return { act, busy };
}

const links = [['/admin', 'Overview'], ['/admin/bookings', 'Bookings'], ['/admin/packages', 'Packages'], ['/admin/photos', 'Photos'], ['/admin/team', 'Team']];

export function Gate({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(), [allowed, setAllowed] = useState<boolean | 'error'>(), [recover, setRecover] = useState(false);
  const [toast, setToast] = useState<{ text: string; bad?: boolean }>(), timer = useRef(0), path = usePathname(), [fresh, setFresh] = useState(0);
  const say = (text: string, bad?: boolean) => { setToast({ text, bad }); clearTimeout(timer.current); timer.current = window.setTimeout(() => setToast(undefined), bad ? 9000 : 4000); };

  useEffect(() => {
    db.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = db.auth.onAuthStateChange((event, s) => { setSession(s); if (event === 'PASSWORD_RECOVERY') setRecover(true); });
    return () => data.subscription.unsubscribe();
  }, []);
  const user = session?.user.id;
  useEffect(() => {
    setAllowed(undefined);
    if (user) db.rpc('is_admin').then(({ data, error }) => { setAllowed(error ? 'error' : !!data); if (data) localStorage.setItem(staffKey, '1'); });
  }, [user]);
  // The number of new bookings beside the menu item, checked again on each page and whenever the window is looked at
  useEffect(() => {
    if (allowed !== true) return;
    const count = () => { if (!document.hidden) db.from('bookings').select('id', { count: 'exact', head: true }).eq('status', 'new').then(({ count: n }) => setFresh(n ?? 0)); };
    count();
    const t = setInterval(count, 60000);
    document.addEventListener('visibilitychange', count);
    addEventListener('bookings-changed', count);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', count); removeEventListener('bookings-changed', count); };
  }, [allowed, path]);

  let page;
  if (session === undefined || (session && allowed === undefined)) page = <p className="wait" role="status">Opening the dashboard…</p>;
  else if (recover) page = <NewPassword done={() => { setRecover(false); say('Your new password is saved.'); }} />;
  else if (!session) page = <SignIn />;
  else if (allowed !== true) page = (
    <main className="door"><div className="panel"><h1>{allowed === 'error' ? 'Could not check your access' : 'No access yet'}</h1>
      <p>{allowed === 'error' ? 'Check your connection and reload the page.' : <>{session.user.email} is signed in but is not on the team list. Ask someone who uses this dashboard to add it under Team.</>}</p>
      <button className="b" onClick={() => db.auth.signOut()}>Sign out</button></div></main>
  );
  else page = (
    <Me.Provider value={session.user.email ?? ''}>
      <header className="bar"><Link href="/admin" className="brand"><img src="/images/logo.webp" width={904} height={323} alt="Atlas Uganda Explorers dashboard" /></Link>
        <nav aria-label="Dashboard">{links.map(([u, t]) => <Link key={u} href={u} aria-current={(u === '/admin' ? path === u : path.startsWith(u)) ? 'page' : undefined}>{t}{t === 'Bookings' && fresh > 0 && <span className="count" aria-label={`${fresh} new`}>{fresh}</span>}</Link>)}</nav>
        <div className="side"><a href="/" target="_blank">View website</a><button onClick={() => db.auth.signOut()}>Sign out</button></div></header>
      <main className="page">{children}</main>
    </Me.Provider>
  );
  return <Toast.Provider value={say}>{page}<div className={`toast${toast?.bad ? ' bad' : ''}`} role="status">{toast && <p>{toast.text}</p>}</div></Toast.Provider>;
}

function SignIn() {
  const [mode, setMode] = useState<'in' | 'new' | 'forgot'>('in'), [note, setNote] = useState(''), { act, busy } = useAct();
  const back = () => `${location.origin}/admin`;
  const go = (m: typeof mode) => { setMode(m); setNote(''); };
  return (
    <main className="door"><form className="panel" onSubmit={(e) => {
      e.preventDefault();
      const d = new FormData(e.currentTarget), email = String(d.get('email')).trim(), password = String(d.get('password') ?? '');
      act(async () => {
        const { data, error } = mode === 'in' ? await db.auth.signInWithPassword({ email, password })
          : mode === 'new' ? await db.auth.signUp({ email, password, options: { emailRedirectTo: back() } })
          : await db.auth.resetPasswordForEmail(email, { redirectTo: back() });
        if (error) throw new Error(error.message);
        if (mode !== 'in' && !('session' in data && data.session)) setNote(mode === 'new' ? 'Check your email and open the link to finish.' : 'If that address has an account, a link to set a new password is on its way.');
      });
    }}>
      <img src="/images/logo.webp" width={904} height={323} alt="Atlas Uganda Explorers" />
      <h1>{mode === 'in' ? 'Sign in' : mode === 'new' ? 'Create your password' : 'Reset your password'}</h1>
      {mode === 'new' && <p>Use the email address that was added to the team.</p>}
      <label>Email<input name="email" type="email" autoComplete="username" required /></label>
      {mode !== 'forgot' && <label>Password<input name="password" type="password" autoComplete={mode === 'in' ? 'current-password' : 'new-password'} minLength={mode === 'in' ? undefined : 10} required />{mode === 'new' && <small>At least 10 characters</small>}</label>}
      <button className="b main" disabled={busy}>{busy ? 'One moment…' : mode === 'in' ? 'Sign in' : mode === 'new' ? 'Create account' : 'Send the link'}</button>
      {note && <p role="status" className="ok">{note}</p>}
      <div className="alt">{mode === 'in' ? <><button type="button" onClick={() => go('new')}>First time here</button><button type="button" onClick={() => go('forgot')}>Forgot password</button></> : <button type="button" onClick={() => go('in')}>Back to sign in</button>}</div>
    </form></main>
  );
}

function NewPassword({ done }: { done: () => void }) {
  const { act, busy } = useAct();
  return <main className="door"><form className="panel" onSubmit={async (e) => {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get('password'));
    if (await act(async () => { const { error } = await db.auth.updateUser({ password }); if (error) throw new Error(error.message); })) done();
  }}><h1>Choose a new password</h1><label>New password<input name="password" type="password" autoComplete="new-password" minLength={10} required /><small>At least 10 characters</small></label><button className="b main" disabled={busy}>Save password</button></form></main>;
}
