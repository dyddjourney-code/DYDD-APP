"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { appearancePalettes, type Appearance } from '@/lib/profile/appearance';
import { useAppearance } from './appearance-provider';
export function ProfileAppearance({ preview = false }: { preview?: boolean }) {
  const { appearance, apply } = useAppearance();
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [message, setMessage] = useState('');
  const router = useRouter();
  async function choose(value: Appearance) {
    if (busy) return;
    setError(''); setMessage('');
    if (preview) { apply(value); setMessage('Preview only. Sign in to save an appearance to your own account.'); return; }
    setBusy(true);
    try {
      const response = await fetch('/api/profile/appearance', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ appearance: value }) });
      const body = await response.json();
      if (!response.ok) throw Error(body.error || 'Your appearance was not saved. Please try again.');
      apply(value); setMessage('Appearance saved to your account.'); router.refresh();
    } catch (err) { setError(err instanceof Error ? err.message : 'Your appearance was not saved. Please try again.'); }
    finally { setBusy(false); }
  }
  return <details className="profile-appearance profile-account-section" aria-labelledby="appearance-title" aria-busy={busy}>
    <summary><span><small>Your preferred look</small><strong id="appearance-title">Appearance</strong></span><span className="profile-disclosure-mark" aria-hidden="true">+</span></summary>
    <div className="profile-account-body"><p>This color scheme applies to all trails (courses), the Memory tool, the Gathering tool, and this Profile view. {preview ? 'Preview these looks without changing an account.' : 'Your saved choice follows your account across devices.'}</p>
    <fieldset disabled={busy}><legend>Choose an appearance</legend><div className="appearance-options">{appearancePalettes.map(p => <button type="button" key={p.id} aria-pressed={appearance === p.id} onClick={() => void choose(p.id)} className="appearance-option" data-appearance-option={p.id}>
      <span className="appearance-miniature" aria-hidden="true" style={{ background: p.surface, color: p.text, borderColor: p.line }}><span style={{ background: p.card, color: p.cardtext }}>DYDD · Trails</span><span>One faithful step.</span><span style={{ background: p.panel, color: p.quiet }}>Your journey, in view.</span><i style={{ background: p.accent }} /></span>
      <strong>{p.name}{p.id === 'fieldnotes' ? ' · Default' : ''}</strong><small>{p.detail}</small><span className="appearance-selected">{appearance === p.id ? 'Selected' : 'Choose'}</span>
    </button>)}</div></fieldset>
    <p className="appearance-status" role="status" aria-live="polite">{busy ? 'Saving your appearance…' : message}</p>{error && <p role="alert">{error} Your previous appearance is unchanged.</p>}
    <p className="appearance-footnote">Artwork, badges and assessment colors keep their original meaning.</p>
    </div>
  </details>;
}
