'use client';
import { useAct, useMe } from '@/components/admin/gate';
import { db, must, useLoad } from '@/lib/admin';

export default function Team() {
  const me = useMe().toLowerCase(), { act, busy } = useAct();
  const { data, error, reload } = useLoad(async () => (await must(db.from('admins').select('*').order('added_at'))) as { email: string }[]);
  return <><div className="top"><div><h1>Team</h1><p>Everyone here can change packages and photos and see bookings and visitors.</p></div></div>
    {error && <p className="err">{error}</p>}
    <section className="panel"><ul className="people">{data?.map(({ email }) => <li key={email}><span>{email}{email === me && ' (you)'}</span>{email !== me && <button className="b danger" disabled={busy} onClick={() => { if (confirm(`Remove ${email} from the team?`)) act(async () => { await must(db.from('admins').delete().eq('email', email).select('email').single()); await reload(); }, 'Removed from the team.'); }}>Remove</button>}</li>)}</ul></section>
    <form className="panel" onSubmit={async (e) => { e.preventDefault(); const f = e.currentTarget, email = String(new FormData(f).get('email')).trim().toLowerCase(); if (await act(async () => { const { error: no } = await db.from('admins').insert({ email }); if (no) throw new Error(no.code === '23505' ? 'This person is already on the team.' : no.message); await reload(); }, 'Added. Ask them to open the dashboard and choose First time here.')) f.reset(); }}>
      <h2>Add someone</h2><label>Email address<input name="email" type="email" required /></label><p className="quiet">They then open this dashboard&apos;s address, choose &ldquo;First time here&rdquo; and make their own password.</p><button className="b main" disabled={busy}>Add to the team</button></form></>;
}
