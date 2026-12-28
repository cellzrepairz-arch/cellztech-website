import React,{useEffect,useRef,useState} from 'react';
import {createPortal,flushSync} from 'react-dom';
import {ArrowRight,ChevronRight,MapPin,Package,Printer,ReceiptText,RefreshCw,Search,ShoppingBag,Store,Truck} from 'lucide-react';
import {accountText} from './account-copy';
import type {Catalog,Line} from './Shop';
import type {SiteLanguage} from './site-copy';
import './account.css';

const demo=import.meta.env.CT_PREVIEW || import.meta.env.DEV;
type Text=ReturnType<typeof accountText>;
type Amount=number|null;
type Receipt={
  number:string;date:number;state:'paid'|'partial'|'unpaid'|'refunded'|'other';
  subtotal:Amount;discount:Amount;tax:Amount;total:number;paid:Amount;due:Amount;
  lines:{name:string;qty:Amount;unit:Amount}[];
};
export type Order={
  reference:string;date:number;status:'review'|'invoiced'|'paid'|'shipped'|'cancelled';
  city:string;state:string;lines:Line[];subtotal:number;shipping:Amount;tax:Amount;total:Amount;
  invoice:string|null;carrier:string|null;tracking:string|null;
};
type Address={street:string;unit:string;city:string;state:string;zip:string};
type ShowLines=(lines:Line[],catalog:Catalog)=>React.ReactNode;
type Section='receipts'|'orders';
export type View='shop'|Section;
const dollars=(n:number)=>(n<0?'−':'')+'$'+(Math.abs(n)/100).toFixed(2);
const day=(d:number,lang:SiteLanguage)=>new Date(d).toLocaleDateString(lang==='en'?'en-US':lang,
  {month:'short',day:'numeric',year:'numeric',timeZone:'America/Chicago'});

export function AccountNav({view,go,history,shipping,t}:{view:View;go:(v:View)=>void;history:boolean;shipping:boolean;t:Text}){
  if(!history&&!shipping)return null;
  return <div className="ctWrap acNav">
    <button aria-pressed={view==='shop'} onClick={()=>go('shop')}><ShoppingBag size={18}/>{t.shop}</button>
    {history&&<button aria-pressed={view==='receipts'} onClick={()=>go('receipts')}><ReceiptText size={18}/>{t.receipts}</button>}
    {shipping&&<button aria-pressed={view==='orders'} onClick={()=>go('orders')}><Package size={18}/>{t.orders}</button>}
  </div>;
}

export function Delivery({t,ship,select,busy}:{t:Text;ship:boolean;select:(v:boolean)=>void;busy:boolean}){
  return <div className="acDelivery" role="group" aria-label={t.step}>
    <strong>{t.step}</strong>
    <div><button disabled={busy} type="button" aria-pressed={!ship} onClick={()=>select(false)}><Store size={18}/>{t.pickup}</button>
      <button disabled={busy} type="button" aria-pressed={ship} onClick={()=>select(true)}><Truck size={19}/>{t.ship}</button></div>
  </div>;
}
export function AddressFields({t,busy}:{t:Text;busy:boolean}){
  const sample:Address={street:'123 Example Ave',unit:'',city:'Chicago',state:'IL',zip:'60634'};
  const fields=[
    ['street','address-line1',100],['unit','address-line2',40],['city','address-level2',60],
    ['state','address-level1',2],['zip','postal-code',10]
  ] as const;
  return <fieldset disabled={busy} className="acFields"><legend>{t.address}</legend>
    {fields.map(([key,autocomplete,max])=><label key={key}>{t[key]}<input name={key} required={key!=='unit'}
      maxLength={max} minLength={key==='street'?3:undefined} autoComplete={demo?'off':'shipping '+autocomplete}
      pattern={key==='state'?'[A-Za-z]{2}':key==='zip'?'[0-9]{5}(-[0-9]{4})?':undefined}
      placeholder={key==='state'?'IL':undefined} defaultValue={demo?sample[key]:''} readOnly={demo}/></label>)}
  </fieldset>;
}
function AmountRow({title,value,strong=false}:{title:string;value:Amount;strong?:boolean}){
  return value===null?null:<div className={strong?'mkSum':'mkLine'}><span>{title}</span><strong>{dollars(value)}</strong></div>;
}

