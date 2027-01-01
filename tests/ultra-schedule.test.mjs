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
