import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { randomUUID, createHmac } from 'node:crypto';
import { approvedItems, readStock, stockReader, catalogFor } from '../lib/shop-inventory.js';
import handler from '../api/shop.js';

const mapping=JSON.stringify({'phone-plus':'iPhone 15 Plus','case-plus':'iPhone 15 Plus red case','usb-3':'Sample USB-C cable'});
const items=approvedItems(mapping);
const example={name:'iPhone 15 Plus',price:'499.95',in_stock:'1',cost_price:45,supplier:23,serial:'private'};
const ok=body=>Response.json(body);
const stock=[{sku:'phone-plus',cents:49995,limit:1}];

test('products are opt-in and never exposed by category',async()=>{
  assert.deepEqual(approvedItems(''),[]);
  assert.deepEqual(approvedItems('{"unlisted":"test"}'),[]);
  assert.throws(()=>approvedItems('{"phone-plus":"Screen repair"}'));
  assert.throws(()=>approvedItems('{"phone-plus":"iPhone 15","phone-max":"iPhone 15"}'));
  let requests=0;
  const result=await readStock(items,async(path,opts)=>{
    requests++;
    assert.equal(opts.method,'GET');
    const url=new URL(path,'https://example.org');
    assert.equal(url.pathname,'/inventory');
    assert.equal(url.searchParams.get('pagesize'),'100');
    return url.searchParams.get('keyword')==='USB-C'?
      ok({data:{items:[{name:'Sample USB-C cable',retail_price:14.25,in_stock:35}]}}):
      ok({items:[example,{...example,name:'iPhone 15 Plus glass'}, {...example,name:'iPhone 15 Plus red case',price:'15.9900',in_stock:2}]});
  });
  assert.equal(requests,2);
  assert.deepEqual(result,[...stock,{sku:'case-plus',cents:1599,limit:2},{sku:'usb-3',cents:1425,limit:3}]);
});

test('unknown, duplicate, depleted, inactive and malformed stock are suppressed',async()=>{
  for (const patch of [{in_stock:0},{in_stock:-1},{in_stock:1.5},{price:'0'},{price:'1.233'},{price:0.001},{active:false},{type:'part'},{is_deleted:'1'},{name:'iPhone 15 Plus battery'}]){
    assert.deepEqual(await readStock(items,async()=>ok({items:[{...example,...patch}]})),[]);
  }
  assert.deepEqual(await readStock(items,async()=>ok({items:[example,example]})),[]);
  await assert.rejects(readStock(items,async()=>ok({items:[example],pagination:{total_pages:2}})));
  await assert.rejects(readStock(items,async()=>ok({success:false})));
  await assert.rejects(readStock(items,async()=>new Response(null,{status:429})));
});

test('catalog cache coalesces concurrent calls, checks again for checkout, and expires',async()=>{
  let t=1,n=0;
  const load=stockReader(async()=>{n++;return stock},()=>t,async ms=>{t+=ms});
  await Promise.all([load(items),load(items)]);
  await load(items);
  assert.equal(n,1);
  await load(items,true);
  assert.equal(n,2);
  t+=46000;
  await load(items);
  assert.equal(n,3);
});

const payload={id:randomUUID(),lang:'en',name:'Example',phone:'312-555-0100',lines:[{sku:'phone-plus',qty:1,cents:49995}]};
const send=async(method,body,action,key)=>{
  const res={statusCode:null,setHeader(name,value){if(name==='Cache-Control')assert.match(value,/no-store/)},status(s){this.statusCode=s;return this},json(data){return {status:this.statusCode,data}}};
  return handler({method,body,headers:{host:'cellztech.com',origin:'https://cellztech.com',cookie:'__Host-ct-store='+'a'.repeat(43),'content-type':'application/json','x-cellztech-admin-key':key},query:{action}},res);
};
test('preview and unconfigured storefront do not make any remote requests',async t=>{
  t.mock.method(globalThis,'fetch',async()=>{throw new Error('Unexpected request')});
  process.env.VERCEL_ENV='preview';
  process.env.CELLZTECH_SHOP_ITEMS=mapping;
  assert.equal((await send('POST',payload)).status,403);
  assert.equal((await send('GET')).status,403);
  process.env.VERCEL_ENV='test';
  delete process.env.CELLZTECH_SHOP_ITEMS;
  assert.equal((await send('GET')).status,503);
  assert.equal(fetch.mock.calls.length,0);
});

