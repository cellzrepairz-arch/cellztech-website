import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { welcomeCopy } from './welcome-copy';
import { validPhone } from '../shared/booking-rules';

type Language = keyof typeof welcomeCopy;

/** Uses the same saved request workflow as /ultra-sim; never starts a port. */
export function WelcomeUltraForm({ lang, id, onDone, onBusyChange }: { lang: Language; id: string; onDone: () => void; onBusyChange: (busy: boolean) => void }) {
  const t = welcomeCopy[lang];
  const [form, setForm] = React.useState({ name: '', phone: '', email: '', website: '' });
  const [state, setState] = React.useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [phoneInvalid, setPhoneInvalid] = React.useState(false);
  const sending = React.useRef(false);
  const successRef = React.useRef<HTMLHeadingElement>(null);
  const update = (key: keyof typeof form, value: string) => {
    if (key === 'phone') setPhoneInvalid(false);
    setForm(current => ({ ...current, [key]: value }));
  };
  React.useEffect(() => { if (state === 'saved') successRef.current?.focus(); }, [state]);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current || state === 'saved' || !event.currentTarget.checkValidity()) return;
    if (form.website) { setState('error'); return; }
    if (!validPhone(form.phone.trim())) { setPhoneInvalid(true); return; }
    sending.current = true;
    onBusyChange(true);
    setState('saving');
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 25000);
    try {
      const response = await fetch('/api/sim-request', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: controller.signal,
        body: JSON.stringify({
          name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim(),
          requestType: 'pickup', simQuantity: '1', needsActivationHelp: true,
          planInterest: 'Help switching to Ultra Mobile and keeping my number',
          request: 'ultra-switch', language: lang,
          notes: 'Customer requests help choosing a plan and transferring their current number. Contact them before any activation. Website source: december-2026-welcome; no SIM type chosen yet.',
        }),
      });
      const result = await response.json();
      if (!response.ok || result.ok !== true) throw new Error('request_not_saved');
      setState('saved');
      setForm({ name: '', phone: '', email: '', website: '' });
    } catch { setState('error'); }
    finally { window.clearTimeout(timeout); sending.current = false; onBusyChange(false); }
  }
  if (state === 'saved') return <div className="welcomeUltraSuccess" role="status">
    <CheckCircle2 size={32} aria-hidden="true" />
    <h3 ref={successRef} tabIndex={-1}>{t.received}</h3><p>{t.next}</p>
    <a href="/ultra-mobile" onClick={onDone}>{t.compare}</a>
  </div>;
  return <form className="welcomeUltraForm" onSubmit={event => void submit(event)}>
    <h3>{t.ultraTitle}</h3><p>{t.ultraIntro}</p>
    <div className="welcomeContactRow">
      <label htmlFor={`${id}-name`}>{t.name}<input id={`${id}-name`} name="name" autoComplete="name" maxLength={120} required disabled={state === 'saving'} value={form.name} onChange={event => update('name', event.target.value)} /></label>
      <label htmlFor={`${id}-phone`}>{t.phone}<input id={`${id}-phone`} name="phone" type="tel" autoComplete="tel" minLength={7} maxLength={32} required disabled={state === 'saving'} value={form.phone} onChange={event => update('phone', event.target.value)} aria-invalid={phoneInvalid || undefined} aria-describedby={phoneInvalid ? `${id}-phone-error` : undefined} /></label>
    </div>
    {phoneInvalid && <p id={`${id}-phone-error`} className="septCouponError" role="alert">{t.phoneError}</p>}
    <label htmlFor={`${id}-email`}>{t.email}<input id={`${id}-email`} name="email" type="email" autoComplete="email" maxLength={254} required disabled={state === 'saving'} value={form.email} onChange={event => update('email', event.target.value)} /></label>
    <div className="septCouponHoney" aria-hidden="true"><label htmlFor={`${id}-website`}>Website<input id={`${id}-website`} name="website" value={form.website} onChange={event => update('website', event.target.value)} autoComplete="off" tabIndex={-1} /></label></div>
    {state === 'error' && <p className="septCouponError" role="alert">{t.error} <a href="tel:7734137489">773-413-7489</a></p>}
    <button className="septCouponSubmit" type="submit" disabled={state === 'saving'} aria-busy={state === 'saving'}>{state === 'saving' ? t.sending : t.submit}</button>
    <p className="welcomeSmallPrint">{t.note}</p><p className="welcomeSmallPrint">{t.terms}</p>
  </form>;
}