function samples(t:Text,orders:Order[],product:(sku:Line['sku'])=>string):Receipt[]{
  const example=(n:number,name:string,price:number,tax:number):Receipt=>({
    number:'SAMPLE-'+n,date:Date.UTC(2026,11,n-100,18),state:'paid',subtotal:price,discount:0,tax,
    total:price+tax,paid:price+tax,due:0,lines:[{name,qty:1,unit:price}]
  });
  const shipped=orders.flatMap((o):Receipt[]=>{
    if(!o.total||!o.invoice||!['paid','shipped'].includes(o.status))return [];
    return [{number:o.invoice,date:o.date,state:'paid',subtotal:o.subtotal+(o.shipping||0),discount:0,tax:o.tax,total:o.total,
      paid:o.total,due:0,lines:[...o.lines.map(l=>({name:product(l.sku),qty:l.qty,unit:l.cents})),{name:t.shipping,qty:1,unit:o.shipping}]}];
  });
  return [...shipped,example(119,t.sampleRepair,9900,0),example(114,t.sampleShop,1999,205),example(104,t.samplePlan,3000,0)];
}

function ReceiptDetails({r,t,lang}:{r:Receipt;t:Text;lang:SiteLanguage}){
  const [printing,setPrinting]=useState(false);
  function print(){
    flushSync(()=>setPrinting(true));
    try{window.print()}finally{setPrinting(false)}
  }
  const body=<>
    {demo&&<strong className="acSample">{t.testTitle}</strong>}
    <div className="acMerchant"><b>Cellz<span>Tech</span></b><span className={'acState '+r.state}>{t[r.state]}</span></div>
    <div className="acNote">3412 N Harlem Ave, STE A · Chicago, IL 60634<br/>773-413-7489</div>
    <h2>{r.state==='paid'?t.receipt:t.invoice} #{r.number}</h2>
    <div className="acNote">{day(r.date,lang)}</div>
    <div className="acItems">{r.lines.map(({qty,name,unit},i)=>
      <div key={i} className="mkLine"><span>{name||t.item}</span><strong>{qty!==null?qty+' × ':''}{unit===null?'—':dollars(unit)}</strong></div>)}</div>
    <AmountRow title={t.subtotal} value={r.subtotal}/>
    {!!r.discount&&<AmountRow title={t.discount} value={-Math.abs(r.discount)}/>}
    <AmountRow title={t.tax} value={r.tax}/><AmountRow strong title={t.total} value={r.total}/>
    <AmountRow title={t.paid} value={r.paid}/><AmountRow title={t.due} value={r.due}/>
  </>;
  return <article className="acPaper">{body}
    <button className="mkBtn" onClick={print}><Printer size={17}/>{t.print}</button>
    {printing&&createPortal(<div className="mk" id="ct-print">{body}</div>,document.body)}
  </article>;
}

