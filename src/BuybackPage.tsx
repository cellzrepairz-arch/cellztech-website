import React, {useEffect, useRef, useState} from 'react';
import {ArrowLeft, ArrowRight, Check, ChevronRight, Copy, MapPin, MessageCircle, Navigation, Phone, RotateCcw, Search, ShieldCheck} from 'lucide-react';
import type {SiteLanguage} from './site-copy';
import {storeDirections} from './store-map';
import {shop} from './shop-copy';
import {buyCopy} from './buyback-copy';
import catalog from '../shared/buyback-models.json';

type Model = {brand:string; name:string; sizes:string[]; variants:string[]};
const models:Record<string,Model> = catalog;
const grades = ['mint','light','wear','glass','display','other','parts'];
type Device = {model:string; variant:string; size:string; condition:string};
type Estimate = {price:number|null; reason:'estimate'|'inspection'|'stale'|'offline'; expires?:number;canRequest?:boolean};
type CopyText = typeof buyCopy.en;
type Step = 'select'|'spec'|'condition'|'custom'|'result';
const cleanSearch = (s:string) => s.toLowerCase().replace(/\+/g,'plus').replace(/[^a-z0-9]/g,'');
const amounts = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
const storePhone = '+17734137489';

// Apex's SMS body format keeps the message out of the recipient field.
function buildSmsHref(phone:string, message='') {
  const cleanPhone=phone.trim();
  const cleanMessage=message.trim();
  if (!cleanMessage) return 'sms:'+cleanPhone;
  return 'sms:'+cleanPhone+'?body='+encodeURIComponent(cleanMessage);
}
async function copyTextToClipboard(text:string) {
  if (!navigator.clipboard?.writeText) return false;
  try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
}

function Choices({label,values,current,choose}:{
  label:string; values:string[][]; current:string; choose:(choice:string)=>void
}) {
  return <fieldset className="bbOptions"><legend>{label}</legend><div>
    {values.map(([key,name])=><label key={key} className={current===key?'bbOn':''}>
      <input type="radio" name={label} value={key} checked={current===key} onChange={()=>choose(key)}/>
      {current===key&&<Check size={15}/>}{name}
    </label>)}
  </div></fieldset>;
}

function Callback({c,device,lang,description,price,update}:{
  c:CopyText; device:Device; lang:SiteLanguage; description:string; price:number|null; update:(v:Estimate)=>void
}) {
  const [state,setState]=useState<'ready'|'failed'|'invalid'|'changed'|'received'|'sending'>('ready');
  const busy=state==='sending';
  async function submit(e:React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const data = new FormData(e.currentTarget);
    const name=String(data.get('name')||'').trim(),phone=String(data.get('phone')||'').trim();
    if (!name || !/^[2-9]\d{2}[2-9]\d{6}$/.test(phone.replace(/[(). +\-]/g,'').replace(/^1(?=\d{10}$)/,''))) {
      setState('invalid'); return;
    }
    setState('sending');
    try {
      const r=await fetch('/api/buyback',{method:'POST',headers:{'Content-Type':'application/json'},
        signal:AbortSignal.timeout(15000),body:JSON.stringify({action:'callback',device,description,name,phone,
          website:data.get('website'),consent:data.has('consent'),language:lang,visiblePrice:price})});
      const next=await r.json();
      if(r.status===409){update(next);setState('changed');return;}
      setState(r.ok && next.ok===true?'received':r.status===400?'invalid':'failed');
    } catch { setState('failed'); }
  }
  if(state==='received') return <p className="bbSuccess" role="status"><Check size={18}/>{c.received}</p>;
  return <details className="bbCallback"><summary>{c.callback}</summary>
    <form onSubmit={submit}>
      <label>{c.name}<input autoComplete="given-name" name="name" maxLength={60} required /></label>
      <label>{c.phone}<input autoComplete="tel" type="tel" name="phone" maxLength={26} required /></label>
      <input name="website" autoComplete="off" tabIndex={-1} aria-hidden="true" className="bbTrap"/>
      <label className="bbAgree"><input type="checkbox" name="consent" required/>{c.consent}</label>
      {state!=='ready' && state!=='sending' && <p role="alert">{c[state]}</p>}
      <button className="bbMain" disabled={busy}>{busy?c.sending:c.send} <ArrowRight size={17}/></button>
    </form>
  </details>;
}

