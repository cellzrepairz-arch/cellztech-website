import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/shop.js';

const host='cellztech.com',origin='https://'+host;
const phone='3125550100';
const customer={cid:'32',phone:'(312) 555-0100',created_on:1655555555,forgotten_as_gdpr:'0'};
const config={SUPABASE_URL:'https://store.example',SUPABASE_SERVICE_ROLE_KEY:'fake',CELLZTECH_ADMIN_KEY:'admin-fixture',
  REPAIRDESK_BASE_URL:'https://pos.example',CELLZTECH_SHOP_ITEMS:'{"phone-plus":"iPhone 15 Plus"}',
  CELLZTECH_SHOP_AUTH_SECRET:'only-for-automated-tests'.repeat(2),CELLZTECH_SHOP_MEMBER_CUTOFF:'1700000000',
  TWILIO_ACCOUNT_SID:'AC'+'a'.repeat(32),TWILIO_AUTH_TOKEN:'test',TWILIO_SHOP_VERIFY_SID:'VA'+'b'.repeat(32),
  VERCEL_ENV:'test'};
const reply=body=>Response.json(body);
const post={id:'19959cd8-de34-4bb2-aedc-8773e432506a',lang:'pl',name:'Customer',lines:[{sku:'phone-plus',qty:1,cents:30000}]};
function app(t){
  Object.assign(process.env,config);
  delete process.env.CELLZTECH_RECEIPTS_ENABLED;
  delete process.env.CELLZTECH_SHIPPING_ENABLED;
  delete process.env.SUPABASE_REPAIRDESK_TOKENS_TABLE;
  let tasks=[],rows=new Map();
  globalThis[Symbol.for('@vercel/request-context')]={get:()=>({waitUntil:promise=>tasks.push(promise)})};
  t.after(()=>{delete globalThis[Symbol.for('@vercel/request-context')]});
  const state={matches:[customer],current:{...customer},sent:0,allow:true,catalog:0,saved:[],rows,confirm:'approved',network:[]};
  const verification={service_sid:config.TWILIO_SHOP_VERIFY_SID,account_sid:config.TWILIO_ACCOUNT_SID,channel:'sms',
    sid:'VE'+'c'.repeat(32),to:'+1'+phone};
  t.mock.method(globalThis,'fetch',async (url,params)=>{
    const path=new URL(url).pathname;
    const body=()=>JSON.parse(params.body);
    state.network.push(path);
    if(path.endsWith('/ct_shop_allow'))return reply(state.allow);
    if(path.endsWith('/repairdesk_oauth_tokens'))return reply([{access_token:'fake',expires_at:'2099-05-01T00:00:00Z'}]);
    if(path.endsWith('/website_shop_access')){
      if(params.method==='POST'){rows.set(body().token_hash,body());return new Response(null,{status:201})}
      const key=new URL(url).searchParams.get('token_hash').slice(3);
      const value=rows.get(key);
      if(params.method==='DELETE')rows.delete(key);
      return reply(value?[value]:[]);
    }
    if(path.endsWith('/website_pickup_requests')){state.saved.push(body());return new Response(null,{status:201})}
    if(path==='/invoices'){
      const p=new URL(url).searchParams;
      assert.ok([phone,'1'+phone].includes(p.get('customer_phone')));
      return reply({data:{invoiceData:['32','33'].map(id=>({summary:{customer:{id},order_id:'T'+id,total:'300.00',created_date:1655555555}}))}});
    }
    if(path.endsWith('/website_shipping_orders')){
      if(params.method==='POST'){state.saved.push(body());return new Response(null,{status:201})}
      return reply(state.saved);
    }
    if(path==='/customers')return reply({success:true,statusCode:200,data:state.matches});
    if(path==='/customers/32')return reply({data:state.current});
    if(path==='/inventory'){
      state.catalog++;
      return reply({items:[{name:'iPhone 15 Plus',in_stock:'1',price:'300.00',supplier:'private'}]});
    }
    if(path.endsWith('/Verifications')){
      const fields=new URLSearchParams(params.body);
      assert.equal(fields.get('To'),'+1'+phone);
      assert.equal(fields.get('Channel'),'sms');
      state.sent++;return reply({...verification,status:'pending'});
    }
    if(path.endsWith('/VerificationCheck')){
      const fields=new URLSearchParams(params.body);
      assert.equal(fields.get('VerificationSid'),verification.sid);
      return reply({...verification,status:fields.get('Code')==='421653'?state.confirm:'pending'});
    }
    throw new Error('Unexpected request');
  });
  async function call(action,body,cookie='',headers={},extra={}){
    const out={headers:{}};
    const res={setHeader(name,val){out.headers[name]=val},status(n){out.status=n;return this},json(data){out.data=data;return this}};
    await handler({method:body?'POST':'GET',body,headers:{host,origin,cookie,'content-type':'application/json','x-vercel-forwarded-for':'192.0.2.5',...headers},
      socket:{remoteAddress:'192.0.2.5'},query:{action,...extra}},res);
    await Promise.all(tasks.splice(0));
    assert.match(out.headers['Cache-Control'],/no-store/);
    return out;
  }
  const start=async()=>{const r=await call('send-code',{phone,lang:'en'});assert.equal(r.status,202);return r.headers['Set-Cookie'].split(';')[0]};
  const check=(c,code='421653')=>call('verify-code',{phone,code},c);
  const login=async()=>{
    const r=await check(await start());
    assert.equal(r.status,200);
    assert.deepEqual(r.data,{ok:true});
    return r.headers['Set-Cookie'][1].split(';')[0];
  };
  return {call,start,check,login,state};
}
test('public inventory and pickup calls are locked even with an admin header, unknown action or forged session',async t=>{
  const {call,state}=app(t);
  for(const body of [null,post]){
    assert.equal((await call(undefined,body)).status,401);
    assert.equal((await call(undefined,body,'',{'x-cellztech-admin-key':config.CELLZTECH_ADMIN_KEY})).status,401);
    assert.equal((await call(undefined,body,'__Host-ct-store='+'z'.repeat(43))).status,401);
    assert.equal((await call('other',body)).status,400);
  }
  assert.equal((await call('staff',null)).status,401);
  assert.equal((await call('send-code',{phone},'',{origin:'https://elsewhere.example'})).status,403);
  assert.equal((await call('send-code',{phone:'abc'})).status,400);
  assert.equal(state.catalog+state.sent+state.saved.length,0);
});
test('unknown, shared, forgotten, ineligible and incomplete customer records produce identical responses without a text',async t=>{
  const {call,state}=app(t);
  for(const rows of [[],[customer,{...customer,cid:'34'}],[{...customer,phone:'3125550111'}],[{...customer,forgotten_as_gdpr:'1'}],
    [{...customer,created_on:1799999999}],[{...customer,created_on:null}],[{...customer,status:'blocked'}],null]){
    state.matches=rows;
    const r=await call('send-code',{phone});
    assert.equal(r.status,202);assert.deepEqual(r.data,{ok:true});
    assert.match(r.headers['Set-Cookie'],/^__Host-ct-check=.{43};.*Secure; HttpOnly; SameSite=Strict/);
  }
  assert.equal(state.sent,0);
  state.matches=[customer];state.allow=false;
  const r=await call('send-code',{phone});
  assert.deepEqual(r.data,{ok:true});assert.equal(state.sent,0);
});
test('successful code is bound to browser and customer, one-use only, logout revokes access',async t=>{
  const {call,start,check,state}=app(t);
  const pending=await start();
  assert.equal(state.sent,1);
  assert.equal((await call(undefined,null,pending)).status,401);
  const [wrong,foreign,wrongNumber]=await Promise.all([check(pending,'000000'),check(''),call('verify-code',{phone:'3125550199',code:'421653'},pending)]);
  for(const r of [wrong,foreign,wrongNumber])assert.equal(r.status,401);
  const login=await check(pending);
  assert.equal(login.status,200);
  const full=login.headers['Set-Cookie'][1];
  assert.match(full,/^__Host-ct-store=.{43}; Max-Age=1200; Path=\/; Secure; HttpOnly; SameSite=Strict/);
  const session=full.split(';')[0];
  assert.equal((await check(pending)).status,401);
  const result=await call(undefined,null,session);
  assert.equal(result.status,200);
  assert.equal(result.data.last4,'0100');
  assert.equal(result.data.items.length,1);
  assert.doesNotMatch(JSON.stringify(result.data),/private|customer_id|phone_tag|3125550100/);
  assert.doesNotMatch(JSON.stringify([...state.rows.values()]),/421653|3125550100/);
  assert.equal((await call(undefined,{...post,phone:'312-555-0199'},session)).status,400);
  assert.equal((await call(undefined,post,session)).status,200);
  assert.equal(state.saved[0].customer_phone,phone);
  assert.equal((await call('sign-out',{},session)).status,200);
  assert.equal((await call(undefined,null,session)).status,401);
});
test('phone changes and session expiry lock both catalog and pickup',async t=>{
  const {call,login,state}=app(t);
  const session=await login();
  state.current.phone='3125550199';
  assert.equal((await call(undefined,null,session)).status,401);
  assert.equal((await call(undefined,post,session)).status,401);
  state.current=customer;
  for(const row of state.rows.values())row.expires_at='2020-01-01T00:00:00Z';
  assert.equal((await call(undefined,null,session)).status,401);
  assert.equal(state.saved.length+state.catalog,0);
});
test('expired challenge, revoked customer and rejected provider status all fail closed',async t=>{
  const {check,start,state}=app(t);
  const pending=await start();
  state.confirm='pending';assert.equal((await check(pending)).status,401);
  state.confirm='approved';state.matches=[];assert.equal((await check(pending)).status,401);
  state.matches=[customer];
  for(const row of state.rows.values())row.expires_at='2020-01-01T00:00:00Z';
  assert.equal((await check(pending)).status,401);
});
test('preview, missing credentials and future launch dates cannot trigger SMS or access data',async t=>{
  const {call,state}=app(t);
  process.env.VERCEL_ENV='preview';
  assert.equal((await call('send-code',{phone})).status,403);
  process.env.VERCEL_ENV='test';process.env.CELLZTECH_SHOP_MEMBER_CUTOFF='9000000000';
  assert.equal((await call('send-code',{phone})).status,503);
  delete process.env.TWILIO_AUTH_TOKEN;
  assert.equal((await call(undefined,null)).status,503);
  assert.equal(state.network.length,0);
});
test('receipts and shipping require enabled flags, unique account and a matching session even after login',async t=>{
  const {call,state,login}=app(t);
  const shipment={...post,delivery:'ship',customer_id:'33',address:{street:'100 Example',city:'Chicago',state:'IL',zip:'60634'}};
  for(const key of ['receipts','orders'])assert.equal((await call(key,null)).status,401);
  assert.equal((await call(undefined,shipment)).status,401);
  const session=await login();
  assert.equal((await call('receipts',null,session)).status,404);
  assert.equal((await call('orders',null,session)).status,404);
  assert.equal((await call(undefined,shipment,session)).status,403);
  Object.assign(process.env,{CELLZTECH_RECEIPTS_ENABLED:'true',CELLZTECH_SHIPPING_ENABLED:'true'});
  const history=await call('receipts',null,session,{},{customer_id:'33',phone:'3125550144'});
  assert.deepEqual(history.data.receipts.map(r=>r.number),['T32']);
  assert.equal((await call('receipts',null,session,{},{page:'1&customer=33'})).status,400);
  assert.equal((await call(undefined,{...shipment,address:null},session)).status,400);
  assert.equal((await call(undefined,{...shipment,lines:[{...post.lines[0],cents:1}]},session)).status,409);
  assert.equal((await call(undefined,shipment,session)).status,200);
  assert.equal(state.saved[0].customer_id,'32');
  assert.equal(state.saved[0].customer_phone,phone);
  assert.equal((await call('orders',null,session)).data.orders.length,1);
  assert.equal((await call('staff',null,session,{},{queue:'shipping'})).status,401);
  state.matches=[customer,{...customer,cid:'33'}];
  assert.equal((await call('receipts',null,session)).status,401);
  assert.equal((await call('orders',null,session)).status,401);
  assert.equal((await call(undefined,shipment,session)).status,401);
  assert.equal(state.saved.length,1);
});
