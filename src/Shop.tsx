import React, {useEffect, useRef, useState} from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, ChevronDown, MapPin, Minus, Phone, Plus, Search, ShoppingBag, Store, X } from 'lucide-react';
import products from '../shared/store.json';
import {market} from './market-copy';
import type {SiteLanguage} from './site-copy';
import './shop.css';

type Sku=keyof typeof products;
type Price={sku:Sku; cents:number; limit:number};
type Line=Pick<Price,'sku'|'cents'> & {qty:number};
type Group='plus'|'max'|'case'|'cable'|'clear'|'privacy';
type Panel='detail'|'bag'|'pickup'|'success';
type Copy=typeof market.en;
const groups:Group[]=['plus','max','case','cable','clear','privacy'];
const pictures:Record<Group,string>={
  plus:'/shop-plus.webp',max:'/shop-pro-max.webp',case:'/shop-case.webp',cable:'/shop-cable.webp',
  clear:'/shop-clear.webp',privacy:'/shop-privacy.webp'
};
const groupOf=(sku:Sku)=>products[sku].group as Group;
const phoneGroup=(g:Group)=>g==='plus'||g==='max';
const title=(g:Group,c:Copy)=>g==='plus'?'iPhone 15 Plus':g==='max'?'iPhone 15 Pro Max':c[g];
const detail=(g:Group,c:Copy)=>g==='case'?c.caseCopy:g==='cable'?c.cableCopy:g==='clear'?c.clearCopy:g==='privacy'?c.privacyCopy:c.phone;
const label=(sku:Sku,c:Copy)=>title(groupOf(sku),c)+(phoneGroup(groupOf(sku))?'':' · '+products[sku].variant);
const money=(n:number)=>'$'+(n/100).toFixed(2);
const demo=import.meta.env.CT_PREVIEW || import.meta.env.DEV;
// The offline owner walkthrough may supply a retail-only snapshot. It is never imported into a production catalog.
const snapshot=demo && typeof window!=='undefined' ? (window as Window & {ctPrices?:Record<Sku,number>}).ctPrices : undefined;
const sample:Record<Sku,number>={'phone-plus':54900,'phone-max':64900,'case-plus':1999,'case-max':1999,'usb-3':1299,'usb-6':1599,'clear-plus':1499,'privacy-plus':1999,'privacy-max':2199};
function sampleItems():Price[] {
  return (Object.keys(products) as Sku[]).map(sku=>({sku,cents:(snapshot||sample)[sku],limit:phoneGroup(groupOf(sku)) || sku==='privacy-plus'?1:3}));
}
const bagKey=demo?'ct-test-bag-v1':'ct-bag-v1';
function readBag():Line[] {
  try {
    const value=JSON.parse(sessionStorage.getItem(bagKey)||'[]');
    if(Array.isArray(value) && value.every(line=>Object.hasOwnProperty.call(products,line?.sku) &&
      Number.isSafeInteger(line.qty) && line.qty>0 && Number.isSafeInteger(line.cents))) return value;
  } catch { /* Browsing with storage disabled is supported. */ }
  return [];
}
function refreshBag(bag:Line[], items:Price[]) {
  return bag.flatMap(({sku,qty})=>{
    const stock=items.find(p=>p.sku===sku);
    return stock?[{sku,qty:Math.min(stock.limit,qty),cents:stock.cents}]:[];
  });
}
function amount(lines:Line[]) {return lines.reduce((sum,item)=>sum+item.qty*item.cents,0)}
function Sum({lines,c}:{lines:Line[],c:Copy}) {
  return <div className="mkSum"><b>{c.subtotal}</b><b>{money(amount(lines))}</b></div>;
}
function Lines({lines,c}:{lines:Line[],c:Copy}) {
  return <>{lines.map(l=><div key={l.sku} className="mkLine"><span>{l.qty} × {label(l.sku,c)}</span><strong>{money(l.cents*l.qty)}</strong></div>)}<Sum lines={lines} c={c}/></>;
}

