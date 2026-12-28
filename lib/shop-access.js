// Only RepairDesk customers can start a store session. No self-registration or POS writes.
import { createHmac, randomBytes } from 'node:crypto';
import { isIP } from 'node:net';
import { setTimeout as delay } from 'node:timers/promises';
import { waitUntil } from '@vercel/functions';
import { repairDeskFetch } from '../api/repairdesk-oauth-utils.js';

const sessionCookie='__Host-ct-store';
const pendingCookie='__Host-ct-check';
const lifetime=20*60;
const fail=(res,status=401)=>res.status(status).json({ok:false});
const tag=(kind,value)=>createHmac('sha256',process.env.CELLZTECH_SHOP_AUTH_SECRET)
  .update(kind+'|'+value).digest('hex');
const token=()=>randomBytes(32).toString('base64url');
const cookie=(key,value,seconds)=>key+'='+value+'; Max-Age='+seconds+'; Path=/; Secure; HttpOnly; SameSite=Strict';

function readCookie(req,name) {
  const found=String(req.headers.cookie||'').split(';').map(s=>s.trim()).filter(c=>c.startsWith(name+'='));
  const value=found[0]?.slice(name.length+1);
  return found.length===1 && /^[a-zA-Z0-9_-]{43}$/.test(value||'') ? value : null;
}
export function usNumber(raw) {
  if (typeof raw!=='string' || raw.length>24 || !/^\+?[\d (.\-\)]+$/.test(raw.trim())) return '';
  const clean=raw.replace(/\D/g,'').replace(/^1(?=\d{10}$)/,'');
  return /^[2-9]\d{2}[2-9]\d{6}$/.test(clean)?clean:'';
}