function ReceiptList({receipts,t,lang}:{receipts:Receipt[];t:Text;lang:SiteLanguage}){
  const [query,setQuery]=useState('');
  const [number,choose]=useState('');
  const matches=receipts.filter(r=>['#'+r.number,...r.lines.map(l=>l.name)].join(' ').toLowerCase().includes(query.toLowerCase().trim()));
  const current=matches.find(r=>r.number===number)||matches[0];
  const detail=useRef<HTMLDivElement>(null);
  return <>
    <div className="acSplit"><div>
      <label className="mkSearch"><Search size={18}/><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={t.search} aria-label={t.search}/></label>
      {!current&&<p className="acNote">{t.empty}</p>}
      {matches.map(r=><button key={r.number} className="acChoice" aria-pressed={current===r} onClick={()=>{
        choose(r.number);
        if(window.matchMedia('(max-width: 760px)').matches)detail.current?.scrollIntoView({block:'start'});
      }}>
        <span><b>{r.lines[0]?.name||t.invoice}</b><small>{day(r.date,lang)} · #{r.number}</small></span>
        <span><b>{dollars(r.total)}</b><small>{t[r.state]}</small></span><ChevronRight size={18}/>
      </button>)}
    </div>
    <div ref={detail} className="acDetail">{current&&<ReceiptDetails r={current} t={t} lang={lang}/>}</div></div>
    <p className="acNote">{t.missing} <a href="tel:7734137489">773-413-7489</a></p>
  </>;
}
function nextExample(o:Order):Order{
  if(o.status==='review'){
    const tax=Math.round(o.subtotal*0.1);
    return {...o,status:'invoiced',invoice:'SAMPLE-'+o.reference,shipping:800,tax,total:o.subtotal+800+tax};
  }
  if(o.status==='invoiced')return {...o,status:'paid'};
  return {...o,status:'shipped',carrier:'USPS',tracking:'SAMPLE000000'};
}
function Shipment({order:o,t,lang,advance,children}:{order:Order;t:Text;lang:SiteLanguage;advance:()=>void;children:React.ReactNode}){
  return <article className="acPaper acOrder">
    <div className="acMerchant"><h2>{o.reference}</h2><span className={'acState '+o.status}>{t[o.status]}</span></div>
    <p className="acNote">{day(o.date,lang)} · <MapPin size={14}/> {o.city}, {o.state}</p>
    {children}
    <AmountRow title={t.shipping} value={o.shipping}/><AmountRow title={t.tax} value={o.tax}/>
    <AmountRow strong title={t.total} value={o.total}/>
    {o.invoice&&<p className="acNote">{t.invoice} #{o.invoice}</p>}
    {o.status==='review'&&<p>{t.quote}</p>}
    {o.status==='invoiced'&&<p>{demo?t.exampleFee:t.checkLink}</p>}
    {o.status==='paid'&&<p>{t.packing}</p>}
    {o.status==='shipped'&&<p><Truck size={18}/> {o.carrier} · <b>{o.tracking}</b></p>}
    {(import.meta.env.CT_PREVIEW || import.meta.env.DEV)&&o.status!=='shipped'&&o.status!=='cancelled'&&
      <button className="mkBtn acAdvance" onClick={advance}>{o.status==='review'?t.advance:o.status==='invoiced'?t.pay:t.dispatch}<ArrowRight size={17}/></button>}
  </article>;
}

type AccountProps={
  lang:SiteLanguage;section:Section;expire:()=>void;shop:()=>void;renderLines:ShowLines;
  orders:Order[];setOrders:(orders:Order[])=>void;catalog:Catalog;product:(sku:Line['sku'])=>string;
};
export function AccountPanel({section,lang,expire,shop,renderLines,orders,setOrders,catalog,product}:AccountProps){
  const t=accountText(lang),history=section==='receipts';
  const [records,show]=useState<Receipt[]>([]);
  const [shipments,setShipments]=useState<Order[]>([]);
  const [products,setProducts]=useState(catalog);
  const [next,setNext]=useState<number|null>(null);
  const [busy,working]=useState(!demo),[error,fail]=useState(false);
  const active=useRef<AbortController>();
  async function load(page=1){
    active.current?.abort();
    const controller=new AbortController();
    active.current=controller;
    working(true);fail(false);
    const timer=setTimeout(()=>controller.abort(),24000);
    try{
      const response=await fetch('/api/shop?action='+section+'&page='+page,{cache:'no-store',credentials:'same-origin',signal:controller.signal});
      if(active.current!==controller)return;
      if(response.status===401||response.status===403){expire();return}
      if(!response.ok)throw new Error();
      const data=await response.json();
      if(active.current!==controller)return;
      if(history){
        const all:Receipt[]=[...(page>1?records:[]),...data.receipts];
        show([...new Map(all.map(r=>[r.number,r])).values()].sort((a,b)=>b.date-a.date));
      }else{
        const all:Order[]=[...(page>1?shipments:[]),...data.orders];
        setShipments([...new Map(all.map(o=>[o.reference,o])).values()]);
        setProducts({...products,...data.catalog});
      }
      setNext(data.next);
    }catch{if(active.current===controller) fail(true)}
    finally{clearTimeout(timer);if(active.current===controller)working(false)}
  }
  useEffect(()=>{
    if(!demo)void load();
    return ()=>{active.current?.abort();active.current=undefined};
  },[section]);
  const rows=demo?orders:shipments;
  return <>
    <div className="mkHead"><div className="ctWrap">
      <div className="mkPin">{history?<ReceiptText size={18}/>:<Package size={18}/>} CellzTech · Chicago</div>
      <h1>{t[section]}</h1><p>{history?t.history:t.orderHelp}</p></div></div>
    <div className="ctWrap acBody">
      {demo?<div className="mkDemo">{t.demo}</div>:<button className="mkLink" disabled={busy} onClick={()=>load()}><RefreshCw size={16}/>{t.refresh}</button>}
      {error&&<p role="alert" className="mkAlert">{t.error}</p>}
      {busy&&<p role="status">{t.loading}</p>}
      {history?((!busy&&!error)||records.length>0)&&<ReceiptList receipts={(import.meta.env.CT_PREVIEW||import.meta.env.DEV)?samples(t,orders,product):records} t={t} lang={lang}/>:
        rows.length?<div className="acGrid">{rows.map(o=><Shipment key={o.reference} order={o} t={t} lang={lang}
          advance={()=>{if(import.meta.env.CT_PREVIEW||import.meta.env.DEV)setOrders(orders.map(x=>x===o?nextExample(o):x))}}>{renderLines(o.lines,products)}</Shipment>)}</div>:
        !busy&&!error&&<div className="mkEmpty"><p>{t.empty}</p><button className="mkBtn" onClick={shop}>{t.shop}<ArrowRight size={16}/></button></div>}
      {next&&<button className="mkBtn" disabled={busy} onClick={()=>load(next)}>{t.more}</button>}
    </div>
  </>;
}

type StaffOrder={
  id:string;created_at:string;customer_name:string;customer_id:string;customer_phone:string;language:string;
  address:Address;lines:Line[];status:'review'|'invoiced'|'paid';invoice_number:string|null;total_cents:Amount;
};
const problems:Record<string,string>={
  invoice:'Check the invoice number, customer, date, shipping fee, total, refunds and RepairDesk Pay status in RepairDesk. Do not ship until verified.',
  changed:'Another staff member updated this order. Refresh to see the latest status.',
  linked:'That invoice is already linked to an order.',tracking:'Check the carrier and tracking number.'
};
export function ShippingInbox({adminKey,renderLines}:{adminKey:string;renderLines:ShowLines}){
  const [rows,show]=useState<StaffOrder[]>([]),[products,catalog]=useState({} as Catalog);
  const [disabled,disable]=useState(false),[busy,working]=useState(false),[error,warn]=useState('');
  async function request(row?:StaffOrder,form?:FormData){
    working(true);warn('');
    const url='/api/shop?action=staff&queue=shipping';
    const headers={'x-cellztech-admin-key':adminKey,'Content-Type':'application/json'};
    try{
      if(row){
        const status=form?({review:'invoiced',invoiced:'paid',paid:'shipped'} as const)[row.status]:'cancelled';
        const change={id:row.id,previous:row.status,status,reviewed:form?.get('reviewed')==='on',
          invoice:form?.get('invoice'),shipping:Math.round(Number(form?.get('fee'))*100),
          carrier:form?.get('carrier'),tracking:String(form?.get('tracking')||'').trim().toUpperCase()};
        const result=await fetch(url,{method:'PATCH',headers,body:JSON.stringify(change)});
        if(!result.ok){warn(problems[(await result.json()).reason]||'Update failed. Verify in RepairDesk before shipping.');return}
      }
      const data=await fetch(url,{headers,cache:'no-store'});
      if(!data.ok)throw new Error();
      const d=await data.json();
      disable(!!d.disabled);catalog(d.catalog||{});show(d.rows);
    }catch{warn('Could not verify shipping orders. Check setup and refresh.')}finally{working(false)}
  }
  useEffect(()=>{if(adminKey&&!demo)void request()},[adminKey]);
  if(demo||!adminKey||disabled)return null;
  return <section className="mkInbox acStaff">
    <h2>Shipping requests · {rows.length}</h2><button disabled={busy} onClick={()=>request()}>Refresh</button>
    <p>Call the verified number to confirm stock and destination. Create the invoice with shipping and tax for the same customer in RepairDesk and send its hosted payment link there. These controls only update the order record. Wait for a successful final payment check before handing the package to the carrier.</p>
    {error&&<p role="alert">{error}</p>}
    {rows.map(r=><article key={r.id+r.status}>
      <strong>SH-{r.id.slice(0,8).toUpperCase()} · {r.status} · {r.language.toUpperCase()}</strong>
      <p>{new Date(r.created_at).toLocaleString('en-US',{timeZone:'America/Chicago'})} CT</p>
      <p>{r.customer_name} · <a href={'tel:'+r.customer_phone}>{r.customer_phone}</a> · RepairDesk #{r.customer_id}<br/>
        {r.address.street} {r.address.unit}, {r.address.city}, {r.address.state} {r.address.zip}</p>
      {renderLines(r.lines,products)}
      {r.invoice_number&&r.total_cents!==null&&<p>Invoice #{r.invoice_number} · Total {dollars(r.total_cents)}</p>}
      <form onSubmit={e=>{e.preventDefault();void request(r,new FormData(e.currentTarget))}}>
        {r.status==='review'&&<>
          <label>RepairDesk invoice number<input name="invoice" maxLength={40} required/></label>
          <label>Shipping charge ($)<input name="fee" type="number" min="0" max="1000" step="0.01" required/></label>
        </>}
        {r.status==='paid'&&<>
          <label>Carrier<select name="carrier"><option>USPS</option><option>UPS</option><option>FedEx</option></select></label>
          <label>Tracking number<input required name="tracking" pattern="[A-Za-z0-9]{8,34}"/></label>
        </>}
        <label><input type="checkbox" name="reviewed" required/> {r.status==='review'?
          'I verified the customer, address, stock, items and total and sent the payment link from RepairDesk.':
          r.status==='invoiced'?'I verified the actual payment in RepairDesk Pay and checked for fraud or refund flags.':
          'I rechecked payment, items and delivery address and prepared the package for immediate carrier handoff.'}</label>
        <button disabled={busy}>{r.status==='review'?'Link invoice':r.status==='invoiced'?'Verify payment':'Record shipment'}</button>
        {r.status==='review'&&<button disabled={busy} type="button" onClick={()=>{if(window.confirm('Cancel this request? Check for an existing invoice or payment in RepairDesk first.'))void request(r)}}>Cancel request</button>}
      </form>
    </article>)}
  </section>;
}