const admin=randomUUID();
let tick = Date.now();
function setup(t,db,stockReply=()=>ok({items:[example]})){
  // Simulate time passing between customer visits without waiting on the upstream throttle.
  t.mock.method(Date,'now',()=>{tick+=61000;return tick});
  Object.assign(process.env,{VERCEL_ENV:'test',REPAIRDESK_BASE_URL:'https://pos.example/api',SUPABASE_URL:'https://store.example',
    SUPABASE_SERVICE_ROLE_KEY:'test-only',CELLZTECH_ADMIN_KEY:admin,CELLZTECH_SHOP_ITEMS:mapping,
    CELLZTECH_SHOP_AUTH_SECRET:'test'.repeat(10),CELLZTECH_SHOP_MEMBER_CUTOFF:'1700000000',
    TWILIO_ACCOUNT_SID:'AC'+'a'.repeat(32),TWILIO_AUTH_TOKEN:'fake',TWILIO_SHOP_VERIFY_SID:'VA'+'b'.repeat(32)});
  delete process.env.SUPABASE_REPAIRDESK_TOKENS_TABLE;
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    if(url.startsWith('https://store.example/rest/v1/repairdesk_oauth_tokens?')) return ok([{access_token:'fake',expires_at:'2099-04-08T12:00:00Z'}]);
    if(url.startsWith('https://store.example/rest/v1/website_shop_access?'))return ok([{
      customer_id:'42',phone_tag:createHmac('sha256',process.env.CELLZTECH_SHOP_AUTH_SECRET).update('phone|3125550100').digest('hex'),
      expires_at:'2099-04-08T12:00:00Z'}]);
    if(url==='https://pos.example/api/customers/42')return ok({data:{cid:'42',phone:'3125550100'}});
    if(url.startsWith('https://pos.example/api/inventory?')){
      assert.equal(init.method,'GET');
      assert.equal(init.headers.Authorization,'Bearer fake');
      return stockReply();
    }
    assert.ok(url.startsWith('https://store.example/rest/v1/website_pickup_requests?'));
    return db(url,init);
  });
}
test('malformed requests, duplicate lines, invalid quantities and unknown SKUs are rejected before inventory or pickup writes',async t=>{
  setup(t);
  for(const patch of [{lines:[]},{id:'bad'},{lang:'bad'},{name:''},{phone:'123'},{website:'bot'},{lines:[...payload.lines,...payload.lines]},
    ...[{sku:'other'},{qty:-1},{qty:2},{qty:1.2},{cents:0}].map(p=>({lines:[{...payload.lines[0],...p}]}))]) {
    assert.equal((await send('POST',{...payload,...patch})).status,400);
  }
  assert.equal((await send('PATCH',{},'staff')).status,401);
  assert.equal((await send('GET',{},'staff','wrong')).status,401);
  assert.equal((await send('PATCH',{id:payload.id,previous:'pending',status:'collected'},'staff',admin)).status,400);
  assert.ok(fetch.mock.calls.every(({arguments:[url,opts]})=>opts.method==='GET' && !url.includes('inventory') && !url.includes('pickup_requests')));
});

test('recheck rejects sold or repriced items and never writes to RepairDesk',async t=>{
  let saved=0;
  setup(t,()=>{saved++;return ok({})});
  assert.deepEqual((await send('GET')).data.items,stock);
  for(const line of [{sku:'phone-plus',cents:5,qty:1},{sku:'case-plus',cents:1299,qty:1}]){
    const r=await send('POST',{...payload,lines:[line]});
    assert.equal(r.status,409);
    assert.deepEqual(r.data,{changed:true,items:stock,catalog:catalogFor(stock)});
  }
  assert.equal(saved,0);
});

test('only a saved request receives a reference, duplicate retry is idempotent, and staff actions require current state',async t=>{
  let saved;
  setup(t,(url,{method,body})=>{
    if(method==='POST'){
      if(saved) return new Response(null,{status:409});
      saved=JSON.parse(body);
      return new Response(null,{status:201});
    }
    if(method==='PATCH') {
      assert.ok(url.includes('status=eq.pending'));assert.equal(JSON.parse(body).status,'confirmed');
      return ok([{id:saved.id}]);
    }
    return ok([saved]);
  });
  const r=await send('POST',{...payload,subtotal_cents:0,token:'ignored'});
  assert.equal(r.status,200);
  assert.deepEqual(r.data,{ok:true,reference:'PU-'+payload.id.slice(0,8).toUpperCase()});
  assert.deepEqual(saved,{id:payload.id,language:'en',customer_name:payload.name,customer_phone:'3125550100',lines:payload.lines,subtotal_cents:49995});
  assert.deepEqual(await send('POST',payload),r);
  assert.equal((await send('POST',{...payload,name:'Other'})).status,409);
  assert.equal((await send('GET',{},'staff',admin)).data.rows.length,1);
  assert.equal((await send('PATCH',{id:payload.id,previous:'pending',status:'confirmed'},'staff',admin)).status,200);
});

test('storage failure never acknowledges a request or leaks details',async t=>{
  setup(t,()=>new Response('private error',{status:503}));
  assert.deepEqual(await send('POST',payload),{status:503,data:{ok:false}});
});

test('shop, thumbnails, navigation and social photo are packaged consistently',()=>{
  for(const path of ['public/sitemap.xml','sitemap.xml']) assert.match(readFileSync(path,'utf8'),/cellztech.com\/shop</);
  assert.ok(JSON.parse(readFileSync('vercel.json')).rewrites.some(r=>r.source==='/shop'&&r.destination==='/shop/index.html'));
  for(const filename of ['iphone-stock','shop-plus','shop-pro-max','shop-case','shop-clear','shop-privacy','shop-cable']){
    assert.equal(readFileSync('public/'+filename+'.webp').subarray(8,12).toString(),'WEBP');
  }
  assert.match(readFileSync('index.html','utf8'),/iphone-stock\.webp/);
});