export function ShopPage({lang}:{lang:SiteLanguage}) {
  const c=market[lang];
  const [items,setItems]=useState<Price[]|null>(demo?sampleItems:null);
  const [bag,setBag]=useState<Line[]>(readBag);
  const [category,filter]=useState(()=>{
    const value=new URLSearchParams(window.location.search).get('category');
    return value==='phones'||value==='accessories'?value:'all';
  });
  const [search,find]=useState('');
  const [options,select]=useState<Partial<Record<Group,Sku>>>({});
  const [group,show]=useState<Group>('plus');
  const [panel,open]=useState<Panel|null>(null);
  const [name,setName]=useState(demo?'Alex Example':'');
  const [phone,setPhone]=useState(demo?'312-555-0116':'');
  const [receipt,finish]=useState<{reference:string;lines:Line[]}|null>(null);
  const [error,warn]=useState<'invalid'|'stale'|'failure'|null>(null);
  const [sending,setSending]=useState(false);
  const [reload,retry]=useState(0);
  const submission=useRef({key:'',id:''});
  const dialog=useRef<HTMLDialogElement>(null);
  const heading=useRef<HTMLHeadingElement>(null);

  useEffect(()=>{
    if(demo) {
      setBag(previous=>refreshBag(previous,sampleItems()));
      return;
    }
    const controller=new AbortController();
    setItems(null);
    fetch('/api/shop',{signal:controller.signal,cache:'no-store'}).then(async r=>{
      if(!r.ok) throw new Error();
      const data=await r.json();
      if(!Array.isArray(data.items)) throw new Error();
      if(controller.signal.aborted) return;
      setItems(data.items);
      const previous=readBag(),next=refreshBag(previous,data.items);
      setBag(next);
      if(JSON.stringify(previous)!==JSON.stringify(next)) warn('stale');
    }).catch(()=>{if(!controller.signal.aborted) setItems([])});
    return ()=>controller.abort();
  },[reload]);
  useEffect(()=>{try {sessionStorage.setItem(bagKey,JSON.stringify(bag))}catch {}},[bag]);
  useEffect(()=>{
    const d=dialog.current!;
    if(panel){
      if(!d.open) d.showModal();
      d.scrollTop=0;
      heading.current?.focus({preventScroll:true});
    } else if(d.open) d.close();
  },[panel,group]);
  const count=bag.reduce((n,l)=>n+l.qty,0);
  const quantity=(sku:Sku)=>bag.find(l=>l.sku===sku)?.qty||0;
  const variants=(g:Group)=>(items||[]).filter(p=>groupOf(p.sku)===g);
  const relevant=(p:Price)=>label(p.sku,c).toLowerCase().includes(search.trim().toLowerCase());
  const selected=(g:Group)=>variants(g).find(p=>p.sku===options[g])||variants(g).find(relevant)||variants(g)[0];
  const matches=groups.filter(g=>variants(g).length && (category==='all'|| (category==='phones')===phoneGroup(g)) &&
      variants(g).some(relevant));
  function change(sku:Sku,qty:number) {
    const stock=items?.find(p=>p.sku===sku);
    if(!qty){setBag(bag.filter(l=>l.sku!==sku));warn(null);return}
    if(!stock || qty>stock.limit) return;
    setBag(quantity(sku)?bag.map(l=>l.sku===sku?{...l,qty}:l):[...bag,{sku,qty,cents:stock.cents}]);
    warn(null);open('bag');
  }
  function view(g:Group) {show(g);open('detail')}
  function dismiss(){
    if(sending) return;
    if(panel==='success') { finish(null);if(!demo){setName('');setPhone('')} }
    warn(null);open(null);
  }
  async function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    if(sending||!bag.length) return;
    const digits=phone.replace(/[ +().-]/g,'').replace(/^1(?=\d{10}$)/,'');
    if(!name.trim() || /[<>]/.test(name) || !/^\d{10}$/.test(digits)){warn('invalid');return}
    setSending(true);warn(null);
    try {
      let reference='TEST-2027';
      if(!demo){
        const payload={lang,name:name.trim(),phone:digits,lines:bag,website:new FormData(e.currentTarget).get('website')};
        const key=JSON.stringify(payload);
        if(submission.current.key!==key) submission.current={key,id:crypto.randomUUID()};
        const r=await fetch('/api/shop',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...payload,id:submission.current.id}),signal:AbortSignal.timeout(18000)});
        const data=await r.json();
        if(r.status===409 && data.changed && Array.isArray(data.items)) {
          setItems(data.items);setBag(refreshBag(bag,data.items));warn('stale');open('bag');return;
        }
        if(!r.ok||!data.ok||!data.reference) throw new Error();
        reference=data.reference;
      }
      finish({reference,lines:bag});setBag([]);submission.current={key:'',id:''};open('success');
    }catch{warn('failure')}finally{setSending(false)}
  }
  function optionField(g:Group){
    const p=selected(g);
    if(phoneGroup(g))return <span className="mkBrand">Apple</span>;
    if(variants(g).length===1) return <span className="mkBrand">{products[p.sku].variant}</span>;
    return <label className="mkOpt">{g==='cable'?c.length:c.fit}
      <select aria-label={title(g,c)+' · '+(g==='cable'?c.length:c.fit)} value={p.sku} onChange={e=>select({...options,[g]:e.target.value as Sku})}>
        {variants(g).map(v=><option key={v.sku} value={v.sku}>{products[v.sku].variant}</option>)}
      </select><ChevronDown size={15}/></label>;
  }
  function addButton(g:Group){
    const p=selected(g),limit=quantity(p.sku)>=p.limit;
    return <button className="mkBtn" type="button" onClick={()=>limit?open('bag'):change(p.sku,quantity(p.sku)+1)}>
      {limit?<ShoppingBag size={16}/>:<Plus size={17}/>}{limit?c.added:c.add}</button>;
  }
  const place=<div className="mkPlace"><MapPin size={20}/><div><b>{c.location}</b><br/>3412 N Harlem Ave, STE A<br/>Chicago, IL 60634</div></div>;
  const alert=error && <p role="alert" className="mkAlert">{c[error]}</p>;
  const caption=panel==='pickup'?c.checkout:panel==='detail'?title(group,c):panel==='success'?demo?c.done:c.result:c.bagTitle;
  return <main id="main-content" className="mk">
    <div className="mkHead"><div className="ctWrap">
      <div className="mkPin"><Store size={17}/>{c.place}</div>
      <h1>{c.title}</h1><p>{c.intro}</p>
      {!!items?.length && <p className="mkFine">{c.photo}</p>}
    </div></div>
    <div className="ctWrap mkBody">
      {demo&&<div className="mkDemo">{snapshot?c.snapshot:c.demo}</div>}
      <div className="mkTools">
        <div className="mkFilters">{(['all','phones','accessories'] as const).map(key=>
          <button type="button" key={key} aria-pressed={category===key} onClick={()=>filter(key)}>{c[key]}</button>)}</div>
        <label className="mkSearch"><Search size={18}/><input type="search" value={search} aria-label={c.search} placeholder={c.search} onChange={e=>{find(e.target.value);select({})}}/></label>
        <button type="button" className="mkBtn mkBag" disabled={!items?.length && !bag.length} onClick={()=>open('bag')}><ShoppingBag size={18}/>{c.bag}<span>{count}</span></button>
      </div>
      {!panel && alert}
      {!items ? <p role="status">{c.loading}</p> : !items.length ? <div className="mkEmpty">
        <p>{c.offline}</p><a className="mkBtn" href="tel:7734137489"><Phone size={17}/>773-413-7489</a>
        <button className="mkLink" onClick={()=>retry(reload+1)}>{c.retry}</button>
      </div> : !matches.length ? <div className="mkEmpty"><p>{c.none}</p><button className="mkLink" onClick={()=>{find('');filter('all')}}>{c.reset}</button></div> :
      <><div className="mkGrid">{matches.map(g=><article className="mkCard" key={g}>
        <button type="button" className="mkImage" data-group={g} onClick={()=>view(g)} aria-label={c.details+' · '+title(g,c)}>
          <img alt="" src={pictures[g]}/><span><ArrowUpRight size={19}/></span></button>
        <div className="mkInfo">
          <h2><button type="button" onClick={()=>view(g)}>{title(g,c)}</button></h2>
          {optionField(g)}
          <div className="mkPrice"><b>{money(selected(g).cents)}</b>{addButton(g)}</div>
        </div>
      </article>)}</div></>}
    </div>
    <dialog ref={dialog} className="mkDialog" aria-labelledby="mkTitle" onCancel={e=>{e.preventDefault();dismiss()}} onClick={e=>{if(e.target===e.currentTarget) dismiss()}}>
      <div className="mkContent">
        <div className="mkTitle"><h2 ref={heading} tabIndex={-1} id="mkTitle">{caption}</h2>
          <button type="button" aria-label={c.close} disabled={sending} onClick={dismiss}><X size={20}/></button></div>
        {panel==='detail' && selected(group) && <>
          <img className="mkLarge" data-group={group} alt="" src={pictures[group]}/><small>{c.photo}</small>
          <p>{detail(group,c)}</p>{optionField(group)}
          <div className="mkPrice"><b>{money(selected(group).cents)}</b>{addButton(group)}</div>
          {phoneGroup(group)&&variants('case').some(p=>products[p.sku].variant===title(group,c))&&<button type="button" className="mkPair" onClick={()=>{
            const pair=variants('case').find(p=>products[p.sku].variant===title(group,c))!;
            select({...options,case:pair.sku});view('case');
          }}><img alt="" src={pictures.case}/><span><small>{c.pair}</small><br/>{c.case}</span><ArrowRight size={18}/></button>}
        </>}
        {panel==='bag' && <>{alert}
          {!bag.length && <p>{c.empty}</p>}
          {bag.map(({sku,qty,cents})=><div className="mkRow" key={sku}>
            <img src={pictures[groupOf(sku)]} alt=""/>
            <div><b>{label(sku,c)}</b><div className="mkQty">
              <button aria-label={c.fewer+' · '+label(sku,c)} disabled={qty<=1} onClick={()=>change(sku,qty-1)}><Minus size={15}/></button>{qty}
              <button aria-label={c.extra+' · '+label(sku,c)} disabled={qty>=(items?.find(p=>p.sku===sku)?.limit||0)} onClick={()=>change(sku,qty+1)}><Plus size={15}/></button>
            </div></div>
            <div><b>{money(cents*qty)}</b><button className="mkRemove" onClick={()=>change(sku,0)}>{c.remove}</button></div>
          </div>)}
          {!!bag.length && <><Sum lines={bag} c={c}/><small>{c.taxes}</small>
            <button className="mkBtn mkFull" disabled={!items?.length} onClick={()=>{warn(null);open('pickup')}}>{c.proceed}<ArrowRight size={18}/></button></>}
          <button className="mkLink" onClick={dismiss}>{c.more}</button>
        </>}
        {panel==='pickup' && <form onSubmit={submit} autoComplete={demo?'off':'on'}>
          {place}<Lines lines={bag} c={c}/><small>{c.taxes}</small>
          {demo&&<p className="mkDemo">{c.test}</p>}
          <label>{c.name}<input required maxLength={60} value={name} disabled={sending} onChange={e=>setName(e.target.value)} autoComplete={demo?'off':'given-name'}/></label>
          <label>{c.tel}<input required type="tel" maxLength={24} value={phone} disabled={sending} onChange={e=>setPhone(e.target.value)} autoComplete={demo?'off':'tel'}/></label>
          <input type="text" name="website" tabIndex={-1} hidden autoComplete="off"/>
          <p>{c.hold}</p>{alert}
          <button type="submit" className="mkBtn mkFull" disabled={sending}>{sending?c.sending:demo?c.simulate:c.submit}<ArrowRight size={18}/></button>
          <button type="button" className="mkLink" disabled={sending} onClick={()=>{warn(null);open('bag')}}><ArrowLeft size={15}/>{c.back}</button>
        </form>}
        {panel==='success' && receipt && <>
          <CheckCircle2 size={44} color="#008664"/><p role="status">{demo?c.safe:c.received}</p>
          <div className="mkReceipt"><strong>{demo?c.staff:c.ref}</strong>
            <p>{receipt.reference}{demo && <><br/>{name} · {phone}</>}</p><Lines lines={receipt.lines} c={c}/>
          </div>{place}<button type="button" className="mkBtn mkFull" onClick={dismiss}>{c.more}</button>
        </>}
      </div>
    </dialog>
  </main>;
}

