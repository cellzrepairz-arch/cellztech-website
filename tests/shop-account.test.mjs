import test from 'node:test';
import assert from 'node:assert/strict';
import {moneyCents,receiptFor,receiptsFor,invoiceForOrder} from '../lib/shop-receipts.js';
import {shippingAddress,saveShipment,myShipments,shippingStaff} from '../lib/shop-shipping.js';
const summary={order_id:'INV-32',sale_to_customer_id:'0',customer:{id:'32',email:'secret'},ref_cid:'78',
  total:'$129.00',created_date:1798387800,amount_due:'$0.00',amount_paid:'$129.00',status:'Paid',
  payment_methods:'RepairDesk Pay',sub_total:'$119.00',total_tax:'$10.00',discount:'$0.00',
  refund:{is_refunded:false,full_refund:false,refund_for:'',refund_order_id:''}};
const row={summary,line_items:[{name:'Shell',price:'10.0',quantity:'1',serial:'secret'},
  {name:'IMEI 12345678901234',notes:'secret'},{name:'passcode 4567'},{name:'(312) 555-0100'}]};
const member={customerId:'32',phone:'3125550100'};
const address={street:'123 Sample',unit:'',city:'Chicago',state:'IL',zip:'60634'};
const order={id:'19959cd8-de34-4bb2-aedc-8773e432506a',customer_name:'Test',customer_id:member.customerId,
  customer_phone:member.phone,created_at:'2026-12-26T17:00:00Z',subtotal_cents:11000,status:'review',
  address,lines:[{sku:'case-plus',qty:1,cents:11000}]};
