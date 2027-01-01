import { createHash } from 'node:crypto';
import { models, quote } from '../lib/buyback.js';
import { safeOrigin, configured, rateKey, rpc } from '../lib/promo-core.js';

export const config = {maxDuration: 20};
const mailSettings = () => ({
  from:process.env.CELLZTECH_FROM_EMAIL || process.env.RESEND_FROM_EMAIL,
  to:process.env.CELLZTECH_NOTIFY_EMAIL || process.env.REPAIR_TO_EMAIL,
  token:process.env.RESEND_API_KEY
});
function acceptsRequests() {
  return process.env.VERCEL_ENV !== 'preview' && Object.values(mailSettings()).every(Boolean) && configured();
}
const label = {mint:'Like new', light:'Light wear',wear:'Heavy wear',glass:'Cracked front glass',display:'Display / touch issue',parts:'Not working',other:'Additional issue or unknown'};
const clean = (value,max) => typeof value==='string' && value.length<=max && !/[\x00-\x1f\x7f<>]/.test(value) ? value.trim() : '';
const responseFor = q => ({...q,checkedAt:Date.now(),canRequest:acceptsRequests()});

export default async function handler(req,res) {
  res.setHeader('Cache-Control','private, no-store, max-age=0');
  res.setHeader('X-Content-Type-Options','nosniff');
  const send=(status,body)=>res.status(status).json(body);
  if (req.method!=='POST') {res.setHeader('Allow','POST'); return send(405,{error:'method'});}
  if (!safeOrigin(req)) return send(403,{error:'origin'});
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) return send(415,{error:'type'});
  if (Number(req.headers['content-length'])>4096) return send(413,{error:'size'});
  let body = req.body;
  if (typeof body==='string') {
    try { body=JSON.parse(body); } catch { return send(400,{error:'input'}); }
  }
  if (!body || Array.isArray(body) || typeof body!=='object') return send(400,{error:'input'});
  const {action,device,language}=body;
  const other=device?.model==='other';
  const result=other ? {price:null,reason:'inspection'} : quote(device);
  if (!result) return send(400,{error:'device'});
  const ip=String(req.headers['x-vercel-forwarded-for'] || req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'local').split(',')[0].trim().slice(0,80);
  if (action!=='quote' && action!=='callback') return send(400,{error:'action'});
  // Apply the same limit to callback repricing as to lookups. Never return a
  // whole review and never send the client a credential or pricing formula.
  if (result.price!==null && process.env.VERCEL_ENV==='production') {
    if (!configured()) return send(503,{error:'unavailable'});
    try {
      const allowed=await rpc('cellztech_promo_rate_limit',{
        p_key:'buyback:quote:'+rateKey(ip), p_seconds:3600, p_limit:40
      });
      if (allowed!==true) return send(429,{error:'limit'});
    } catch {return send(503,{error:'unavailable'});}
  }
  if (action==='quote') return send(200,responseFor(result));
  if (!acceptsRequests()) return send(503,{error:'disabled'});
  if (body.visiblePrice!==result.price) return send(409,responseFor(result));
  const name=clean(body.name,60);
  const phone=clean(body.phone,26).replace(/[(). +\-]/g,'').replace(/^1(?=\d{10}$)/,'');
  const description=clean(body.description,120);
  if (body.website || body.consent!==true || !name || !/^[2-9]\d{2}[2-9]\d{6}$/.test(phone) ||
      !['en','pl','es','uk'].includes(language) || (other && !description)) return send(400,{error:'details'});

  // Only staff receive a request. No device identifier, marketing signup or POS write.
  try {
    const checks=await Promise.all([[ip,12],[phone,3]].map(([value,count],i)=>rpc('cellztech_promo_rate_limit',{
      p_key:'buyback:'+i+':'+rateKey(value), p_seconds:3600, p_limit:count
    })));
    if (checks.some(v=>v!==true)) return send(429,{error:'limit'});
    const model=other?'Other device':models[device.model].name;
    const summary=other?description:[model, device.size==='any'?'All capacities':device.size,
        ['unlocked','unknown','locked'].includes(device.variant)?device.variant:'carrier locked / '+device.variant,
        label[device.condition]].join(' · ');
    const amount=result.price===null?'Check in store':'$'+result.price+' estimate only';
    const text=['Buyback callback requested',summary,amount,'Customer: '+name,'Phone: '+phone,'Preferred language: '+language.toUpperCase(),
      'Customer agreed to contact about this request. Verify device ownership, carrier and condition before offering payment.'].join('\n');
    const {to,from,token}=mailSettings();
    const dedupe=createHash('sha256').update(text+Math.floor(Date.now()/300000)).digest('hex');
    const sent=await fetch('https://api.resend.com/emails',{method:'POST',signal:AbortSignal.timeout(7500),
      headers:{Authorization:'Bearer '+token,'Content-Type':'application/json','Idempotency-Key':'phone-buyback-'+dedupe},
      body:JSON.stringify({to:[to],from,subject:'CellzTech buyback • '+model,text})});
    if (!sent.ok || !(await sent.json()).id) return send(502,{error:'delivery'});
    return send(200,{ok:true});
  } catch {return send(503,{error:'unavailable'});}
}
