import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
// Tests always use synthetic offers, including during production builds.
import {createRequire} from 'node:module';
const models=createRequire(import.meta.url)('../shared/buyback-models.json');
const book={reviewedAt:'2025-01-01T12:00:00Z',prices:{}};
for (const [key,m] of Object.entries(models)) {
  for (const variant of m.variants) for (const size of m.sizes) {
    book.prices[[key,variant,size].join('.')]=[111,99,77,55,null];
  }
}
book.prices['iphone-17-pro-max.locked.256GB']=[91,79,72,42,12];
book.prices['iphone-17-pro-max.unlocked.512GB']=[123,99,77,55,null];
book.prices['iphone-18-pro.black.256GB']=[87,73,null,null,null];
book.prices['iphone-15-pro.unlocked.1TB']=[101,null,null,33,null];
process.env.CELLZTECH_BUYBACK_OFFERS=JSON.stringify(book);
delete process.env.VERCEL_ENV;
const {quote,validateBook,readReview,conditions}=await import('../lib/buyback.js');
const {default:handler}=await import('../api/buyback.js');
const now = Date.parse(book.reviewedAt)+1;
const device={model:'iphone-17-pro-max',size:'256GB',variant:'unlocked',condition:'mint'};
const calc=(d,t=now)=>quote({...device,...d},t);
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');