const invoice=changes=>async (path,opts)=>{
  assert.equal(opts.method,'GET');assert.match(path,/^\/invoices\?id=INV-32&pagesize=2$/);
  return Response.json({data:{invoiceData:[{...row,summary:{...summary,...changes}}]}})
};
const response=()=>({status(code){this.code=code;return this},json(body){return {code:this.code,body}}});
const settings={SUPABASE_URL:'https://store.example',SUPABASE_SERVICE_ROLE_KEY:'test',REPAIRDESK_BASE_URL:'https://pos.example',CELLZTECH_SHIPPING_ENABLED:'true'};
test('receipt totals preserve cents, reject invalid amounts and filter unrelated customers and private data',()=>{
  assert.equal(moneyCents('($1,100.90)'),-110090);
  assert.equal(moneyCents('2.0000'),200);
  for(const v of [null,'-','10.999','1,2.00',true,'1e2',[],Infinity])assert.equal(moneyCents(v),null);
  for(const id of ['','78','33','0'])assert.equal(receiptFor(row,id),null);
  for(const change of [{customer:null},{customer:{id:'0'}},{customer:{id:['32']}},{sale_to_customer_id:'44'},{order_id:'bad?'},{total:null}]){
    assert.equal(receiptFor({...row,summary:{...summary,...change}},'32'),null);
  }
  const r=receiptFor(row,'32');
  assert.deepEqual(r.lines[0],{name:'Shell',qty:1,unit:1000});
  assert.equal(r.total,12900);assert.equal(r.state,'paid');
  assert.doesNotMatch(JSON.stringify(r),/secret|passcode|IMEI|78901234|555-|customer|notes|serial/);
  assert.equal(receiptFor({summary:{...summary,refund:{refund_for:'43'}}},'32').state,'refunded');
});
test('history follows pagination for both US phone formats, merges duplicates and rejects invalid responses',async()=>{
  const phones=[];
  const page=await receiptsFor(member,3,async (path,opts)=>{
    const p=new URL(path,'https://pos.example').searchParams;
    assert.equal(opts.method,'GET');assert.equal(p.get('page'),'3');phones.push(p.get('customer_phone'));
    return Response.json({data:{invoiceData:[row,{summary:{...summary,customer:{id:33},order_id:'PRIVATE'}}],pagination:{total_pages:4}}});
  });
  assert.deepEqual(phones,['3125550100','13125550100']);
  assert.deepEqual(page,{receipts:[receiptFor(row,'32')],next:4});
  await assert.rejects(receiptsFor(member,1,async()=>Response.json({data:null})));
});
test('a paid invoice requires matching account, amount, balance, time, provider and explicit refund clearance',async()=>{
  const check=(change,required=true)=>invoiceForOrder(order,'INV-32',900,required,invoice(change));
  const match={invoice_number:'INV-32',shipping_cents:900,total_cents:12900,tax_cents:1000};
  const unpaid={status:'Unpaid',amount_due:'129',amount_paid:0,payment_methods:''};
  assert.deepEqual(await check({}),match);
  assert.deepEqual(await check(unpaid,false),match);
  for(const change of [unpaid,{order_id:'42'},{customer:{id:33}},{created_date:1500000000},{total_tax:null},
    {total:'130'},{status:'partial'},{payment_methods:'Cash'},{payment_methods:'RepairDesk Pay, Cash'},
    {amount_due:'0.01'},{amount_paid:'0'},{refund:{is_refunded:true}},{refund:null},{refund:{full_refund:true}},
    {refund:{...summary.refund,refund_order_id:'432'}},{status:'refunded'}])assert.equal(await check(change),null);
  assert.equal(await invoiceForOrder(order,'INV-32',900.5,true,invoice({})),null);
  assert.equal(await invoiceForOrder(order,'INV-32',900,true,async()=>Response.json({data:{invoiceData:[row,row]}})),null);
});
test('shipping address only accepts valid US state codes and ZIP format and drops unrelated fields',()=>{
  assert.deepEqual(shippingAddress({...address,state:' il ',card:'discard'}),address);
  for(const v of [{state:'XX'},{state:'PR'},{zip:'616'},{city:'<b>'},{street:'1234567890123456'},{unit:12},{street:'  '}]){
    assert.equal(shippingAddress({...address,...v}),null);
  }
});
test('order history filters by both verified fields, omits street and phone, and makes exact retries idempotent',async t=>{
  Object.assign(process.env,settings);
  t.mock.method(globalThis,'fetch',async(url,opts)=>{
    if(opts.method==='POST')return new Response(null,{status:409});
    assert.match(url,/customer_id=eq.32/);
    if(url.includes('limit=1'))return Response.json([order]);
    assert.match(url,/customer_phone=eq.3125550100/);
    return Response.json([order,{...order,customer_id:'34'},{...order,customer_phone:'3125550123'}]);
  });
  const result=await myShipments(member,1);
  assert.equal(result.orders.length,1);
  assert.doesNotMatch(JSON.stringify(result),/123 Sample|3125550100|customer_id|customer_name/);
  assert.equal((await saveShipment(order,response())).code,200);
  assert.equal((await saveShipment({...order,address:{...address,unit:'B'}},response())).code,409);
});
test('staff can only move one step at a time, with fresh read-only invoice checks through dispatch',async t=>{
  Object.assign(process.env,settings);
  let current={...order},lookups=0,refunded=false;
  t.mock.method(globalThis,'fetch',async(url,opts)=>{
    const p=new URL(url);
    if(p.pathname.endsWith('/repairdesk_oauth_tokens'))return Response.json([{access_token:'fake',expires_at:'2099-01-01T00:00:00Z'}]);
    if(p.pathname==='/invoices'){
      lookups++;assert.equal(opts.method,'GET');assert.equal(p.searchParams.get('id'),'INV-32');
      return Response.json({data:{invoiceData:[refunded?{summary:{...summary,status:'refunded'}}:row]}});
    }
    assert.match(url,/website_shipping_orders\?/);
    if(opts.method==='PATCH'){
      assert.equal(p.searchParams.get('status'),'eq.'+current.status);
      current={...current,...JSON.parse(opts.body)};return Response.json([{id:current.id}]);
    }
    return Response.json([current]);
  });
  const update=body=>shippingStaff({method:'PATCH',body:{id:order.id,previous:current.status,reviewed:true,...body}},response());
  assert.equal((await update({status:'shipped'})).code,400);
  const link={status:'invoiced',shipping:900,invoice:'INV-32'};
  assert.equal((await update({...link,reviewed:false})).code,400);
  assert.equal((await update(link)).code,200);assert.equal(current.total_cents,12900);
  assert.equal((await update({status:'paid'})).code,200);
  const ship={status:'shipped',carrier:'USPS',tracking:'TEST12345678'};
  refunded=true;assert.equal((await update(ship)).code,409);assert.equal(current.status,'paid');
  refunded=false;assert.equal((await update({...ship,tracking:'!'})).code,400);
  assert.equal((await update(ship)).code,200);assert.equal(current.status,'shipped');assert.equal(lookups,5);
});
