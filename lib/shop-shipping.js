import {invoiceForOrder} from './shop-receipts.js';
import {catalogFor} from './shop-inventory.js';

const states=new Set('AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' '));
const part=(v,len)=>typeof v==='string' && v.trim().length<=len && !/[\x00-\x1f<>]|\d{13,}/.test(v)?v.trim():'';
export function shippingAddress(value){
  if(!value||typeof value!=='object')return null;
  const {street,unit='',city,state,zip}=value;
  const address={street:part(street,100),unit:part(unit,40),city:part(city,60),state:part(state,2).toUpperCase(),zip:part(zip,10)};
  if(address.street.length<3||!address.city||!states.has(address.state)||!/^\d{5}(-\d{4})?$/.test(address.zip)||
    (unit!==''&&!address.unit))return null;
  return address;
}
export function reference(id){return 'SH-'+id.slice(0,8).toUpperCase()}
const columns='id,created_at,customer_name,customer_phone,customer_id,address,lines,language,subtotal_cents,status,shipping_cents,tax_cents,total_cents,invoice_number,carrier,tracking';
const shopTable='website_shipping_orders';
async function shippingDB(query,method='GET',body){
  const {SUPABASE_URL:url,SUPABASE_SERVICE_ROLE_KEY:key}=process.env;
  if(!key||!url)throw new Error('Storage unavailable');
  return fetch(url.replace(/\/+$/,'')+'/rest/v1/'+shopTable+'?'+query,{
    method,cache:'no-store',signal:AbortSignal.timeout(4500),
    headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',
      Prefer:method==='PATCH'?'return=representation':'return=minimal'},
    body:body?JSON.stringify(body):undefined
  });
}
async function read(query){
  const r=await shippingDB(query);
  if(!r.ok)throw new Error('Could not read orders');
  const rows=await r.json();
  if(!Array.isArray(rows))throw new Error('Incomplete orders');
  return rows;
}
const sameLines=(a,b)=>a?.length===b.length&&b.every(line=>a.some(x=>
  x.sku===line.sku && x.cents===line.cents && x.qty===line.qty));
export async function saveShipment(order,res){
  const r=await shippingDB('','POST',order);
  if(r.status===409){
    const [old]=await read('id=eq.'+order.id+'&customer_id=eq.'+order.customer_id+'&limit=1');
    if(!old||!['customer_id','customer_name','customer_phone','subtotal_cents'].every(k=>old[k]===order[k])||
       !Object.keys(order.address).every(k=>order.address[k]===old.address[k])||!sameLines(old.lines,order.lines)){
      return res.status(409).json({ok:false});
    }
  }else if(!r.ok)throw new Error('Order not saved');
  return res.status(200).json({ok:true,reference:reference(order.id)});
}

export async function myShipments(member,page){
  const rows=await read('select='+columns+'&customer_id=eq.'+member.customerId+'&customer_phone=eq.'+member.phone+
      '&order=created_at.desc,id.desc&limit=21&offset='+((page-1)*20));
  const orders=rows.slice(0,20).filter(r=>r.customer_id===member.customerId&&r.customer_phone===member.phone).map(r=>({
    reference:reference(r.id),date:Date.parse(r.created_at),status:r.status,city:r.address.city,state:r.address.state,
    lines:r.lines,subtotal:r.subtotal_cents,shipping:r.shipping_cents,tax:r.tax_cents,total:r.total_cents,
    invoice:r.invoice_number,carrier:r.carrier,tracking:r.tracking
  }));
  return {orders,catalog:catalogFor(orders.flatMap(o=>o.lines)),next:rows.length>20?page+1:null};
}

// Called only after the same staff authentication as the private pickup inbox.
export async function shippingStaff(req,res){
  const error=(status,reason)=>res.status(status).json({ok:false,reason});
  if(req.method==='GET'){
    if(process.env.CELLZTECH_SHIPPING_ENABLED!=='true')return res.status(200).json({disabled:true,rows:[]});
    const rows=await read('select='+columns+'&status=in.(review,invoiced,paid)&order=created_at.asc&limit=100');
    return res.status(200).json({rows,catalog:catalogFor(rows.flatMap(o=>o.lines))});
  }
  if(req.method!=='PATCH')return error(405,'method');
  if(process.env.CELLZTECH_SHIPPING_ENABLED!=='true')return error(403,'disabled');
  const {id,previous,status,invoice,shipping,carrier,tracking,reviewed}=req.body||{};
  if(!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id)||
     !((previous==='review' && ['invoiced','cancelled'].includes(status))||
       (previous==='invoiced' && status==='paid')||(previous==='paid' && status==='shipped')))return error(400,'transition');
  const filter='id=eq.'+id+'&status=eq.'+previous;
  const [order]=await read(filter+'&limit=1');
  if(!order || order.id!==id || order.status!==previous)return error(409,'changed');
  const change={status,updated_at:new Date().toISOString()};
  if(status!=='cancelled'){
    if(reviewed!==true)return error(400,'review');
    const linking=status==='invoiced';
    const number=linking?part(invoice,40):order.invoice_number;
    const fee=linking?shipping:order.shipping_cents;
    const checked=await invoiceForOrder(order,number,fee,!linking);
    if(!checked)return error(409,'invoice');
    Object.assign(change,checked);
    if(status==='shipped'){
      if(!['UPS','USPS','FedEx'].includes(carrier)||typeof tracking!=='string'||!/^[0-9A-Z]{8,34}$/.test(tracking))return error(400,'tracking');
      Object.assign(change,{carrier,tracking});
    }
  }
  const result=await shippingDB(filter+'&select=id','PATCH',change);
  if(result.status===409)return error(409,'linked');
  if(!result.ok)throw new Error('Order update failed');
  if((await result.json())?.[0]?.id!==id)return error(409,'changed');
  return res.status(200).json({ok:true});
}
