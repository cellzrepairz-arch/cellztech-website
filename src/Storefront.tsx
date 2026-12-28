import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, CircleDollarSign, ClipboardList, Clock3, Headphones, MapPin, MessageSquare, Navigation, Phone, RadioTower, ShoppingBag, Smartphone, Wifi, Wrench } from 'lucide-react';
import { localizedPath } from './site-language';
import { market } from './market-copy';
import { shop } from './shop-copy';
import { siteCopy, type SiteLanguage } from './site-copy';
import { repairIssues, displayBookingDevice, issueTranslations } from './booking-copy';
import { deviceCatalog } from './deviceCatalog';
import { RepairCoupon } from './RepairCoupon';
import { useCampaign } from './useCampaign';
import { UltraStrip, spotlight } from './UltraSpotlight';
import { NewYearMark } from './NewYear';

type Props = { lang: SiteLanguage };
const paths = ['/repairs', '/shop?category=phones', '/ultra-mobile', '/xfinity-prepaid', '/buyback', '/shop?category=accessories'];
const icons = [Wrench, ShoppingBag, RadioTower, Wifi, CircleDollarSign, Headphones];
const directions = 'https://www.google.com/maps/dir/?api=1&destination=Cellz+Repairz+3412+N+Harlem+Ave+STE+A+Chicago+IL+60634';
const sms = (text: string) => 'sms:7734137489?body=' + encodeURIComponent(text);
// Put devices without a model list in reach before the long phone catalog.
const groups = [...deviceCatalog].sort((a,b)=>Number(b.brand==='Other / not sure')-Number(a.brand==='Other / not sure'));
const devices = groups.flatMap(brand => brand.series.flatMap(series =>
  series.models.map(model => ({ brand: brand.brand, series: series.name, model }))
));

export function StoreBar({ lang }: Props) {
  const c = shop[lang];
  return <div className="ctBar"><div className="ctWrap">
    <a href={directions}><MapPin size={15}/>3412 N Harlem Ave<span>, STE A · Chicago, IL 60634</span></a>
    <span><Clock3 size={15}/>{c.hours}</span>
    <a href="tel:7734137489"><Phone size={14}/>773-413-7489</a>
  </div></div>;
}

export function RepairFinder({ lang, home = false }: Props & { home?: boolean }) {
  const c = shop[lang];
  const [choice, choose] = useState('');
  const [issue, setIssue] = useState('');
  const device = choice ? devices[Number(choice)] : null;
  const params = new URLSearchParams({ source: home ? 'home-finder' : 'repairs-finder', ...(device || {}), ...(issue ? { issue } : {}) });
  const path = localizedPath('/book-repair?' + params, lang);
  return <section className="ctFinder" id="repair-finder"><div className="ctWrap">
    <div><h2>{c.finder}</h2><p>{c.guide}</p>
    {home && <a className="ctLink" href={localizedPath('/repairs', lang)}>{c.all} <ArrowRight size={17}/></a>}</div>
    <div className="ctPicker">
      <label>{c.device}<select value={choice} onChange={e=>choose(e.target.value)}>
        <option value="">{c.device}…</option>
        {groups.map(group => <optgroup key={group.brand} label={displayBookingDevice(group.brand, lang)}>
          {devices.map((item, index) => item.brand===group.brand && <option key={index} value={index}>{displayBookingDevice(item.model, lang)}</option>)}
        </optgroup>)}
      </select></label>
      <label>{c.issue}<select value={issue} onChange={e=>setIssue(e.target.value)}>
        <option value="">{c.issue}</option>
        {repairIssues.map(item=><option key={item} value={item}>{issueTranslations[item][lang]}</option>)}
      </select></label>
      <a className="ctAction" href={path}>{c.next} <ArrowRight size={18}/></a>
      <small>{c.unsure}</small>
    </div>
  </div></section>;
}

function Visit({lang}: Props) {
  const c = shop[lang], details = siteCopy[lang].contact;
  return <section className="ctVisit"><div className="ctWrap">
    <div><h2>{c.visit}</h2><p>{details.address}</p><p>{details.hours}</p></div>
    <div className="ctActions"><a className="ctAction" href={directions}><Navigation size={17}/>{c.directions}</a>
    <a className="ctLink" href="tel:7734137489"><Phone size={17}/>773-413-7489</a></div>
  </div></section>;
}

