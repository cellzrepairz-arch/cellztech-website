import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validatePromos,activePromos,chicagoDate,resolvePromo} from '../shared/ultra-schedule.js';
const data=path=>JSON.parse(readFileSync(new URL('../'+path,import.meta.url)));
const sample=(id,startsOn='2027-01-01',endsOn='2027-01-20')=>({id,startsOn,endsOn,
  copy:Object.fromEntries(['en','pl','es','uk'].map(lang=>[lang,{title:'Title '+lang,details:'Details '+lang,terms:'Terms '+lang}]))});
const config={offers:[sample('a'),sample('b','2027-01-15','2027-01-31')]};
const on=date=>activePromos(config,Date.parse(date)).map(o=>o.id);
test('published offers pass the build check and are available to the SIM function',()=>{
  validatePromos(data('shared/ultra-promos.json'));
  assert.equal(data('vercel.json').functions['api/sim-request.js'].includeFiles,'shared/*.json');
  assert.deepEqual(activePromos({offers:[]},Date.now()),[]);
});
test('Chicago dates handle New Year, both ends of a promotion and multiple simultaneous offers',()=>{
  assert.deepEqual(on('2027-01-01T05:59:59.999Z'),[]);
  assert.deepEqual(on('2027-01-01T06:00:00Z'),['a']);
  assert.deepEqual(on('2027-01-15T06:00:00Z'),['a','b']);
  assert.deepEqual(on('2027-01-21T05:59:59.999Z'),['a','b']);
  assert.deepEqual(on('2027-01-21T06:00:00Z'),['b']);
  assert.deepEqual(on('2027-02-01T06:00:00Z'),[]);
});
test('calendar follows Chicago daylight saving transitions with no timezone assumption on the browser',()=>{
  assert.equal(chicagoDate(Date.parse('2027-03-15T04:59:59Z')),'2027-03-14');
  assert.equal(chicagoDate(Date.parse('2027-03-15T05:00:00Z')),'2027-03-15');
  assert.equal(chicagoDate(Date.parse('2027-11-08T05:59:59Z')),'2027-11-07');
  assert.equal(chicagoDate(Date.parse('2027-11-08T06:00:00Z')),'2027-11-08');
});
test('missing translations, bad dates, non-public fields and duplicate IDs block the build',()=>{
  const a=sample('one'),missing=sample('two'),blank=sample('three');
  delete missing.copy.uk;
  blank.copy.pl.terms=' ';
  for(const offers of [[a,a],[missing],[blank],[sample('')],[sample('bad link')],[sample('test','2027-02-30','2027-03-15')],
    [sample('bad','2027-03-10','2027-03-09')],[sample('too-early','2026-12-20')],[{...a,merchantOnly:1}],
    [{...a,copy:{...a.copy,en:{...a.copy.en,privateNotes:'private'}}}],null]){
    assert.throws(()=>validatePromos({offers}));
  }
});
test('inquiries use the current public offer in the chosen language and ignore submitted prices',()=>{
  const date=Date.parse('2027-01-14T08:00:00Z');
  for(const language of ['en','pl','es','uk']){
    const draft={request:'ultra-promo',promoId:'a',language,notes:'Customer question',
      planInterest:'other',selectedPrice:'incorrect',selectedBilled:'incorrect',selectedDuration:'incorrect'};
    const resolved=resolvePromo(config,draft,date);
    assert.equal(resolved.planInterest,'Title '+language+' [a]');
    assert.equal(resolved.selectedPrice,'Details '+language);
    assert.equal(resolved.selectedBilled,'');
    assert.equal(resolved.selectedDuration,'');
    assert.ok(resolved.notes.includes('Terms '+language)&&resolved.notes.includes('Customer question'));
    assert.equal(resolvePromo(config,draft,Date.parse('2027-01-21T06:00:00Z')),null);
    for(const change of [{promoId:'b'},{promoId:null},{promoId:'other'},{request:'ultra-general'}])
      assert.equal(resolvePromo(config,{...draft,...change},date),null);
  }
  const regular={request:'ultra-general'};
  assert.equal(resolvePromo(config,regular,date),regular);
});