function configured() {
  const e=process.env;
  const cutoff=Number(e.CELLZTECH_SHOP_MEMBER_CUTOFF);
  return e.SUPABASE_URL && e.SUPABASE_SERVICE_ROLE_KEY && e.CELLZTECH_ADMIN_KEY &&
    e.CELLZTECH_SHOP_AUTH_SECRET?.length>=32 && Number.isSafeInteger(cutoff) && cutoff>0 &&
    cutoff<=Math.floor(Date.now()/1000) && /^AC[a-f0-9]{32}$/i.test(e.TWILIO_ACCOUNT_SID||'') &&
    /^VA[a-f0-9]{32}$/i.test(e.TWILIO_SHOP_VERIFY_SID||'') && e.TWILIO_AUTH_TOKEN;
}
function sameSite(req) {
  if(req.headers['sec-fetch-site'] && req.headers['sec-fetch-site']!=='same-origin')return false;
  const host=String(req.headers.host||'').toLowerCase();
  const allowed=host==='cellztech.com'||host==='www.cellztech.com'||(host && host===process.env.CELLZTECH_SHOP_TEST_HOST);
  return !!allowed && (req.method==='GET' ? !req.headers.origin || req.headers.origin==='https://'+host :
    req.headers.origin==='https://'+host && /^application\/json\b/i.test(req.headers['content-type']||''));
}
async function db(path,method='GET',body,returnRows=false) {
  const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  const r=await fetch(process.env.SUPABASE_URL.replace(/\/+$/,'')+'/rest/v1/'+path,{
    method,cache:'no-store',signal:AbortSignal.timeout(4000),
    headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',
      ...(returnRows?{Prefer:'return=representation'}:{})},
    body:body?JSON.stringify(body):undefined
  });
  if(!r.ok) throw new Error('Access storage unavailable');
  return method==='GET'||returnRows||path.startsWith('rpc/') ? r.json() : null;
}
async function permitted(req,kind,number) {
  // Use only the platform-supplied address on Vercel. No client-selected X-Forwarded-For.
  const ip=process.env.VERCEL
    ? String(req.headers['x-vercel-forwarded-for']||req.headers['x-real-ip']||'').split(',')[0].trim()
    : req.socket?.remoteAddress;
  if (!ip || !isIP(ip)) return false;
  return (await db('rpc/ct_shop_allow','POST',{
    p_kind:kind,p_address:tag('ip',ip),p_target:tag('target',number)
  }))===true;
}
async function desk(path){
  const r=await repairDeskFetch(path,{method:'GET',cache:'no-store'});
  if (!r.ok) throw new Error('Customer lookup unavailable');
  const data=await r.json();
  if(!data || data.success===false || Number(data.statusCode)>=400 || !data.data) throw new Error('Incomplete lookup');
  return data.data;
}
const contactNumbers=row=>[row.mobile,row.phone].map(usNumber).filter(Boolean);
function active(row) {
  return row && /^[1-9]\d{0,17}$/.test(String(row.cid)) &&
    [undefined,null,'0',0,false].includes(row.forgotten_as_gdpr) &&
    !Number(row.is_deleted) && !Number(row.is_blocked) && !['inactive','deleted','blocked'].includes(String(row.status).toLowerCase());
}
// Older numbers may be stored with or without country code. A partial hit, shared
// number, unknown creation date or post-launch web lead cannot authorize access.
export async function existingCustomer(number) {
  if(!number || usNumber(number)!==number)return null;
  const batches=await Promise.all([number,'1'+number].map(n=>desk('/customers?phone='+n+'&pagesize=2')));
  if(batches.some(rows=>!Array.isArray(rows)||rows.length>1))return null;
  const rows=batches.flat();
  const cutoff=Number(process.env.CELLZTECH_SHOP_MEMBER_CUTOFF);
  if(!rows.length || !rows.every(row=>active(row) && String(row.cid)===String(rows[0].cid) &&
    contactNumbers(row).includes(number) && Number.isSafeInteger(Number(row.created_on)) &&
    Number(row.created_on)>0 && Number(row.created_on)<=cutoff))return null;
  return String(rows[0].cid);
}
async function verifyProvider(path,fields) {
  const {TWILIO_ACCOUNT_SID:account,TWILIO_AUTH_TOKEN:key,TWILIO_SHOP_VERIFY_SID:service}=process.env;
  const r=await fetch('https://verify.twilio.com/v2/Services/'+service+'/'+path,{
    method:'POST',cache:'no-store',signal:AbortSignal.timeout(5500),
    headers:{Authorization:'Basic '+Buffer.from(account+':'+key).toString('base64'),
      'Content-Type':'application/x-www-form-urlencoded'},
    body:new URLSearchParams(fields).toString()
  });
  if(!r.ok)return null;
  const reply=await r.json();
  return reply.service_sid===service && reply.account_sid===account && reply.channel==='sms' &&
    /^VE[0-9a-f]{32}$/i.test(reply.sid||'')?reply:null;
}
const keyFor=(kind,raw)=>'website_shop_access?kind=eq.'+kind+'&token_hash=eq.'+tag(kind,raw);
async function lookup(kind,raw){
  if(!raw)return null;
  const rows=await db(keyFor(kind,raw)+'&select=customer_id,phone_tag,verification_sid,expires_at&limit=1');
  return rows?.length===1 && Date.parse(rows[0].expires_at)>Date.now()?rows[0]:null;
}
async function save(kind,raw,number,cid,sid,seconds){
  const expires=new Date(Date.now()+seconds*1000).toISOString();
  await db('website_shop_access','POST',{kind,token_hash:tag(kind,raw),customer_id:cid,
    phone_tag:tag('phone',number),verification_sid:sid,expires_at:expires});
}
async function sendCode(req,number,raw,locale){
  if(!await permitted(req,'send',number)) return;
  const cid=await existingCustomer(number);
  if(!cid) return;
  const reply=await verifyProvider('Verifications',{To:'+1'+number,Channel:'sms',Locale:locale});
  if(reply?.status!=='pending'||reply.to!=='+1'+number)return;
  await save('check',raw,number,cid,reply.sid,600);
}
async function confirm(req,number,code){
  const raw=readCookie(req,pendingCookie);
  if(!raw || !await permitted(req,'check',number))return null;
  const check=await lookup('check',raw);
  if(!check || check.phone_tag!==tag('phone',number))return null;
  const reply=await verifyProvider('VerificationCheck',{VerificationSid:check.verification_sid,Code:code});
  if(reply?.status!=='approved'||reply.sid!==check.verification_sid||reply.to!=='+1'+number)return null;
  if(await existingCustomer(number)!==check.customer_id)return null;
  // DELETE ... RETURNING atomically consumes the browser challenge, even on concurrent retries.
  const removed=await db(keyFor('check',raw)+'&expires_at=gt.now&select=token_hash','DELETE',null,true);
  if(removed?.length!==1)return null;
  const session=token();
  await save('session',session,number,check.customer_id,check.verification_sid,lifetime);
  return session;
}
async function member(req,raw){
  const session=await lookup('session',raw);
  if(!session || !/^[1-9]\d{0,17}$/.test(session.customer_id))return null;
  const row=await desk('/customers/'+session.customer_id);
  if(!active(row)||String(row.cid)!==session.customer_id)return null;
  const phone=contactNumbers(row).find(n=>tag('phone',n)===session.phone_tag);
  if(!phone)return null;
  return {phone,customerId:session.customer_id,until:Date.parse(session.expires_at)};
}

