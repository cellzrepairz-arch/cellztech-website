import { storeDirections } from './store-map';
import { localizedPath } from './site-language';
export { HomePage } from './Storefront';
import { shop } from './shop-copy';
import { useCampaign } from './useCampaign';
import { UltraPromotions, spotlight, promoDeadline } from './UltraSpotlight';
import React, { useState } from 'react';
import { AutumnLeaf } from './SeasonDetails';
import { ArrowDown, SmartphoneNfc, ArrowRight, BatteryCharging, CheckCircle2, ChevronDown, Globe2, MapPin, Phone, ShieldCheck, Smartphone, Users, Wifi, Wrench, Camera, Plug, MessageCircle, ShoppingBag } from 'lucide-react';
import { siteCopy, type SiteLanguage, type SiteCopy } from './site-copy';
import { familyTotals, holidayPlans, monthly25Plans, money, offerHref, periodLabel } from './ultra-offers';

function track(name: string, lang: SiteLanguage) {
  if (typeof window === 'undefined') return;
  void fetch('/api/track-visit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true, body: JSON.stringify({ path: `/event/${name}`, page: name, language: lang, referrer: window.location.origin + window.location.pathname }) }).catch(() => undefined);
}
function Cta({ href, children, secondary = false, event = 'ultra_offer_inquiry', lang }: { href: string; children: React.ReactNode; secondary?: boolean; event?: string; lang: SiteLanguage }) {
  return <a className={`oct-button${secondary ? ' oct-button-secondary' : ''}`} href={localizedPath(href,lang)} onClick={() => track(event, lang)}>{children}<ArrowRight size={17} aria-hidden="true" /></a>;
}
function SectionHeading({ label, title, text, seasonal = false }: { label?: string; title: string; text?: string; seasonal?: boolean }) {
  return <div className="oct-section-heading">{label && <span className={`oct-eyebrow${seasonal ? ' oct-season-label' : ''}`}>{seasonal && <AutumnLeaf />}{label}</span>}<h2>{title}</h2>{text && <p>{text}</p>}</div>;
}
function Eligibility({ children, t }: { children: React.ReactNode; t: SiteCopy }) {
  return <details className="oct-terms"><summary>{t.ui.terms}<ChevronDown size={18} aria-hidden="true" /></summary><div>{children}</div></details>;
}
function ContactBlock({ lang }: { lang: SiteLanguage }) {
  const t = siteCopy[lang];
  return <section className="oct-contact" aria-labelledby="oct-contact-title"><div className="oct-container oct-contact-grid"><div><span className="oct-eyebrow">CELLZ REPAIRZ / CELLZTECH</span><h2 id="oct-contact-title">{t.contact.title}</h2><p>{t.contact.intro}</p><div className="oct-actions"><Cta href="tel:7734137489" lang={lang} event="ultra_call_click">773-413-7489</Cta><Cta href={storeDirections} lang={lang} secondary event="ultra_directions_click">{t.ui.directions}</Cta></div></div><address><MapPin size={25} aria-hidden="true" /><strong>3412 N Harlem Ave, STE A</strong><span>Chicago, IL 60634</span><span>{t.contact.hours}</span><a href={localizedPath('/contact',lang)}>{t.ui.contactDetails} <ArrowRight size={15} /></a></address></div></section>;
}
function Faq({ lang, active }: { lang: SiteLanguage; active: boolean }) {
  const t = siteCopy[lang];
  const items = active ? t.faq : [t.faq[2],t.faq[5]];
  return <section className="oct-section oct-faq"><div className="oct-container oct-faq-grid"><SectionHeading label={t.ui.faqLabel} title={t.ui.faq} /><div>{items.map(x => <details key={x.q}><summary>{x.q}<ChevronDown size={18} aria-hidden="true" /></summary><p>{x.a}</p></details>)}</div></div></section>;
}
function Transfer({ lang }: { lang: SiteLanguage }) {
  const t = siteCopy[lang];
  return <section className="oct-section oct-transfer" id="switch"><div className="oct-container"><SectionHeading label={t.transfer.badge} title={t.transfer.title} text={t.transfer.intro} /><ol>{t.transfer.steps.map((x,i) => <li key={x}><span>{String(i+1).padStart(2,'0')}</span><h3>{x}</h3></li>)}</ol><div className="oct-transfer-bottom"><p><ShieldCheck size={19} aria-hidden="true" />{t.transfer.warning}</p><Cta href={offerHref('switch')} lang={lang}>{t.transfer.cta}</Cta></div></div></section>;
}
export function UltraPage({ lang }: { lang: SiteLanguage }) {
  const t = siteCopy[lang];
  const [selected, setSelected] = useState(0);
  const [period, setPeriod] = useState(0);
  const [lines, setLines] = useState(4);
  const plan = holidayPlans[selected];
  const monthly = monthly25Plans[period];
  const {activation: active, renewal: renewalActive, offers} = useCampaign();
  // Dated promotions are intentionally absent from the static HTML. Resolve a
  // shared link after React has rendered the correct Chicago day's offers.
  React.useEffect(()=>{
    const anchor=window.location.hash.slice(1);
    if(!anchor.startsWith('promo-') && !['offers','renewal'].includes(anchor))return;
    const frame=window.requestAnimationFrame(()=>{
      document.getElementById(anchor)?.scrollIntoView({block:'start',behavior:'instant'});
    });
    return ()=>window.cancelAnimationFrame(frame);
  },[]);
  const c=shop[lang];
  const featured=offers[0];
  return <main className="oct-page oct-ultra-page nov-modern" id="main-content" data-ultra-mode={active?'holiday':'standard'}>
    {active ? <><section className="oct-ultra-hero"><div className="oct-container oct-ultra-grid"><div className="nov-ultra-copy"><img className="oct-ultra-logo" src="/october/ultra-logo-white.png" width="140" height="80" alt="Ultra Mobile"/><span className="oct-eyebrow oct-season-label"><AutumnLeaf />{t.ui.season}</span><h1>{t.holiday.title}<span>{t.holiday.accent}</span></h1><p className="oct-lede">{t.holiday.intro}</p><div className="oct-actions"><Cta href="#holiday" lang={lang}>{t.ui.allPlans}</Cta><Cta href="tel:7734137489" lang={lang} secondary event="ultra_call_click">{t.ui.call}</Cta></div><p className="oct-ultra-hero-note">{t.ui.newCustomer} · {t.ui.offerEnds}</p></div><div className="oct-plan-preview"><div className="oct-plan-top"><span>{t.holiday.badge}</span><Wifi size={22}/></div><h2>{t.ui.choose}</h2><div className="oct-plan-chips" role="group" aria-label={t.ui.choose}>{holidayPlans.map((p,i)=><button key={p.id} type="button" className={selected===i?'is-active':''} aria-pressed={selected===i} onClick={()=>setSelected(i)}>{p.name}</button>)}</div><div className="oct-preview-price" aria-live="polite"><strong>{money(plan.monthly)}<small>{t.ui.perMonth}</small></strong><span>{t.ui.equivalent}</span><p><b>{money(plan.total)}</b> {t.ui.upfront} · {periodLabel(12,lang)}</p></div><div className="oct-mini-renewal"><span>{t.ui.standard}</span><b>{money(plan.standard)}</b></div><p className="oct-fine-print">{t.ui.newCustomer}. {t.ui.tax} {t.ui.priceNote}</p>{active?<Cta href={offerHref('holiday',plan.id)} lang={lang}>{t.ui.ask}</Cta>:<p>{t.ui.expired}</p>}</div></div></section>
    <nav className="oct-subnav" aria-label={t.ui.compare}><div className="oct-container">{[['holiday',t.holiday.badge],['monthly','25GB'],['family',t.family.badge],['renewal',t.renewal.badge],['roaming','Go Roam'],['ultra-faq',t.ui.faqLabel]].map(([id,label])=><a key={id} href={`#${id}`}>{label}</a>)}</div></nav>
    <section className="oct-section" id="holiday"><div className="oct-container"><SectionHeading label={t.ui.newCustomer} title={t.holiday.subtitle} text={t.holiday.description}/><div className="oct-price-table" role="region" aria-label={t.holiday.subtitle} tabIndex={0}><table><thead><tr><th scope="col">{t.ui.plan}</th><th scope="col">{t.ui.equivalent}</th><th scope="col">{t.ui.total}<small>{t.ui.upfront}</small></th><th scope="col">{t.ui.standard}</th><th scope="col"><span className="oct-sr-only">{t.ui.ask}</span></th></tr></thead><tbody>{holidayPlans.map(p=><tr key={p.id}><th scope="row">{p.name}</th><td><span className="oct-mobile-label">{t.ui.equivalent}</span><strong>{money(p.monthly)}</strong>{t.ui.perMonth}</td><td className="oct-table-total"><span className="oct-mobile-label">{t.ui.total}</span><b>{money(p.total)}</b><small>{t.ui.upfront}</small></td><td><span className="oct-mobile-label">{t.ui.standard}</span>{money(p.standard)}</td><td><a href={localizedPath(active?offerHref('holiday',p.id):'tel:7734137489',lang)} aria-label={`${t.ui.ask}: ${p.name}`}>{t.ui.ask}<ArrowRight size={16}/></a></td></tr>)}</tbody></table></div><p className="oct-fine-print">{t.ui.tax} {t.holiday.after} {t.ui.offerEnds}</p><div className="oct-included"><h3>{t.ui.included}</h3><ul>{t.holiday.features.map(x=><li key={x}><CheckCircle2 size={18}/>{x}</li>)}</ul></div><Eligibility t={t}><p>{t.holiday.eligibility}</p><p>{t.holiday.network}</p><p>{t.ui.noPayment}</p></Eligibility></div></section>
    <section className="oct-section oct-monthly" id="monthly"><div className="oct-container oct-dual"><div><SectionHeading label={t.monthly.badge} title={t.monthly.title} text={t.monthly.intro}/><ul className="oct-checklist">{t.monthly.features.map(x=><li key={x}><CheckCircle2 size={18}/>{x}</li>)}</ul><p className="oct-note">{t.monthly.separate}</p></div><div className="oct-monthly-card"><h3>{t.monthly.duration}</h3><div className="oct-duration-grid" role="group" aria-label={t.monthly.duration}>{monthly25Plans.map((p,i)=><button key={p.duration} type="button" onClick={()=>setPeriod(i)} className={period===i?'is-active':''} aria-pressed={period===i}>{periodLabel(p.duration,lang)}</button>)}</div><div className="oct-monthly-price" aria-live="polite"><strong>{money(monthly.monthly)}<small>{t.ui.perMonth}</small></strong><p><b>{money(monthly.total)}</b> {t.ui.upfront} · {periodLabel(monthly.duration,lang)}</p></div><p>{t.monthly.help}</p>{active?<Cta href={offerHref('25gb',undefined,monthly.duration)} lang={lang}>{t.ui.ask}</Cta>:<p>{t.ui.expired}</p>}<p className="oct-fine-print">{t.ui.newCustomer}. {t.ui.tax} {t.ui.offerEnds}</p></div><div className="oct-dual-full"><Eligibility t={t}><p>{t.monthly.rule}</p><p>{t.monthly.auto}</p></Eligibility></div></div></section>
    <section className="oct-section" id="family"><div className="oct-container oct-dual"><div className="oct-family-visual"><div className="oct-family-visual-copy"><span>{t.family.badge}</span><strong>$100<small>{t.ui.perMonth}</small></strong><p>{t.family.totalLabel}</p></div><img src="/october/family-devices.webp" alt={t.family.features[0]} width="461" height="379" loading="lazy"/><small>{t.ui.priceNote}</small></div><div><SectionHeading label={t.family.badge} title={t.family.title} text={t.family.intro}/><div className="oct-family-controls"><label htmlFor="oct-lines">{t.family.lineCount}</label><select id="oct-lines" value={lines} onChange={e=>setLines(Number(e.target.value))}>{[1,2,3,4].map(n=><option key={n} value={n}>{n}</option>)}</select><div aria-live="polite"><strong>{money(familyTotals[lines-1])}<small>{t.ui.perMonth}</small></strong><span>{t.family.priceFor}</span></div></div><div className="oct-line-breakdown">{[49,24,12,15].slice(0,lines).map((n,i)=><div key={i}><span>{t.family.lineLabels[i]}</span><b>{money(n)}</b></div>)}</div><Cta href={offerHref('family', undefined, undefined, lines)} lang={lang}>{t.ui.check}</Cta><p className="oct-fine-print">{t.family.terms}</p></div><div className="oct-dual-full"><Eligibility t={t}><p>{t.family.eligibility}</p></Eligibility></div></div></section>
    </> : <section className="ctUltra"><div className="ctWrap">
      <div><img width="122" height="70" src="/october/ultra-logo-white.png" alt="Ultra Mobile"/>
      {featured && <span className="ctHeroDeadline">{promoDeadline(featured,lang)}</span>}
      <h1>{featured?.copy[lang].title||c.ultra}</h1><p>{featured?.copy[lang].details||c.ultraBody}</p>
      <div className="ctActions">
        {featured ? <a className="ctAction" href="#offers">{t.ui.compare}<ArrowDown size={17}/></a> :
          <a className="ctAction" href={localizedPath('/ultra-sim?offer=help',lang)}>{c.ultraHelp}<ArrowRight size={18}/></a>}
        {renewalActive&&<a className="ctLink" href="#renewal">{spotlight[lang].renewal}<ArrowDown size={17}/></a>}
      </div></div>
      <div className="ctSimPanel"><SmartphoneNfc aria-hidden="true" size={38} strokeWidth={1.45}/><h2>{c.sim}</h2><p>{c.simBody}</p>{featured ? <a className="ctLink ctSimHelp" href={localizedPath('/ultra-sim?offer=help',lang)}>{c.ultraHelp}<ArrowRight size={17}/></a> : <p>{c.price}</p>}
      <a className="ctLink" href="tel:7734137489"><Phone size={17}/>773-413-7489</a></div>
    </div></section>}
    <UltraPromotions lang={lang} offers={offers}/>
    {renewalActive && <section className="oct-section oct-renewal" id="renewal"><div className="oct-container"><SectionHeading label={t.renewal.badge} title={t.renewal.title} text={t.renewal.intro}/><div className="oct-renewal-prices">{holidayPlans.map(p=><div key={p.id}><span>{p.name}</span><strong>{money(p.renewal)}</strong><small>{periodLabel(12,lang)}</small></div>)}</div><p className="oct-fine-print">{t.renewal.total}. {t.ui.tax}</p><p className="oct-renewal-rule">{t.renewal.rule}</p><Cta href={renewalActive?offerHref('renewal'):'tel:7734137489'} lang={lang} secondary>{t.renewal.cta}</Cta></div></section>}
    <section className="oct-section oct-roam" id="roaming"><div className="oct-container oct-dual"><div><SectionHeading label={t.roam.badge} title={t.roam.title} text={t.roam.body}/><p>{t.roam.note}</p><Cta href={offerHref('roaming')} lang={lang}>{t.roam.cta}</Cta><a className="oct-text-link" href="https://www.ultramobile.com/blog/how-to-use-your-phone-abroad-with-the-go-roam-world-pass/" target="_blank" rel="noopener noreferrer">{t.roam.detail}<ArrowRight size={16}/></a></div><div className="oct-roam-pass"><img className="oct-roam-mark" src="/october/ultra-logo-white.png" width="105" height="59" alt="Ultra Mobile" loading="lazy"/><Globe2 size={42} strokeWidth={1.2}/><h3>Go Roam<br/>World Pass</h3><p>{t.roam.services}</p><img className="oct-roam-map" src="/october/roam-globe.webp" alt="" aria-hidden="true" width="1250" height="358" loading="lazy"/></div></div></section>
    <Transfer lang={lang}/><div id="ultra-faq"><Faq lang={lang} active={active}/></div><ContactBlock lang={lang}/><div className="oct-container oct-legal">{t.contact.independent}</div>
  </main>;
}