const jan=data('shared/ultra-promos.json');
const date=Date.parse('2027-01-07T19:00:00Z');
test('January activation offers open and close in Chicago independently of renewals and repair coupons',()=>{
  const names=iso=>activePromos(jan,Date.parse(iso)).map(o=>o.id).filter(id=>id.startsWith('jan27-'));
  const live=['jan27-annual','jan27-25gb','jan27-family'];
  assert.deepEqual(names('2027-01-01T05:59:59.999Z'),[]);
  assert.deepEqual(names('2027-01-01T06:00:00.000Z'),live);
  assert.deepEqual(names('2027-02-01T05:59:59.999Z'),live);
  assert.deepEqual(names('2027-02-01T06:00:00.000Z'),[]);
  const campaign=data('shared/campaign.json');
  assert.equal(Date.parse(campaign.repairCoupon.signupEnd),Date.parse('2027-01-01T06:00:00Z'));
  assert.equal(Date.parse(campaign.ultraActivationEnd),Date.parse('2027-01-01T06:00:00Z'));
});
test('all January plan prices are server-selected in each language',()=>{
  const [year,data25,family]=activePromos(jan,date);
  assert.equal(year.choices.default,'unlimited');
  assert.deepEqual(year.choices.rows.map(r=>[r.plan,r.total,r.total/r.months]),[
    ['8GB',102,8.5],['12GB',120,10],['24GB',162,13.5],['Unlimited',204,17],['Unlimited+',246,20.5]
  ]);
  assert.deepEqual(data25.choices.rows.map(r=>[r.months,r.total,r.total/r.months]),[
    [1,29,29],[3,78,26],[6,138,23],[12,240,20]
  ]);
  for(const language of ['en','pl','es','uk']){
    assert.match(year.copy[language].details,/\$204.*\$17/);
    assert.match(data25.copy[language].details,/25GB/);
    assert.match(family.copy[language].title,/4.*\$100/);
    for(const offer of [year,data25])for(const row of offer.choices.rows){
      const input={language,request:'ultra-promo',promoId:offer.id,choiceId:row.id,
        selectedPrice:'incorrect',selectedBilled:'incorrect',planInterest:'incorrect',simQuantity:'99'};
      const result=resolvePromo(jan,input,date);
      assert.equal(result.selectedBilled,'$'+row.total+' upfront, plus taxes and fees');
      assert.equal(result.selectedPrice,'$'+(row.total/row.months).toFixed(2)+' / month equivalent');
      assert.equal(result.selectedDurationKey,String(row.months));
      assert.equal(result.simQuantity,'1');
      assert.ok(result.planInterest.includes(row.plan));
      assert.ok(result.notes.includes(offer.copy[language].terms));
      assert.equal(resolvePromo(jan,input,Date.parse('2027-02-01T06:00:00Z')),null);
    }
  }
  assert.doesNotMatch(JSON.stringify(jan),/mcusercontent|\.pdf|\bMRC\b|spiff|payout|retailer|commission|bonus|dealer|2026/i);
});
test('the four-line price stays fixed whether one or four lines need activation',()=>{
  const request={request:'ultra-promo',promoId:'jan27-family',selectedBilled:'$400'};
  for(const simQuantity of ['1','2','3','4']){
    const result=resolvePromo(jan,{...request,simQuantity},date);
    assert.equal(result.simQuantity,simQuantity);
    assert.equal(result.selectedBilled,'$100 total for four lines, plus taxes and fees');
  }
  for(const simQuantity of ['0','5','4.5','two']) assert.equal(resolvePromo(jan,{...request,simQuantity},date),null);
});
test('unavailable choices, incorrect combinations and invalid prices fail safely',()=>{
  const base={request:'ultra-promo',promoId:'jan27-annual'};
  for(const extra of [{},{choiceId:'1m'},{choiceId:'8gb',promoId:'jan27-family'},{choiceId:'8gb',promoId:'jan27-25gb'}])
    assert.equal(resolvePromo(jan,{...base,...extra},date),null);
  for(const change of [{id:'12gb'},{total:0},{months:0},{total:1},{plan:'<x>'},{private:1}]){
    const copy=structuredClone(jan);
    Object.assign(copy.offers[0].choices.rows[0],change);
    assert.throws(()=>validatePromos(copy));
  }
});