export function BuybackPage({lang}:{lang:SiteLanguage}) {
  const c=buyCopy[lang];
  const [step,setStep]=useState<Step>('select');
  const [brand,changeBrand]=useState('Apple');
  const [query,search]=useState('');
  const [expanded,expand]=useState(false);
  const [id,setId]=useState('');
  const [lock,setLock]=useState('');
  const [color,setColor]=useState('');
  const [size,setSize]=useState('');
  const [condition,setCondition]=useState('');
  const [desc,describe]=useState('');
  const [offer,setOffer]=useState<Estimate|null>(null);
  const [retry,setRetry]=useState(0);
  const [copy,setCopy]=useState<'ready'|'copied'|'text'>('ready');
  const heading=useRef<HTMLHeadingElement>(null);
  const previous=useRef(step);
  const phone=models[id];
  const isCustom=id==='other';
  const needsColor=phone && lock==='locked' && !phone.variants.includes('locked');
  const variant=needsColor?color:lock;
  const summary = (display:CopyText) => isCustom?desc.trim():[
    phone?.name,size==='unknown'?display.size+'?':size==='any'?'':size,
    lock==='unknown'?display.lock+'?':lock==='locked'?display.locked:lock==='unlocked'?display.unlocked:'',
    needsColor && color && color!=='unknown'?display.colors[color as keyof CopyText['colors']]:'',
    condition ? display.grades[grades.indexOf(condition)]?.[0] : ''
  ].filter(Boolean).join(' · ');

  function go(next:Step){
    setOffer(null);setCopy('ready');setStep(next);
  }
  function chooseModel(model:string) {
    setId(model);setLock('');setColor('');setCondition('');describe('');
    const sizes=models[model]?.sizes;
    setSize(sizes?.length===1?sizes[0]:'');
    go(model==='other'?'custom':'spec');
  }
  function reset(){
    changeBrand('Apple');search('');expand(false);setId('');setCondition('');setColor('');setSize('');setLock('');describe('');go('select');
  }
  useEffect(()=>{
    if (step===previous.current) return;
    previous.current=step;
    heading.current?.focus({preventScroll:true});
    if(window.innerWidth<830 || (heading.current?.getBoundingClientRect().top??0)<105) {
      heading.current?.closest('section')?.scrollIntoView({block:'start',behavior:'instant'});
    }
  },[step]);

  useEffect(()=>{
    if(step!=='result') return;
    const controller=new AbortController();
    let active=true;
    let timer=window.setTimeout(()=>controller.abort(),9000);
    // go() clears old device data. Keep the form mounted for background checks
    // so the seller doesn't lose a name or phone number while typing.
    const device={model:id,variant,size,condition};
    fetch('/api/buyback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'quote',device}),signal:controller.signal,cache:'no-store'})
      .then(async r=>{
        if(!r.ok) throw Error();
        const v=await r.json();
        if(!['estimate','stale','inspection'].includes(v.reason) ||
          (v.reason==='estimate' ? !(Number.isInteger(v.price)&&v.price>=5&&Number.isFinite(v.expires)) : v.price!==null)) throw Error();
        if(!active)return;
        clearTimeout(timer);
        setOffer(v);
        if(v.price!=null) {
          const remaining = v.expires - (Number.isFinite(v.checkedAt) ? v.checkedAt : Date.now());
          timer=window.setTimeout(()=>setRetry(i=>i+1),Math.min(300000,Math.max(1000,remaining)));
        }
      }).catch(()=>{if(active)setOffer({price:null,reason:'offline'});});
    return ()=>{active=false;clearTimeout(timer);controller.abort();};
  },[id,variant,size,condition,step,retry]);

  const position=step==='select'?0:step==='condition'?2:step==='result'?3:1;
  const title=step==='select'?c.pick:step==='spec'?phone.name:step==='condition'?c.condition:step==='custom'?c.more:c.inStore;
  const find=cleanSearch(query);
  const visible=Object.entries(models).filter(([_,m])=>{
    const text=cleanSearch(m.name);
    const short=text.replace(/^(iphone|galaxy|pixel)/,'');
    const brandName=cleanSearch(m.brand);
    return !find ? m.brand===brand :
      [brandName+text,brandName+short,text.replace('iphoneair','iphone17air')].some(x=>x.includes(find));
  });
  const dollars=offer?.price==null?'':amounts.format(offer.price);
  const body=[c.hello,summary(c),dollars?c.inStore+' • '+dollars:c.ask,lang!=='en'&&!isCustom?summary(buyCopy.en):''].filter(Boolean).join('\n');
  const device={model:id,variant,size,condition};
  return <main className="bb" id="main-content">
    <div className="bbInner">
      <div className="bbHeading">
        <div className="bbKicker">{c.brand}</div>
        <h1>{c.title} <span>{c.accent}</span></h1>
        <p>{c.intro}</p>
      </div>
      <div className="bbLayout">
        <section className="bbPanel" aria-labelledby="bb-title">
          <ol className="bbSteps">{c.steps.map((name,i)=><li key={i} data-status={i<position?'done':i===position?'current':'next'} aria-current={i===position?'step':undefined}>
            <span>{i<position?<Check size={16}/>:i+1}</span>{name}
          </li>)}</ol>
          <div className="bbTitleLine"><h2 id="bb-title" tabIndex={-1} ref={heading}>{title}</h2>
            {step!=='select'&&<button className="bbBack" onClick={()=>step==='result'?(go(isCustom?'custom':'condition')):step==='condition'?go('spec'):go('select')}>
              <ArrowLeft size={15}/>{c.back}</button>}
          </div>
          {step==='select'&&<>
            <div className="bbBrands">{['Apple','Samsung','Google'].map(b=><button key={b} aria-pressed={!find&&brand===b} onClick={()=>{search('');expand(false);changeBrand(b);}}>{b}</button>)}</div>
            <label className="bbSearch"><Search size={20}/><input type="search" aria-label={c.search} autoComplete="off" value={query} onChange={e=>{search(e.target.value);expand(false);}} placeholder={c.search+' · '+c.sample}/></label>
            <div className="bbList" id="bb-list" key={brand+query} data-expanded={expanded}>
              {visible.map(([key,m])=><button key={key} className="bbModel" onClick={()=>chooseModel(key)}><span>{m.name}</span><ChevronRight size={16}/></button>)}
              {!visible.length&&<p>{c.miss}</p>}
            </div>
            <div className="bbListActions">
              {visible.length>4&&<button className="bbCustom" aria-controls="bb-list" aria-expanded={expanded} onClick={()=>expand(!expanded)}>{expanded?c.less:c.showAll+' ('+visible.length+')'}</button>}
              <button className="bbCustom" onClick={()=>chooseModel('other')}>{c.other} <ArrowRight size={16}/></button>
            </div>
          </>}
          {step==='custom'&&<>
            <label className="bbOther">{c.describe}<input maxLength={120} value={desc} placeholder={c.example} onChange={e=>describe(e.target.value)}/></label>
            <button className="bbMain" disabled={desc.trim().length<2} onClick={()=>go('result')}>{c.ask}<ArrowRight size={18}/></button>
          </>}
          {step==='spec'&&<>
            <Choices label={c.lock} current={lock} choose={x=>{setLock(x);setColor('');setCondition('');}} values={['unlocked','locked','unknown'].map(k=>[k,c[k as 'locked'|'unlocked'|'unknown']])}/>
            <p className="bbHint">{c.lockHelp}</p>
            {needsColor&&<Choices label={c.color} current={color} choose={setColor} values={[...phone.variants.slice(1),'unknown'].map(k=>[k,k==='unknown'?c.unknown:c.colors[k as keyof CopyText['colors']]])}/>}
            {phone.sizes[0]==='any'?<p className="bbHint">{c.anySize}</p>:<Choices label={c.size} current={size} choose={setSize}
              values={[...phone.sizes.map(s=>[s,s.replace(/(GB|TB)$/,' $1')]),['unknown',c.unknown]]}/>}
            <details className="bbHelp"><summary>{c.find}</summary><p>{c.findInfo}</p></details>
            <button className="bbMain" disabled={!size||!variant} onClick={()=>go('condition')}>{c.next}<ArrowRight size={18}/></button>
          </>}

          {step==='condition'&&<>
            <p className="bbHint">{summary(c)}</p><p className="bbHint">{c.choose}</p>
            <div className="bbGrades">{c.grades.map(([name,desc],i)=><button key={grades[i]} onClick={()=>{setCondition(grades[i]);go('result');}}>
              <span><strong>{name}</strong><small>{desc}</small></span><ChevronRight size={18}/>
            </button>)}</div>
          </>}
          {step==='result'&&<>
            <div aria-live="polite" className="bbResult">
              {!offer?<p role="status">{c.loading}</p>:<>
                <strong className={dollars?'bbPrice':''}>{dollars||c.check}</strong>
                <p>{summary(c)}</p>
                <small>{dollars?c.preview:offer.reason==='stale'?c.stale:offer.reason==='offline'?c.offline:c.review}</small>
              </>}
            </div>
            {offer&&<>
              <div className="bbContact">
                <a className="bbMain" href={buildSmsHref(storePhone,body)}><MessageCircle size={18}/>{c.text}</a>
                <a className="bbSide" href={'tel:'+storePhone}><Phone size={17}/>773-413-7489</a>
              </div>
              <div className="bbActions">
                {offer.reason==='offline'&&<button onClick={()=>setRetry(i=>i+1)}><RotateCcw size={16}/>{c.retry}</button>}
                <button onClick={async()=>setCopy(await copyTextToClipboard(body)?'copied':'text')}><Copy size={15}/>{copy==='copied'?c.copied:c.copy}</button>
                <button onClick={reset}><RotateCcw size={15}/>{c.reset}</button>
              </div>
              {copy==='text'&&<textarea aria-label={c.copy} value={body} rows={4} readOnly onFocus={e=>e.target.select()}/>}
              {offer.canRequest && <Callback c={c} lang={lang} device={device} price={offer.price} description={desc.trim()} update={setOffer}/>}
            </>}
          </>}
          <div className="bbFine"><ShieldCheck size={17}/>{step==='result'?c.terms:c.instant}</div>
        </section>
        <aside className="bbAside">
          <div className="bbPhoto"><img src="/iphone-stock.webp" width="1536" height="1024" alt=""/><span><MapPin size={16}/>{c.note}</span></div>
          <div className="bbShop"><h2>{c.address}</h2><p>3412 N Harlem Ave, STE A<br/>Chicago, IL 60634</p>
            <p>{shop[lang].hours}</p>
            <a href={storeDirections}><Navigation size={17}/>{c.directions}<ArrowRight size={16}/></a>
          </div>
        </aside>
      </div>
      <section className="bbPrep"><h2>{c.prep}</h2><ul>{c.tips.map((tip,i)=><li key={i}><Check size={18}/>{tip}</li>)}</ul></section>
    </div>
  </main>;
}
