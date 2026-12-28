// Contract tests only. Every provider is replaced with an in-memory fixture.
import {test, beforeEach, after} from 'node:test';
import assert from 'node:assert/strict';
import repair from '../api/repair-request.js';
import sim from '../api/sim-request.js';
import check from '../api/repairdesk/oauth/status.js';
import start from '../api/repairdesk/oauth/start.js';
import callback from '../api/repairdesk/oauth/callback.js';

const initialEnv={...process.env}, realFetch=global.fetch, ActualDate=Date;
global.Date=class extends ActualDate {
  static now(){return ActualDate.parse('2027-01-05T14:00:00Z')}
  constructor(...args){super(...(args.length?args:[Date.now()]));}
};
const body={requestId:'618bcf56-e379-4b3f-92e8-c405dd73a41a',name:'Test User',phone:'3125550114',
  email:'example@example.invalid',device:'Apple',series:'iPhone',model:'iPhone 15 Pro Max',issue:'Cracked screen',
  requestedDate:'2027-01-06',requestedTime:'11:00',notes:'Unit test',campaign:'local_fb',language:'pl',
  protector:'privacy',checkProtector:true,contactPreference:'email'};
let calls,record,fault;
const response=(data,status=200)=>new Response(JSON.stringify(data),{status});
const invoke=async(handler=repair,payload=body,headers={},method='POST',query={})=>{
  const res={code:200,headers:{},status(n){this.code=n;return this},setHeader(k,v){this.headers[k]=v},json(o){this.body=o},send(o){this.body=o}};
  await handler({body:payload,method,headers,query},res);
  return res;
};
beforeEach(()=>{
  calls=[];record=null;fault='';
  for(const key of Object.keys(process.env)) if(/^(SUPABASE|RESEND|REPAIRDESK|CELLZTECH|VERCEL|GOOGLE_APPS|REPAIR_)/.test(key))delete process.env[key];
  Object.assign(process.env,{SUPABASE_URL:'https://db.invalid',SUPABASE_SERVICE_ROLE_KEY:'test',
    REPAIRDESK_BASE_URL:'https://desk.invalid/v1',REPAIRDESK_CLIENT_ID:'qa',REPAIRDESK_CLIENT_SECRET:'fake',
    REPAIRDESK_REDIRECT_URI:'https://shop.invalid/api/repairdesk/oauth/callback',CELLZTECH_ADMIN_KEY:'staff-test',
    CELLZTECH_NOTIFY_EMAIL:'shop@example.invalid',RESEND_API_KEY:'fake'});
  global.fetch=async(url,init)=>{
    const {pathname:path}=new URL(url);
    const data=init.body?JSON.parse(init.body):null;
    calls.push({path,method:init.method || 'GET',data,headers:init.headers});
    if(path.endsWith('/website_repair_requests')){
      if(new URL(url).searchParams.has('or')) return response([]);
      if(fault==='database')return response({},503);
      if(init.method==='POST'){
        if(record)return response({},409);
        record={...data};return response([record],201);
      }
      if(init.method==='PATCH')Object.assign(record,data);
      return response([record]);
    }
    if(path.endsWith('/repairdesk_oauth_tokens'))return response([{access_token:'fixture',expires_at:'2027-01-08T00:00:00Z'}]);
    if(path.endsWith('/customers'))return fault==='auth'?response({message:'DO_NOT_LEAK'},401):
      response({success:true,data:fault==='ambiguous'?[{cid:1,fullName:'Unrelated',phone:body.phone}]:[]});
    if(path.endsWith('/inventory'))return response({data:[{devices:[{id:10,name:'iPhone 15 Pro'},{id:11,name:body.model,problems:[]}]}]});
    if(path.endsWith('/appointment'))return response({success:true,data:{LeadsData:[{
      summary:{id:'123',order_id:'L-42',customer:{id:'90',fullName:body.name,mobile:fault==='mismatch'?'3125550123':body.phone}},
      devices:[{securityCode:'DO_NOT_LEAK'}]
    }]}});
    if(path.endsWith('/appointment/create')){
      if(fault==='timeout')throw new Error('DO_NOT_LEAK');
      if(fault==='reject')return response({success:false,statusCode:422,message:'DO_NOT_LEAK'});
      return response({success:true,data:{id:123,customer_id:90,order_id:'L-42',body:'DO_NOT_LEAK'}});
    }
    if(path.endsWith('/servicetypes'))return response({success:true,data:[{name:'Drop Off'}]});
    if(path==='/emails')return response({id:'example'});
    throw new Error('Unexpected fixture call');
  };
});
after(()=>{global.Date=ActualDate;global.fetch=realFetch;process.env=initialEnv});
test('save precedes POS, exact model and request reference reach one lead and the two emails', async()=>{
  const result=await invoke();
  assert.equal(result.code,200);
  assert.equal(record.status,'repairdesk_lead_created');
  assert.equal(record.repairdesk_lead_order_id,'L-42');
  assert.equal(calls[0].data.status,'repairdesk_pending');
  assert.equal(record.raw_payload.campaign,'local_fb');
  assert.equal(record.raw_payload.language,'pl');
  assert.equal(result.body.reference,'CT-618BCF56-E379');
  const writes=calls.filter(t=>t.method==='POST' && t.path.startsWith('/v1/'));
  assert.equal(writes.length,1);
  const device=writes[0].data.devices[0];
  assert.equal(device.device,'11');
  assert.equal(device.endTime,'2027/01/06 11:30');
  for (const piece of ['privacy','email','local_fb',result.body.reference]) assert.ok(device.customerNotes.includes(piece));
  const mail=calls.filter(t=>t.path==='/emails');
  assert.equal(mail.length,2);
  for (const m of mail) assert.ok(m.data.html.includes(result.body.reference));
  assert.ok(!JSON.stringify([result.body,record,mail[1]]).includes('DO_NOT_LEAK'));
  assert.ok(!JSON.stringify(result.body).includes('L-42'));
});
test('concurrent retries produce one lead, one shop message, one receipt',async()=>{
  const [a,b]=await Promise.all([invoke(),invoke()]);
  assert.equal(a.body.reference,b.body.reference);
  assert.equal(calls.filter(x=>x.path.endsWith('/create')).length,1);
  assert.equal(calls.filter(x=>x.path==='/emails').length,2);
  const conflict=await invoke(repair,{...body,email:'different@example.invalid'});
  assert.equal(conflict.code,409);
  assert.ok(!JSON.stringify(conflict.body).includes(body.email));
});
for(const mode of ['timeout','reject','auth','ambiguous'])test('retains intake and flags staff on '+mode,async()=>{
  fault=mode;
  assert.equal((await invoke()).body.ok,true);
  assert.equal(record.status,'repairdesk_review');
  assert.ok(record.integration_errors.length);
  const messages=calls.filter(x=>x.path==='/emails');
  assert.match(messages[0].data.subject,/Review/);
  assert.doesNotMatch(messages[1].data.html,/RepairDesk|DO_NOT_LEAK|Review saved request/);
  assert.ok(!JSON.stringify(record).includes('DO_NOT_LEAK'));
  fault='';
  assert.equal((await invoke()).code,200);
  assert.equal(calls.filter(x=>x.path.endsWith('/create')).length,['auth','ambiguous'].includes(mode)?0:1);
});
test('unconfirmed storage warns shop without POS writes or customer confirmation',async()=>{
  fault='database';
  assert.equal((await invoke()).code,503);
  assert.equal(calls.filter(x=>x.path==='/emails').length,1);
  assert.equal(calls.filter(x=>x.path.startsWith('/v1/')).length,0);
});
test('preview cannot reach providers',async()=>{
  process.env.VERCEL_ENV='preview';
  assert.equal((await invoke()).code,503);
  assert.equal((await invoke(sim)).code,503);
  assert.equal(calls.length,0);
});
test('expired December SIM links are rejected at the server',async()=>{
  for(const request of ['25gb-2026','holiday-2026','family']) assert.equal((await invoke(sim,{request})).code,410);
  assert.equal(calls.length,0);
});
test('only staff can run the read check, results contain no POS rows',async()=>{
  assert.equal((await invoke(check)).code,403);
  assert.equal(calls.length,0);
  assert.deepEqual((await invoke(check,{}, {'x-cellztech-admin-key':'staff-test'})).body,{ok:true,verified:true});
  assert.ok(calls.every(x=>x.method==='GET'));
});
test('authorize requires staff on the registered host and callback requires matching state',async()=>{
  assert.equal((await invoke(start)).code,403);
  const key={'x-cellztech-admin-key':'staff-test'};
  assert.equal((await invoke(start,{},key)).code,409);
  const result=await invoke(start,{},{...key,host:'shop.invalid'});
  assert.equal(result.code,200);
  assert.match(result.headers['Set-Cookie'],/Secure; HttpOnly; SameSite=Lax/);
  assert.equal((await invoke(callback,{},{cookie:result.headers['Set-Cookie']},'GET',{state:'bad',code:'test'})).code,403);
  assert.equal(calls.length,0);
});