test('every model, network, color and capacity has one complete reviewed row',()=>{
  validateBook(book);
  const counts={};
  for(const [model,opts] of Object.entries(models)){
    const totals=counts[opts.brand]??={instant:0,manual:0};
    for(const size of opts.sizes) for(const variant of opts.variants){
      const prices=book.prices[[model,variant,size].join('.')];
      for(const [index,condition] of conditions.entries()){
        const q=calc({model,variant,size,condition});
        assert.equal(q.price,prices[index]);
        assert.equal(q.reason,q.price===null?'inspection':'estimate');
        totals[q.price===null?'manual':'instant']++;
      }
      for(const condition of ['parts','other']) assert.equal(calc({model,variant,size,condition}).price,null);
    }
    assert.equal(calc({model,variant:'unknown',size:opts.sizes[0]}).price,null);
    assert.equal(calc({model,variant:'unlocked',size:'unknown'}).price,null);
  }
  assert.deepEqual(Object.keys(counts).sort(),['Apple','Google','Samsung']);
  console.info('Reviewed phone configurations',counts);
});
test('capacity, carrier, color and condition are independent',()=>{
  assert.equal(calc({}).price,111);
  assert.equal(calc({condition:'light'}).price,99);
  assert.equal(calc({size:'512GB'}).price,123);
  assert.equal(calc({variant:'locked'}).price,91);
  assert.equal(calc({model:'iphone-18-pro',variant:'black'}).price,87);
  assert.equal(calc({model:'iphone-18-pro',variant:'silver'}).price,111);
  assert.equal(calc({model:'iphone-18-pro',variant:'locked'}),null);
  assert.equal(calc({model:'iphone-15-pro',size:'1TB',condition:'wear'}).price,null);
  assert.equal(calc({model:'galaxy-z-fold8',size:'any',condition:'display'}).price,null);
});
test('missing and invalid reviews always fall back to the shop',()=>{
  for (const x of ['bad','{}','',null,JSON.stringify({...book,internal:1}),JSON.stringify({...book,prices:{}})]){
    assert.equal(readReview(x),null);
    assert.equal(quote(device,now,readReview(x)).price,null);
  }
  assert.deepEqual(readReview(JSON.stringify(book)),book);
});
test('malformed selections never inherit a different price, old quotes expire',()=>{
  for(const bad of [{size:'64GB'},{model:'constructor'},{condition:'__proto__'},{condition:'new'},{variant:'prototype'},{size:['256GB']},{condition:0}])assert.equal(calc(bad),null);
  assert.equal(calc({},now-2).price,null);
  assert.equal(calc({},now+7*86400000-2).price,calc({}).price);
  assert.deepEqual(calc({},now+7*86400000-1),{price:null,reason:'stale'});
  assert.equal(quote(device,now,{reviewedAt:'bad'}).price,null);
  const broken=structuredClone(book);
  const key='iphone-17-pro-max.unlocked.256GB';
  broken.prices[key][2]=9000;
  assert.throws(()=>validateBook(broken));
  delete broken.prices[key];
  assert.throws(()=>validateBook(broken));
  assert.equal(quote(device,now,broken).price,null);
});
test('customer pages use the local calculator without supplier data or serial numbers',()=>{
  for(const f of ['src/main.tsx','src/StaticShell.tsx','src/BuybackPage.tsx','src/buyback-copy.ts','shared/buyback-models.json']){
    assert.doesNotMatch(read(f),/apextechexchange\.com|atlasmobile|docs\.google\.com|atlasPrice/i);
  }
  assert.match(read('.gitignore'),/store-offers/);
  assert.doesNotMatch(read('src/BuybackPage.tsx'),/CELLZTECH_BUYBACK_OFFERS|store-offers|name="imei"|localStorage|sessionStorage/);
  assert.match(read('src/main.tsx'),/page === 'buyback'\) return <BuybackPage/);
});
async function request(body,options={}){
  const reply={headers:{},setHeader(k,v){this.headers[k]=v},status(code){this.code=code;return this},json(v){this.body=v}};
  await handler({method:'POST',headers:{origin:'https://www.cellztech.com','content-type':'application/json'},body,...options},reply);
  return reply;
}
test('quote API returns one estimate and rejects invalid input',async t=>{
  t.mock.method(Date,'now',()=>now);
  const r=await request({action:'quote',device});
  assert.equal(r.body.price,111);assert.equal(r.code,200);assert.match(r.headers['Cache-Control'],/no-store/);
  assert.ok(Object.keys(r.body).every(k=>['price','reason','expires','checkedAt','canRequest'].includes(k)));
  assert.equal((await request({action:'quote',device:{model:'other'}})).body.price,null);
  assert.equal((await request({action:'quote',device:{}})).code,400);
  assert.equal((await request({}, {headers:{origin:'https://invalid.test'}})).code,403);
  assert.equal((await request({}, {method:'GET'})).code,405);
  assert.equal((await request({}, {headers:{}})).code,415);
  assert.equal((await request("oops")).code,400);
});
test('staff callbacks require consent and reprice on server. Throttles, preview and delivery failures are enforced',async t=>{
  const env={VERCEL_ENV:'production',SUPABASE_URL:'https://example.test',SUPABASE_SERVICE_ROLE_KEY:'mock',
    CELLZTECH_ADMIN_KEY:'test',RESEND_API_KEY:'mock',CELLZTECH_FROM_EMAIL:'sender@example.test',CELLZTECH_NOTIFY_EMAIL:'shop@example.test'};
  const save=Object.fromEntries(Object.keys(env).map(k=>[k,process.env[k]]));
  t.after(()=>{for(const [k,v] of Object.entries(save)){if(v===undefined)delete process.env[k];else process.env[k]=v;}});
  Object.assign(process.env,env);
  t.mock.method(Date,'now',()=>now);
  const current=calc({}).price;
  let count=0,allow=true,delivery=true;
  t.mock.method(globalThis,'fetch',async(url,opts)=>{
    if (url.includes('/rpc/')) return Response.json(allow);
    assert.equal(url,'https://api.resend.com/emails');
    const message=JSON.parse(opts.body);count++;
    assert.deepEqual(message.to,['shop@example.test']);assert.ok(message.text.includes(current===null?'Check in store':'$'+current+' estimate only'));assert.doesNotMatch(message.text,/untrusted|998877/);
    return delivery?Response.json({id:'mock'}):Response.json({error:'denied'},{status:403});
  });
  const body={action:'callback',device,language:'pl',phone:'312-555-0110',name:'Sample',consent:true,visiblePrice:current,price:998877,recipient:'untrusted'};
  for(const x of [{consent:false},{phone:'123'},{website:'spam'},{language:'bad'},{name:'<script>'}]) assert.equal((await request({...body,...x})).code,400);
  assert.equal((await request({...body,visiblePrice:9999})).code,409);
  allow=false;
  const limited=await request({action:'quote',device});
  assert.equal(limited.code,429);
  assert.equal(limited.body.price,undefined);
  assert.equal((await request(body)).code,429);allow=true;
  assert.equal(count,0);
  assert.equal((await request(body)).body.ok,true);
  delivery=false;assert.equal((await request(body)).code,502);
  process.env.VERCEL_ENV='preview';
  assert.equal((await request(body)).code,503);
  assert.equal((await request({action:'quote',device})).body.canRequest,false);
  assert.equal(count,2);
});
