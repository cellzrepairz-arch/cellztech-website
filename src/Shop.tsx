import React, {useEffect, useRef, useState} from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, ChevronDown, MapPin, Minus, Phone, Plus, Search, ShoppingBag, Store, X } from 'lucide-react';
import previewCatalog from '../shared/store.json';
import { CustomerAccess, access, authRequest, type Entry } from './CustomerAccess';
import {market} from './market-copy';
import type {SiteLanguage} from './site-copy';
import './shop.css';
import {accountText} from './account-copy';
import {AccountNav,AccountPanel,Delivery,AddressFields,ShippingInbox,type Order,type View} from './ShopAccount';

type Sku=keyof typeof previewCatalog;
export type Catalog=typeof previewCatalog;
type Price={sku:Sku; cents:number; limit:number};
export type Line=Pick<Price,'sku'|'cents'> & {qty:number};
type Group='plus'|'max'|'case'|'cable'|'clear'|'privacy';
type Panel='detail'|'bag'|'pickup'|'success';
type Copy=typeof market.en;
const groups:Group[]=['plus','max','case','cable','clear','privacy'];
const pictures:Record<Group,string>={
  plus:'/shop-plus.webp',max:'/shop-pro-max.webp',case:'/shop-case.webp',cable:'/shop-cable.webp',
  clear:'/shop-clear.webp',privacy:'/shop-privacy.webp'
};
const phoneGroup=(g:Group)=>g==='plus'||g==='max';
const detail=(g:Group,c:Copy)=>g==='case'?c.caseCopy:g==='cable'?c.cableCopy:g==='clear'?c.clearCopy:g==='privacy'?c.privacyCopy:c.phone;
function productLabel(products:Catalog,sku:Sku,c:Copy) {
  const product=products[sku];
  if(!product)return sku;
  const g=product.group as Group;
  return g==='plus'||g==='max'?product.variant:c[g]+' · '+product.variant;
}
const money=(n:number)=>'$'+(n/100).toFixed(2);
const demo=import.meta.env.CT_PREVIEW || import.meta.env.DEV;
type ShopData={items:Price[];catalog:Catalog;expiresAt:number;last4:string;historyEnabled:boolean;shipping:boolean};
function sampleShop():ShopData {
  const sample:Record<Sku,number>={'phone-plus':54900,'phone-max':64900,'case-plus':1999,'case-max':1999,'usb-3':1299,'usb-6':1599,'clear-plus':1499,'privacy-plus':1999,'privacy-max':2199};
  const items=(Object.keys(previewCatalog) as Sku[]).map(sku=>({sku,cents:sample[sku],limit:phoneGroup(previewCatalog[sku].group as Group) || sku==='privacy-plus'?1:3}));
  return {items,catalog:previewCatalog,expiresAt:Date.now()+1200000,last4:'0116',historyEnabled:true,shipping:true};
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
function Lines({lines,c,products}:{lines:Line[],c:Copy,products:Catalog}) {
  return <>{lines.map(l=><div key={l.sku} className="mkLine"><span>{l.qty} × {productLabel(products,l.sku,c)}</span><strong>{money(l.cents*l.qty)}</strong></div>)}<Sum lines={lines} c={c}/></>;
}

export function ShopPage({lang}:{lang:SiteLanguage}) {
  const [state,setState]=useState<Entry|ShopData>(demo?'login':'loading');
  const [version,refresh]=useState(0);
  const current=useRef(0);
  const close=(entry:Entry='expired')=>{current.current++;setState(entry)};
  useEffect(()=>{
    // Remove legacy bags. Private inventory and prices now live in memory only.
    try{sessionStorage.removeItem('ct-bag-v1');sessionStorage.removeItem('ct-test-bag-v1')}catch{}
    const onStorage=(e:StorageEvent)=>{if(e.key==='ct-store-out')close('login')};
    const onReturn=(e:PageTransitionEvent)=>{if(e.persisted){close('loading');refresh(i=>i+1)}};
    window.addEventListener('storage',onStorage);
    window.addEventListener('pageshow',onReturn);
    return ()=>{window.removeEventListener('storage',onStorage);window.removeEventListener('pageshow',onReturn)};
  },[]);
  useEffect(()=>{
    if(import.meta.env.CT_PREVIEW || import.meta.env.DEV){setState(version?sampleShop():'login');return}
    const id=++current.current;
    const abort=new AbortController();
    const timer=setTimeout(()=>abort.abort(),24000);
    setState('loading');
    fetch('/api/shop',{cache:'no-store',credentials:'same-origin',signal:abort.signal}).then(async r=>{
      if(id!==current.current)return;
      if(r.status===401){setState('login');return}
      if(!r.ok)throw new Error();
      const data=await r.json();
      if(!Array.isArray(data.items)||!data.catalog||!Number.isSafeInteger(data.expiresAt)||!/^\d{4}$/.test(data.last4))throw new Error();
      if(id===current.current)setState(data);
    }).catch(()=>{if(id===current.current)setState('closed')}).finally(()=>clearTimeout(timer));
    return ()=>{clearTimeout(timer);current.current++;abort.abort()};
  },[version]);
  useEffect(()=>{
    if(typeof state==='string')return;
    const check=()=>{if(Date.now()>=state.expiresAt)close()};
    const timer=setTimeout(()=>close(),Math.max(0,state.expiresAt-Date.now()));
    document.addEventListener('visibilitychange',check);
    return ()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',check)};
  },[state]);
  async function logout(){
    close('loading');
    try{localStorage.setItem('ct-store-out',String(Date.now()))}catch{}
    try{setState((import.meta.env.CT_PREVIEW || import.meta.env.DEV)||await authRequest('sign-out',{})?'login':'logoutError')}catch{setState('logoutError')}
  }
  const reload=()=>refresh(i=>i+1);
  if(typeof state==='string')return <CustomerAccess lang={lang} state={state} refresh={reload} logout={logout}/>;
  return <MemberShop lang={lang} data={state} logout={logout} expire={()=>close()} reload={reload}/>;
}

function MemberShop({lang,data,logout,expire,reload}:{lang:SiteLanguage;data:ShopData;logout:()=>void;expire:()=>void;reload:()=>void}){
  const c=market[lang],a=access[lang],t=accountText(lang);
  const [tab,go]=useState<View>('shop');
  const [orders,setOrders]=useState<Order[]>([]);
  const [ship,setShip]=useState(false);
  const [items,setItems]=useState<Price[]>(data.items);
  const [products,setProducts]=useState<Catalog>(data.catalog);
  const groupOf=(sku:Sku)=>products[sku].group as Group;
  const title=(g:Group,c:Copy)=>g==='plus'||g==='max'?Object.values(products).find(p=>p.group===g)?.variant||'':c[g];
  const label=(sku:Sku,c:Copy)=>productLabel(products,sku,c);
  const [bag,setBag]=useState<Line[]>([]);
  const [category,filter]=useState(()=>{
    const value=new URLSearchParams(window.location.search).get('category');
    return value==='phones'||value==='accessories'?value:'all';
  });
  const [search,find]=useState('');
  const [options,select]=useState<Partial<Record<Group,Sku>>>({});
  const [group,show]=useState<Group>('plus');
  const [panel,open]=useState<Panel|null>(null);
  const [name,setName]=useState(demo?'Alex Example':'');
  const [receipt,finish]=useState<{reference:string;lines:Line[]}|null>(null);
  const [error,warn]=useState<'invalid'|'address'|'stale'|'failure'|null>(null);
  const [sending,setSending]=useState(false);
  const submission=useRef({key:'',id:''});
  const dialog=useRef<HTMLDialogElement>(null);
  const heading=useRef<HTMLHeadingElement>(null);

  useEffect(()=>{
    const d=dialog.current;
    if(!d)return;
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
    if(panel==='success') { finish(null);setShip(false);if(!demo)setName('') }
    warn(null);open(null);
  }
  async function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    if(sending||!bag.length) return;
    if(!name.trim() || /[<>]/.test(name)){warn('invalid');return}
    setSending(true);warn(null);
    try {
      const form=new FormData(e.currentTarget);
      const address=Object.fromEntries(['street','unit','city','state','zip'].map(k=>[k,String(form.get(k)||'').trim()]));
      let reference='TEST-2027';
      if(!(import.meta.env.CT_PREVIEW || import.meta.env.DEV)){
        const payload={lang,name:name.trim(),lines:bag,website:form.get('website'),...(ship?{delivery:'ship',address}:{})};
        const key=JSON.stringify(payload);
        if(submission.current.key!==key) submission.current={key,id:crypto.randomUUID()};
        const r=await fetch('/api/shop',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...payload,id:submission.current.id}),signal:AbortSignal.timeout(18000)});
        if(r.status===401||r.status===403){expire();return}
        if(r.status===400&&ship){warn('address');return}
        const data=await r.json();
        if(r.status===409 && data.changed && Array.isArray(data.items)) {
          setItems(data.items);setProducts(data.catalog);setBag(refreshBag(bag,data.items));warn('stale');open('bag');return;
        }
        if(!r.ok||!data.ok||!data.reference) throw new Error();
        reference=data.reference;
      }else if(ship){
        reference='DEMO-'+(1001+orders.length);
        setOrders([{reference,date:Date.now(),status:'review',city:address.city,state:address.state,lines:bag,subtotal:amount(bag),
          shipping:null,tax:null,total:null,invoice:null,carrier:null,tracking:null},...orders]);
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
  const alert=error && <p role="alert" className="mkAlert">{error==='invalid'?a.required:error==='address'?t.checkAddress:c[error]}</p>;
  const caption=panel==='pickup'?data.shipping?t.action:c.checkout:panel==='detail'?title(group,c):panel==='success'?ship?demo?t.testSend:t.sent:demo?c.done:c.result:c.bagTitle;
  return <main id="main-content" className="mk">
    <div className="ctMember"><div className="ctWrap">
      <span><CheckCircle2 size={17}/>{a.verified} ••{data.last4}</span>
      <button type="button" className="mkLink" onClick={logout}>{a.out}</button>
    </div></div>
    <AccountNav view={tab} go={go} history={data.historyEnabled} shipping={data.shipping} t={t}/>
    {tab!=='shop'?<AccountPanel key={tab} section={tab} lang={lang} expire={expire} shop={()=>go('shop')} orders={orders}
      setOrders={setOrders} catalog={products} product={sku=>label(sku,c)}
      renderLines={(lines,catalog)=><Lines lines={lines} c={c} products={catalog}/>}/>:<>
    <div className="mkHead"><div className="ctWrap">
      <div className="mkPin"><Store size={17}/>{data.shipping?'CellzTech · Chicago':c.place}</div>
      <h1>{c.title}</h1><p>{data.shipping?t.delivery:c.intro}</p>
      {!!items?.length && <p className="mkFine">{c.photo}</p>}
    </div></div>
    <div className="ctWrap mkBody">
      {demo&&<div className="mkDemo">{c.demo}</div>}
      <div className="mkTools">
        <div className="mkFilters">{(['all','phones','accessories'] as const).map(key=>
          <button type="button" key={key} aria-pressed={category===key} onClick={()=>filter(key)}>{c[key]}</button>)}</div>
        <label className="mkSearch"><Search size={18}/><input type="search" value={search} aria-label={c.search} placeholder={c.search} onChange={e=>{find(e.target.value);select({})}}/></label>
        <button type="button" className="mkBtn mkBag" disabled={!items?.length && !bag.length} onClick={()=>open('bag')}><ShoppingBag size={18}/>{c.bag}<span>{count}</span></button>
      </div>
      {!panel && alert}
      {!items ? <p role="status">{c.loading}</p> : !items.length ? <div className="mkEmpty">
        <p>{c.offline}</p><a className="mkBtn" href="tel:7734137489"><Phone size={17}/>773-413-7489</a>
        <button className="mkLink" onClick={reload}>{c.retry}</button>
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
            <button className="mkBtn mkFull" disabled={!items?.length} onClick={()=>{warn(null);open('pickup')}}>{data.shipping?t.action:c.proceed}<ArrowRight size={18}/></button></>}
          <button className="mkLink" onClick={dismiss}>{c.more}</button>
        </>}
        {panel==='pickup' && <form onSubmit={submit} autoComplete={demo?'off':'on'}>
          {data.shipping&&<Delivery t={t} ship={ship} select={v=>{setShip(v);warn(null)}} busy={sending}/>}
          {!ship&&place}<Lines products={products} lines={bag} c={c}/><small>{ship?t.quote:c.taxes}</small>
          {demo&&<p className="mkDemo">{ship?t.demo:c.test}</p>}
          <label>{ship?t.name:c.name}<input required maxLength={60} value={name} disabled={sending} onChange={e=>setName(e.target.value)} autoComplete={demo?'off':ship?'shipping name':'given-name'} readOnly={demo&&ship}/></label>
          {ship&&<AddressFields t={t} busy={sending}/>}
          <p>{a.verified} ••{data.last4}</p>
          <input type="text" name="website" tabIndex={-1} hidden autoComplete="off"/>
          {!ship&&<p>{c.hold}</p>}{alert}
          <button type="submit" className="mkBtn mkFull" disabled={sending}>{sending?c.sending:ship?demo?t.testSend:t.send:demo?c.simulate:c.submit}<ArrowRight size={18}/></button>
          <button type="button" className="mkLink" disabled={sending} onClick={()=>{warn(null);open('bag')}}><ArrowLeft size={15}/>{c.back}</button>
        </form>}
        {panel==='success' && receipt && <>
          <CheckCircle2 size={44} color="#008664"/><p role="status">{ship?demo?t.demo:t.quote:demo?c.safe:c.received}</p>
          <div className="mkReceipt"><strong>{demo&&!ship?c.staff:c.ref}</strong>
            <p>{receipt.reference}{demo && <><br/>{name} · 312-555-0116</>}</p><Lines products={products} lines={receipt.lines} c={c}/>
          </div>{ship?<button type="button" className="mkBtn mkFull" onClick={()=>{dismiss();go('orders');window.scrollTo(0,0)}}>{t.orders}<ArrowRight size={18}/></button>:
            <>{place}<button type="button" className="mkBtn mkFull" onClick={dismiss}>{c.more}</button></>}
        </>}
      </div>
    </dialog></>}
  </main>;
}

