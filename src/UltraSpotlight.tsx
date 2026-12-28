import React from 'react';
import { ArrowRight, Sparkle } from 'lucide-react';
import type { UltraPromo } from '../shared/ultra-schedule';
import { siteCopy, type SiteLanguage } from './site-copy';
import { localizedPath } from './site-language';

export const spotlight = {
  en:{
    greeting:'Happy New Year, Chicago!',title:'Keep your phone and your number.',
    body:'We’ll help you choose an Ultra Mobile prepaid plan and transfer your number.',
    more:'Explore Ultra Mobile',offers:'Current Ultra Mobile offers',through:'Through',
    renewal:'Check renewal eligibility',unavailable:'This offer is unavailable. Ask us about current plans below.'
  },
  pl:{
    greeting:'Szczęśliwego Nowego Roku, Chicago!',title:'Zachowaj swój telefon i numer.',
    body:'Pomożemy Ci wybrać plan na kartę w Ultra Mobile i przenieść numer.',
    more:'Poznaj Ultra Mobile',offers:'Aktualne promocje Ultra Mobile',through:'Do',
    renewal:'Sprawdź warunki odnowienia',unavailable:'Ta oferta jest niedostępna. Zapytaj nas poniżej o aktualne plany.'
  },
  es:{
    greeting:'¡Feliz Año Nuevo, Chicago!',title:'Conserva tu teléfono y tu número.',
    body:'Te ayudamos a elegir un plan prepagado de Ultra Mobile y a transferir tu número.',
    more:'Conoce Ultra Mobile',offers:'Ofertas vigentes de Ultra Mobile',through:'Hasta el',
    renewal:'Ver requisitos de renovación',unavailable:'Esta oferta no está disponible. Pregúntanos por los planes actuales.'
  },
  uk:{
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

export function UltraPromotions({lang,offers}:{offers:UltraPromo[]}&Props){
  if(!offers.length)return null;
  return <section className="ctPromotions" id="offers" aria-labelledby="ct-promos-title"><div className="ctWrap">
    <h2 id="ct-promos-title">{spotlight[lang].offers}</h2>
    <div>{offers.map(o=>{
      const copy=o.copy[lang],key=promoKey(o);
      return <article id={key} key={key}>
        <strong><Sparkle size={16} aria-hidden="true"/>{promoDeadline(o,lang)}</strong>
        <h3>{copy.title}</h3><p>{copy.details}</p><small>{copy.terms}</small>
        <a className="ctAction" href={localizedPath('/ultra-sim?offer='+key,lang)}>
          {siteCopy[lang].ui.ask}<ArrowRight size={18} aria-hidden="true"/>
        </a>
      </article>;
    })}</div>
  </div></section>;
}