type Pickup = {
  id:string; customer_name:string; customer_phone:string; lines:Line[];
  language:string; status:'pending'|'confirmed'; created_at:string;
};
export function PickupInbox({adminKey}:{adminKey:string}){
  const [rows,setRows]=useState<Pickup[]>([]);
  const [busy,working]=useState(false);
  const [error,failed]=useState(false);
  const [disabled,disable]=useState(false);
  async function request(row?:Pickup,status?:string) {
    working(true);failed(false);
    const url='/api/shop?action=staff';
    const headers={'x-cellztech-admin-key':adminKey,'Content-Type':'application/json'};
    try {
      if(row){
        const response=await fetch(url,{method:'PATCH',headers,body:JSON.stringify({id:row.id,previous:row.status,status})});
        if(!response.ok) throw new Error();
      }
      const result=await fetch(url,{headers,cache:'no-store'});
      if(!result.ok) throw new Error();
      const data=await result.json();
      disable(data.disabled===true);setRows(data.rows);
    } catch {failed(true)} finally {working(false)}
  }
  useEffect(()=>{if(adminKey && !demo) void request()},[adminKey]);
  if(demo||!adminKey||disabled) return null;
  return <section className="mkInbox">
    <h2>Pickup requests · {rows.length}</h2><button disabled={busy} onClick={()=>request()}>Refresh</button>
    <p>Check stock and call the customer before confirming. Record the sale in RepairDesk at pickup. These buttons only update this list.</p>
    {error&&<p role="alert">Could not verify the pickup inbox. Check setup and refresh.</p>}
    {rows.map(row=><article key={row.id}>
      <strong>PU-{row.id.slice(0,8).toUpperCase()} · {row.status} · {row.language.toUpperCase()}</strong>
      <p>{new Date(row.created_at).toLocaleString('en-US',{timeZone:'America/Chicago'})} CT</p>
      <p>{row.customer_name} · <a href={'tel:'+row.customer_phone}>{row.customer_phone}</a></p>
      <Lines lines={row.lines} c={market.en}/>
      <button disabled={busy} onClick={()=>request(row,row.status==='pending'?'confirmed':'collected')}>{row.status==='pending'?'Mark confirmed':'Mark collected'}</button>
      <button disabled={busy} onClick={()=>{if(window.confirm('Cancel this pickup request?'))void request(row,'cancelled')}}>Cancel request</button>
    </article>)}
  </section>;
}