export function HomePage({lang}: Props) {
  const c = shop[lang];
  const { activation, welcome, offers } = useCampaign();
  return <main className="ctShop" id="main-content">
    <section className="ctHero">
      <img className="ctStockPhoto" alt="" width="1536" height="1024" src="/iphone-stock.webp" />
      {welcome&&<NewYearMark/>}
      <div className="ctWrap"><div className="ctLead">
        <div className={'ctOverline'+(welcome?' ctGreeting':'')}><i/>{welcome?spotlight[lang].greeting:c.eyebrow}</div>
        <h1>{c.first} <span>{c.second}</span></h1>
        <p>{c.intro}</p>
        <div className="ctActions">
          <a className="ctAction" href={localizedPath('/book-repair?source=home-hero',lang)}>{c.start}<ArrowRight size={19}/></a>
          <a className="ctAction ctOutline" href={localizedPath('/repair-status',lang)}><ClipboardList size={18}/>{c.status}</a>
        </div>
        <a className="ctLink ctShopLink" href={localizedPath('/shop', lang)}><ShoppingBag size={18}/>{market[lang].browse} <ArrowRight size={17}/></a>
      </div></div>
    </section>
    {!activation&&<UltraStrip lang={lang} offer={offers[0]}/>}
    <section className="ctServices ctWrap" aria-labelledby="ct-services">
      <h2 id="ct-services">{c.services}</h2>
      <div className="ctTiles">{c.links.map(([title,desc],i)=>{
        const Icon = icons[i];
        return <a key={paths[i]} href={i===0?'#repair-finder':localizedPath(paths[i],lang)}>
          <span><Icon size={27} strokeWidth={1.8}/><ArrowUpRight size={18}/></span>
          <strong>{title}</strong><small>{desc}</small>
        </a>;
      })}</div>
    </section>
    <RepairFinder lang={lang} home />
    <section className="ctProcess ctWrap"><h2>{c.why}</h2>
      <ol>{c.steps.map(([title,desc],i)=><li key={i}><span>0{i+1}</span><h3>{title}</h3><p>{desc}</p></li>)}</ol>
    </section>
    {activation && <RepairCoupon lang={lang} navigatePath={path=>window.location.assign(localizedPath(path,lang))}/>}
    <Visit lang={lang}/>
  </main>;
}

// Only a shop-supplied, public RepairDesk widget URL. Never put API tokens in VITE_ variables.
function trackerLink() {
  if (typeof window === "undefined") return null;
  const raw = import.meta.env.VITE_REPAIRDESK_TRACKER_URL;
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if(url.protocol !== 'https:' || !url.hostname.endsWith('.repairdesk.co') ||
      url.username || url.password || url.port || url.pathname === '/' ||
      [...url.searchParams.keys()].some(key=>/api.?key|secret|access.?token|password/i.test(key))) return null;
    return url.href;
  } catch { return null; }
}

export function RepairStatus({lang}:Props) {
  const c = shop[lang], tracker = trackerLink();
  return <main className="ctShop" id="main-content">
    <section className="ctSupport ctWrap">
      <ClipboardList size={40}/><h1>{c.status}</h1>
      {tracker && <><p>{c.trackHelp}</p><a className="ctAction" href={tracker} rel="noreferrer" target="_blank">{c.tracker}<ArrowUpRight size={18}/></a></>}
      <p>{c.statusHelp}</p>
      <div className="ctActions"><a className="ctAction" href="tel:7734137489"><Phone size={17}/>773-413-7489</a>
      <a className="ctLink" href={sms(c.statusText)}><MessageSquare size={18}/>{c.text}</a></div>
      <small>{c.safety}</small>
    </section>
    <Visit lang={lang}/>
  </main>;
}

export function StoreInquiry({lang, page}:Props & {page:'phones'|'accessories'|'buyback'}) {
  const c = shop[lang], buying = page==='buyback';
  const text = c.sms[page==='phones'?0:buying?2:1];
  return <section className="ctVisit"><div className="ctWrap">
    <div><h2>{buying?c.links[4][1]:c.stock}</h2><p>{buying?c.buybackHelp:c.stockBody}</p></div>
    <div className="ctActions">
      {!buying && <a className="ctAction" href={localizedPath('/shop?category='+page,lang)}><ShoppingBag size={17}/>{market[lang].nav}</a>}
      <a className={buying?'ctAction':'ctLink'} href={sms(text)}><MessageSquare size={17}/>{c.text}</a>
    {page==='accessories' ? <a className="ctLink" href={directions}><Navigation size={17}/>{c.directions}</a> :
      <a className="ctLink" href={localizedPath('/book-repair?issue=Data+transfer&source=setup',lang)}><Smartphone size={18}/>{issueTranslations['Data transfer'][lang]}</a>}</div>
  </div></section>;
}