type Pickup = {
  id:string; customer_name:string; customer_phone:string; lines:Line[];
  language:string; status:'pending'|'confirmed'; created_at:string;
};
export function PickupInbox({adminKey}:{adminKey:string}){
  const [rows,setRows]=useState<Pickup[]>([]);
  const [products,setProducts]=useState<Catalog>({} as Catalog);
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
      disable(data.disabled===true);setProducts(data.catalog||{});setRows(data.rows);
    } catch {failed(true)} finally {working(false)}
  }
  useEffect(()=>{if(adminKey && !demo) void request()},[adminKey]);
  if(demo||!adminKey) return null;
  return <><ShippingInbox adminKey={adminKey} renderLines={(lines,catalog)=><Lines lines={lines} products={catalog} c={market.en}/>}/>
    {!disabled&&<section className="mkInbox">
    <h2>Pickup requests · {rows.length}</h2><button disabled={busy} onClick={()=>request()}>Refresh</button>
    <p>Check stock and call the customer before confirming. Record the sale in RepairDesk at pickup. These buttons only update this list.</p>
    {error&&<p role="alert">Could not verify the pickup inbox. Check setup and refresh.</p>}
    {rows.map(row=><article key={row.id}>
      <strong>PU-{row.id.slice(0,8).toUpperCase()} · {row.status} · {row.language.toUpperCase()}</strong>
      <p>{new Date(row.created_at).toLocaleString('en-US',{timeZone:'America/Chicago'})} CT</p>
      <p>{row.customer_name} · <a href={'tel:'+row.customer_phone}>{row.customer_phone}</a></p>
      <Lines products={products} lines={row.lines} c={market.en}/>
      <button disabled={busy} onClick={()=>request(row,row.status==='pending'?'confirmed':'collected')}>{row.status==='pending'?'Mark confirmed':'Mark collected'}</button>
      <button disabled={busy} onClick={()=>{if(window.confirm('Cancel this pickup request?'))void request(row,'cancelled')}}>Cancel request</button>
    </article>)}
  </section>}</>;
}
