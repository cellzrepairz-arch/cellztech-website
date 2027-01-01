import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, CircleDollarSign, Clock3, Headphones, MapPin, Navigation, Phone, RadioTower, ShoppingBag, Wifi, Wrench } from 'lucide-react';
import { localizedPath } from './site-language';
import { shop } from './shop-copy';
import { siteCopy, type SiteLanguage } from './site-copy';
import { repairIssues, displayBookingDevice, issueTranslations } from './booking-copy';
import { deviceCatalog } from './deviceCatalog';
import { RepairCoupon } from './RepairCoupon';
import { useCampaign } from './useCampaign';
import { UltraStrip, spotlight } from './UltraSpotlight';
import { NewYearMark } from './NewYear';

type Props = { lang: SiteLanguage };
const paths = ['/repairs', '/phones', '/ultra-mobile', '/xfinity-prepaid', '/buyback', '/accessories'];
const icons = [Wrench, ShoppingBag, RadioTower, Wifi, CircleDollarSign, Headphones];
const directions = 'https://www.google.com/maps/dir/?api=1&destination=Cellz+Repairz+3412+N+Harlem+Ave+STE+A+Chicago+IL+60634';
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

function RepairFinder({ lang }: Props) {
  const c = shop[lang];
  const [choice, choose] = useState('');
  const [issue, setIssue] = useState('');
  const device = choice ? devices[Number(choice)] : null;
  const params = new URLSearchParams({ source: 'home-finder', ...(device || {}), ...(issue ? { issue } : {}) });
  const path = localizedPath('/book-repair?' + params, lang);
  return <section className="ctFinder" id="repair-finder"><div className="ctWrap">
    <div><h2>{c.finder}</h2><p>{c.guide}</p>
    <a className="ctLink" href={localizedPath('/repairs', lang)}>{c.all} <ArrowRight size={17}/></a></div>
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
          <a className="ctAction ctOutline" href="tel:7734137489"><Phone size={18}/>773-413-7489</a>
        </div>
        <a className="ctLink ctShopLink" href={localizedPath('/phones', lang)}><ShoppingBag size={18}/>{c.links[1][0]} <ArrowRight size={17}/></a>
      </div></div>
    </section>
    <UltraStrip lang={lang} offer={offers[0]}/>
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
    <RepairFinder lang={lang} />
    <section className="ctProcess ctWrap"><h2>{c.why}</h2>
      <ol>{c.steps.map(([title,desc],i)=><li key={i}><span>0{i+1}</span><h3>{title}</h3><p>{desc}</p></li>)}</ol>
    </section>
    {activation && <RepairCoupon lang={lang} navigatePath={path=>window.location.assign(localizedPath(path,lang))}/>}
    <Visit lang={lang}/>
  </main>;
}
