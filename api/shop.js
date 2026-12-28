import {receiptsFor} from '../lib/shop-receipts.js';
import {myShipments,shippingAddress,shippingStaff,saveShipment} from '../lib/shop-shipping.js';
import { shopAccess, usNumber } from '../lib/shop-access.js';
import { approvedItems, stockReader, catalogFor } from '../lib/shop-inventory.js';
import { repairIdentity } from '../lib/repair-store.js';

const inventory=stockReader();
const languages = ['en','pl','es','uk'];
const validId = id=>typeof id==='string' && !!repairIdentity(id);

function incoming(body, items, phone) {
  if (!body || !validId(body.id) || !languages.includes(body.lang)) return null;
  if (typeof body.name!=='string' || (body.phone!==undefined && usNumber(body.phone)!==phone) || body.website) return null;
  const name=body.name.trim();
  if (name.length<1 || name.length>60 || /[<>\u0000-\u001F]/.test(name) || !/^\d{10}$/.test(phone)) return null;
  if (!Array.isArray(body.lines) || !body.lines.length || body.lines.length>items.length) return null;
  const skus=new Set();
  for (const line of body.lines) {
    const approved=items.find(item=>item.sku===line?.sku);
    if (!approved || skus.has(line.sku) || !Number.isInteger(line.qty) || line.qty<1 || line.qty>approved.cap ||
        !Number.isSafeInteger(line.cents) || line.cents<1) return null;
    skus.add(line.sku);
  }
  return {id:body.id.toLowerCase(), customer_name:name, customer_phone:phone, language:body.lang};
}

async function database(query,method='GET',body) {
  const {SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY:key}=process.env;
  if (!SUPABASE_URL || !key) throw new Error('Storage unavailable');
  return fetch(SUPABASE_URL.replace(/\/+$/,'')+'/rest/v1/website_pickup_requests?'+query,{
    method,headers:{apikey:key,Authorization:'Bearer '+key, 'Content-Type':'application/json',
      Prefer:method==='PATCH'?'return=representation':'return=minimal'},
    body:body?JSON.stringify(body):undefined, cache:'no-store', signal:AbortSignal.timeout(4500)
  });
}

async function staff(req, res) {
  const key=process.env.CELLZTECH_ADMIN_KEY;
  if (!key || req.headers['x-cellztech-admin-key']!==key) return res.status(401).json({ok:false});
  if (req.query?.queue==='shipping') return shippingStaff(req,res);
  if (req.method==='GET') {
    if (!process.env.CELLZTECH_SHOP_ITEMS) return res.status(200).json({disabled:true,rows:[]});
    const r=await database('select=id,created_at,customer_name,customer_phone,language,lines,subtotal_cents,status&status=in.(pending,confirmed)&order=created_at.asc&limit=100');
    if (!r.ok) throw new Error('Unavailable');
    const rows=await r.json();
    return res.status(200).json({rows,catalog:catalogFor(rows.flatMap(r=>r.lines))});
  }
  if (req.method!=='PATCH') return res.status(405).json({ok:false});
  const {id, status, previous}=req.body || {};
  const valid=(previous==='pending' && ['confirmed','cancelled'].includes(status)) ||
    (previous==='confirmed' && ['collected','cancelled'].includes(status));
  if (!validId(id) || !valid) return res.status(400).json({ok:false});
  const r=await database('id=eq.'+id+'&status=eq.'+previous+'&select=id','PATCH',{status,updated_at:new Date().toISOString()});
  if (!r.ok) throw new Error('Unavailable');
  if (!(await r.json()).length) return res.status(409).json({ok:false});
  return res.status(200).json({ok:true});
}

export default async function handler(req,res) {
  res.setHeader('Cache-Control','private, no-store');
  res.setHeader('Vary','Cookie');
  if (process.env.VERCEL_ENV==='preview') return res.status(403).json({ok:false});
  try {
    if (req.query?.action==='staff') return await staff(req,res);
    if (req.method!=='POST' && req.method!=='GET') return res.status(405).json({ok:false});
    if(req.query?.action==='sign-out') {await shopAccess(req,res);return}
    const items=approvedItems();
    const historyEnabled=process.env.CELLZTECH_RECEIPTS_ENABLED==='true';
    const shipping=process.env.CELLZTECH_SHIPPING_ENABLED==='true';
    if ((!items.length && !historyEnabled && !shipping) || !process.env.CELLZTECH_ADMIN_KEY || !process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return res.status(503).json({ok:false});
    const member=await shopAccess(req,res);
    if(!member)return;
    if (req.method==='GET') {
      const action=req.query?.action;
      if(action==='receipts'||action==='orders'){
        const page=req.query?.page??'1';
        if(typeof page!=='string'||!/^\d{1,5}$/.test(page)||Number(page)<1)return res.status(400).json({ok:false});
        if(action==='receipts'&&historyEnabled)return res.status(200).json(await receiptsFor(member,Number(page)));
        if(action==='orders'&&shipping)return res.status(200).json(await myShipments(member,Number(page)));
        return res.status(404).json({ok:false});
      }
      // An inventory outage should not hide a customer's receipts or delivery updates.
      const stock=items.length?await inventory(items).catch(()=>[]):[];
      return res.status(200).json({items:stock,catalog:catalogFor(stock),expiresAt:member.until,last4:member.phone.slice(-4),
        historyEnabled,shipping});
    }
    const delivery=req.body?.delivery??'pickup';
    const address=delivery==='ship'?shippingAddress(req.body?.address):null;
    if(delivery==='ship'&&!shipping)return res.status(403).json({ok:false});
    if(!['pickup','ship'].includes(delivery)||(delivery==='ship'&&!address))return res.status(400).json({ok:false});
    if (!/^application\/json\b/i.test(req.headers['content-type'] || '') || JSON.stringify(req.body||{}).length>4096) return res.status(400).json({ok:false});
    const record=incoming(req.body,items,member.phone);
    if (!record) return res.status(400).json({ok:false});
    const stock=await inventory(items,true);
    const lines=[];
    for (const {sku,qty,cents} of req.body.lines) {
      const current=stock.find(item=>item.sku===sku);
      if (!current || current.cents!==cents || current.limit<qty) return res.status(409).json({changed:true,items:stock,catalog:catalogFor(stock)});
      lines.push({sku,qty,cents:current.cents});
    }
    const subtotal_cents=lines.reduce((n,line)=>n+line.cents*line.qty,0);
    const order={...record,lines,subtotal_cents};
    if(delivery==='ship')return await saveShipment({...order,customer_id:member.customerId,address},res);
    // This is an inquiry only. Do not create an invoice, charge a card or mutate stock.
    const result=await database('','POST',order);
    if (result.status===409) {
      const r=await database('id=eq.'+record.id+'&limit=1');
      if (!r.ok) throw new Error('Could not verify');
      const previous=(await r.json())[0];
      if (!previous || !Object.keys(record).every(key=>record[key]===previous[key]) ||
          previous.lines?.length!==lines.length || !lines.every(({sku,qty,cents})=>
            previous.lines.some(line=>line.sku===sku && line.qty===qty && line.cents===cents))) {
        return res.status(409).json({ok:false});
      }
    } else if (!result.ok) throw new Error('Could not save');
    return res.status(200).json({ok:true,reference:'PU-'+record.id.slice(0,8).toUpperCase()});
  } catch {
    return res.status(503).json({ok:false});
  }
}