// Auth endpoints complete the response themselves. Only an active member can
// reach the catalog or pickup handlers below this boundary.
export async function shopAccess(req,res) {
  const action=req.query?.action;
  if(!sameSite(req)){fail(res,403);return null}
  const accountRead=req.method==='GET' && ['receipts','orders'].includes(action);
  if(!accountRead && action!==undefined && (!['send-code','verify-code','sign-out'].includes(action)||req.method!=='POST')){
    fail(res,400);return null;
  }
  if(req.method==='POST' && JSON.stringify(req.body??{}).length>4096){fail(res,400);return null}
  const raw=readCookie(req,sessionCookie);
  if(action==='sign-out'){
    res.setHeader('Set-Cookie',[cookie(sessionCookie,'',0),cookie(pendingCookie,'',0)]);
    if(raw)await db(keyFor('session',raw),'DELETE');
    res.status(200).json({ok:true});return null;
  }
  if(!configured()){fail(res,503);return null}
  if(action&&!accountRead){
    const number=usNumber(req.body?.phone);
    if(!number){fail(res,400);return null}
    if(action==='send-code'){
      const check=token();
      const lang=['en','pl','es','uk'].includes(req.body?.lang)?req.body.lang:'en';
      // Complete the same response before eligibility and SMS delivery are known.
      waitUntil(sendCode(req,number,check,lang).catch(()=>{}));
      res.setHeader('Set-Cookie',cookie(pendingCookie,check,600));
      res.status(202).json({ok:true});return null;
    }
    const code=req.body?.code;
    if(typeof code!=='string'||!/^\d{6}$/.test(code)){fail(res);return null}
    const [session]=await Promise.all([confirm(req,number,code).catch(()=>null),delay(1000)]);
    if(!session){fail(res);return null}
    res.setHeader('Set-Cookie',[cookie(pendingCookie,'',0),cookie(sessionCookie,session,lifetime)]);
    res.status(200).json({ok:true});return null;
  }
  const allowed=raw && await member(req,raw);
  if(!allowed){fail(res);return null}
  // Reject shared or reassigned numbers before accessing private history, even
  // when a customer record changed since the SMS sign-in.
  if((accountRead || (req.method==='POST'&&req.body?.delivery==='ship')) &&
      await existingCustomer(allowed.phone)!==allowed.customerId){fail(res);return null}
  return allowed;
}
