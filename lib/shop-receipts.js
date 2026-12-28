import {repairDeskFetch} from '../api/repairdesk-oauth-utils.js';

const goodNumber=value=>(typeof value==='string'||Number.isSafeInteger(value))&&/^[a-z0-9][a-z0-9_-]{0,39}$/i.test(String(value??''));
const id=value=>(typeof value==='string'||Number.isSafeInteger(value))&&/^[1-9]\d{0,17}$/.test(String(value??''))?String(value):'';
export function moneyCents(value){
  if(typeof value!=='string'&&typeof value!=='number')return null;
  const raw=String(value).trim().replace(/^\((.+)\)$/,'-$1');
  if(!/^-?\$?(?:\d{1,8}|\d{1,3}(?:,\d{3}){1,2})(?:\.\d{1,2}0*)?$/.test(raw))return null;
  const [d,f='']=raw.replace(/[$,-]/g,'').split('.');
  return (raw.startsWith('-')?-1:1)*(Number(d)*100+Number(f.padEnd(2,'0').slice(0,2)));
}

function belongs(summary,customerId){
  // Phone is a search filter only. Referrers, walk-ins and ambiguous identities never qualify.
  const owners=[summary?.customer?.id,summary?.customer?.cid,summary?.sale_to_customer_id]
    .filter(v=>v!==null && v!==undefined && v!=='' && String(v)!=='0');
  return !!id(customerId) && owners.length>0 && owners.every(v=>id(v)===customerId);
}
function safeName(value) {
  if(typeof value!=='string') return '';
  const clean=value.replace(/\s+/g,' ').trim();
  // Custom item titles sometimes include credentials, serials or subscriber numbers.
  if(/[<>@]|https?:|\b(?:pin|pwd|passcode|password|imei|serial|iccid|imsi|esn|unlock code)\b|(?:\d[\s().+-]*){7,}/i.test(clean))return '';
  return clean.slice(0,100);
}
function lineItem(line){
  const qty=Number(line?.quantity);
  return {name:safeName(line?.name),qty:Number.isFinite(qty)&&Math.abs(qty)<=100000?qty:null,
    unit:moneyCents(line?.price)};
}
function refunded(s){
  const f=s.refund;
  return !!(f && (f===true||f==='1'||Number(f.is_refunded)>0||Number(f.full_refund)>0||
    f.is_refunded==='true'||f.full_refund==='true'||(f.refund_for&&String(f.refund_for)!=='0')||
    (f.refund_order_id&&String(f.refund_order_id)!=='0')));
}
function state(s) {
  const status=String(s.status??'').replace(/\s+/g,'').toLowerCase();
  if(refunded(s)||status==='refunded')return 'refunded';
  if(['paid','partial','unpaid'].includes(status))return status;
  if(status==='partiallypaid')return 'partial';
  return 'other';
}
function timestamp(date){
  const n=Number(date);
  return Number.isInteger(n)&&n>0&&n<10000000000?n*1000:null;
}
export function receiptFor(row,customerId){
  const s=row?.summary;
  if(!belongs(s,customerId)||!goodNumber(s.order_id))return null;
  const total=moneyCents(s.total),date=timestamp(s.created_date);
  if(total===null || !date)return null;
  return {number:String(s.order_id),date,state:state(s),subtotal:moneyCents(s.sub_total),discount:moneyCents(s.discount),
    tax:moneyCents(s.total_tax),total,paid:moneyCents(s.amount_paid),due:moneyCents(s.amount_due),
    lines:Array.isArray(row.line_items)?row.line_items.map(lineItem):[]};
}

async function invoices(params,request){
  const r=await request('/invoices?'+new URLSearchParams(params),{method:'GET',cache:'no-store'});
  if(!r.ok)throw new Error('Invoice service unavailable');
  const data=await r.json();
  if(data?.success===false||Number(data?.statusCode)>=400||!Array.isArray(data?.data?.invoiceData))throw new Error('Invalid invoices');
  return data.data;
}

export async function receiptsFor(member,page,request=repairDeskFetch) {
  // Query both stored US number formats. No date cutoff. Never return provider result counts.
  const results=await Promise.all([member.phone,'1'+member.phone].map(customer_phone=>
    invoices({customer_phone,page:String(page),pagesize:'50',sort_order:'DESC'},request)));
  const byInvoice=new Map();
  let more=false;
  for(const {invoiceData,pagination:p} of results){
    if(p && (p.next_page_exist===true||Number(p.next_page_exist)===1||Number(p.total_pages)>page))more=true;
    if(!p && invoiceData.length===50)more=true;
    for(const row of invoiceData){
      const receipt=receiptFor(row,member.customerId);
      if(receipt)byInvoice.set(receipt.number,receipt);
    }
  }
  return {receipts:[...byInvoice.values()].sort((a,b)=>b.date-a.date),next:more?page+1:null};
}

// Staff associate an invoice they have checked in RepairDesk. A recorded payment,
// a redirect or a screenshot alone cannot authorize an order for shipment.
export async function invoiceForOrder(order,number,shipping,needPaid,request=repairDeskFetch){
  if(!goodNumber(number)||!Number.isSafeInteger(shipping)||shipping<0||shipping>100000)return null;
  const data=await invoices({id:number,pagesize:'2'},request);
  if(data.invoiceData.length!==1||Number(data.pagination?.total_records)>1)return null;
  const row=data.invoiceData[0],s=row.summary,receipt=receiptFor(row,order.customer_id);
  if(!receipt || receipt.number!==number || receipt.state==='refunded' ||
     !Number.isFinite(Date.parse(order.created_at)) || receipt.date+1000<Date.parse(order.created_at) ||
     receipt.tax===null || receipt.tax<0 || receipt.total!==order.subtotal_cents+shipping+receipt.tax ||
     receipt.total<=0 || (order.total_cents!=null && order.total_cents!==receipt.total))return null;
  // Missing or ambiguous refund flags must not authorize shipment.
  const clear=[false,0,'0','false'];
  if(!clear.includes(s.refund?.is_refunded)||!clear.includes(s.refund?.full_refund))return null;
  const paid=receipt.state==='paid' && receipt.paid===receipt.total && receipt.due===0 &&
    /^repairdesk pay(?:ments)?$/i.test(String(s.payment_methods||'').trim());
  if(needPaid&&!paid)return null;
  if(!needPaid&&!paid&&!(receipt.state==='unpaid'&&receipt.due===receipt.total&&receipt.paid===0))return null;
  return {invoice_number:number,shipping_cents:shipping,tax_cents:receipt.tax,total_cents:receipt.total};
}
