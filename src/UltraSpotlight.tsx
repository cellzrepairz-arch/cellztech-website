import React from 'react';
import { ArrowRight, Sparkle } from 'lucide-react';
import { familyTotals, money, periodLabel } from './ultra-offers';
import type { UltraPromo } from '../shared/ultra-schedule';
import { siteCopy, type SiteLanguage } from './site-copy';
import { localizedPath } from './site-language';

export const spotlight = {
  en:{
    term:'Term',due:'Upfront',newLines:'How many new lines do you need?',
    greeting:'Happy New Year, Chicago!',title:'Keep your phone and your number.',
    body:'We’ll help you choose an Ultra Mobile prepaid plan and transfer your number.',
    more:'Explore Ultra Mobile',offers:'Current Ultra Mobile offers',through:'Through',
    renewal:'Check renewal eligibility',unavailable:'This offer is unavailable. Ask us about current plans below.'
  },
  pl:{
    term:'Okres',due:'Z góry',newLines:'Ile nowych linii potrzebujesz?',
    greeting:'Szczęśliwego Nowego Roku, Chicago!',title:'Zachowaj swój telefon i numer.',
    body:'Pomożemy Ci wybrać plan na kartę w Ultra Mobile i przenieść numer.',
    more:'Poznaj Ultra Mobile',offers:'Aktualne promocje Ultra Mobile',through:'Do',
    renewal:'Sprawdź warunki odnowienia',unavailable:'Ta oferta jest niedostępna. Zapytaj nas poniżej o aktualne plany.'
  },
  es:{
    term:'Plazo',due:'Pago inicial',newLines:'¿Cuántas líneas nuevas necesitas?',
    greeting:'¡Feliz Año Nuevo, Chicago!',title:'Conserva tu teléfono y tu número.',
    body:'Te ayudamos a elegir un plan prepagado de Ultra Mobile y a transferir tu número.',
    more:'Conoce Ultra Mobile',offers:'Ofertas vigentes de Ultra Mobile',through:'Hasta el',
    renewal:'Ver requisitos de renovación',unavailable:'Esta oferta no está disponible. Pregúntanos por los planes actuales.'
  },
  uk:{
    term:'Строк',due:'Наперед',newLines:'Скільки нових ліній вам потрібно?',
    greeting:'З Новим роком, Чикаго!',title:'Залиште свій телефон і номер.',
    body:'Допоможемо обрати передплачений тариф Ultra Mobile і перенести ваш номер.',
    more:'Про Ultra Mobile',offers:'Актуальні пропозиції Ultra Mobile',through:'До',
    renewal:'Умови поновлення',unavailable:'Ця пропозиція недоступна. Запитайте нас про чинні тарифи нижче.'
  }
};
type Props={lang:SiteLanguage};
export const promoKey=(o:UltraPromo)=>'promo-'+o.id;
export function promoDeadline(o:UltraPromo,lang:SiteLanguage) {
  // A date-only string must stay on the same calendar day in every visitor's time zone.
  const date=new Date(o.endsOn+'T00:00:00Z').toLocaleDateString(lang==='en'?'en-US':lang,{
    timeZone:'UTC',day:'numeric',month:'long',year:'numeric'
  });
  return spotlight[lang].through+' '+date;
}

export function UltraStrip({lang,offer}:{offer?:UltraPromo}&Props) {
  const c=spotlight[lang],copy=offer?.copy[lang];
  return <section className="ctUltraStrip" aria-labelledby="ct-ultra-feature">
    <div className="ctWrap">
      <img src="/october/ultra-logo-white.png" width="95" height="54" alt="Ultra Mobile"/>
      <div>
        {offer&&<span>{promoDeadline(offer,lang)}</span>}
        <h2 id="ct-ultra-feature">{copy?.title||c.title}</h2>
        <p>{copy?.details||c.body}</p>
      </div>
      <a className="ctAction" href={localizedPath('/ultra-mobile'+(offer?'#'+promoKey(offer):''),lang)}>
        {offer?siteCopy[lang].ui.details:c.more}<ArrowRight size={18} aria-hidden="true"/>
      </a>
    </div>
  </section>;
}

// The same row ID travels from the comparison to the inquiry. Only the
// server decides the amount recorded for it.
function OfferCard({lang,offer}:{lang:SiteLanguage;offer:UltraPromo}) {
  const copy=offer.copy[lang], key=promoKey(offer), t=siteCopy[lang];
  const {choices}=offer;
  const [picked,pick]=React.useState(choices?.default);
  const selected=choices?.rows.find(row=>row.id===picked);
  const annual=choices?.by==='data';
  const subject=selected ? (annual?selected.plan:periodLabel(selected.months,lang)) : '';
  const params=new URLSearchParams({offer:key});
  if (selected) params.set('choice',selected.id);
  return <article id={key} className={annual?'ctYearOffer':''}>
    <div className="ctOfferIntro">
      <strong><Sparkle size={16} aria-hidden="true"/>{promoDeadline(offer,lang)}</strong>
      <h3>{copy.title}</h3>
      {offer.id==='jan27-annual' && selected ? <>
        <p aria-live="polite" aria-atomic="true"><b>{selected.plan} · {money(selected.total)} {t.ui.upfront}</b>
          <br/>{money(selected.total/selected.months)}{t.ui.perMonth} ({t.ui.equivalent}) · {t.ui.total}</p>
        <p>{t.ui.newCustomer}. {t.ui.tax} {t.holiday.after}</p>
      </> : <p>{copy.details}</p>}
    </div>
    {choices && <fieldset className="ctRates">
      <legend>{annual?t.ui.choose:t.monthly.duration}</legend>
      <div className="ctRateHead">
        <span>{annual?t.ui.plan:spotlight[lang].term}</span><span>{spotlight[lang].due}</span><span>{t.ui.equivalent}</span>
      </div>
      {choices.rows.map(row=><label key={row.id} className={row.id===picked?'isPicked':''}>
        <span><input name={key} type="radio" value={row.id} checked={row.id===picked} onChange={()=>pick(row.id)}/>
          {annual?row.plan:periodLabel(row.months,lang)}</span>
        <b>{money(row.total)}</b><span>{money(row.total/row.months)}{t.ui.perMonth}</span>
      </label>)}
    </fieldset>}
    {offer.id==='jan27-family'&&<dl className="ctLineCharges">
      {familyTotals.map((sum,index)=><div key={index}><dt>{t.family.lineLabels[index]}</dt>
        <dd>{money(sum-(familyTotals[index-1]||0))}{t.ui.perMonth}</dd></div>)}
    </dl>}
    <div className="ctOfferMore">
      <details><summary>{t.ui.terms}</summary><small>{copy.terms}</small></details>
      <a className="ctAction" href={localizedPath('/ultra-sim?'+params,lang)}>
        {t.ui.ask}{subject?' · '+subject:''}<ArrowRight size={18} aria-hidden="true"/>
      </a>
    </div>
  </article>;
}

export function UltraPromotions({lang,offers}:{offers:UltraPromo[]}&Props){
  if(!offers.length)return null;
  return <section className="ctPromotions" id="offers" aria-labelledby="ct-promos-title"><div className="ctWrap">
    <h2 id="ct-promos-title">{spotlight[lang].offers}</h2>
    <div>{offers.map(o=><OfferCard key={o.id} lang={lang} offer={o}/>)}</div>
  </div></section>;
}