import admin from '../api/admin/repair-requests.js';
const adminHeader={'x-cellztech-admin-key':'staff-test'};
test('linking an existing lead requires a private dashboard session and an exact verified match',async()=>{
  const link={id:body.requestId,order:'L-42'};
  assert.equal((await invoke(admin,link)).code,401);
  assert.equal(calls.length,0);
  fault='timeout';
  await invoke();
  record.submitted_at='2027-01-05T12:00:00Z';
  record.integration_errors.push('Check email delivery');
  calls=[];
  fault='mismatch';
  assert.equal((await invoke(admin,link,adminHeader)).code,409);
  assert.equal(record.repairdesk_lead_id,null);
  fault='';
  assert.equal((await invoke(admin,{...link,order:'L-400'},adminHeader)).code,409);
  const res=await invoke(admin,link,adminHeader);
  assert.deepEqual(res.body,{ok:true});
  assert.equal(record.repairdesk_lead_order_id,'L-42');
  assert.deepEqual(record.integration_errors,['Check email delivery']);
  assert.equal(calls.filter(c=>c.method!=='GET').length,1);
  assert.equal(calls.at(-1).method,'PATCH');
});
test('pending requests are protected from staff relinking during initial sync',async()=>{
  fault='auth';
  await invoke();
  calls=[];
  assert.equal((await invoke(admin,{id:body.requestId,order:'L-42'},adminHeader)).code,409);
  assert.equal(calls.length,1);
  assert.equal(calls[0].method,'GET');
});
