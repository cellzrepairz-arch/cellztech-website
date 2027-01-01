// Customer-facing offers only. Local dates include the entire last day in Chicago.
const calendar = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit'
});
export function chicagoDate(ms) {
  const parts = Object.fromEntries(calendar.formatToParts(ms).map(p => [p.type, p.value]));
  return [parts.year, parts.month, parts.day].join('-');
}

function validDate(value) {
  return typeof value==='string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0,10)===value;
}
const exact=(obj,keys)=>obj && typeof obj==='object' && Object.keys(obj).length===keys.length &&
  keys.every(k=>Object.hasOwn(obj,k));
const languages=['en','pl','es','uk'];
const fields=['title','details','terms'];
function validateChoices(choices) {
  if (!exact(choices,['by','default','rows']) || !['data','term'].includes(choices.by) ||
      !Array.isArray(choices.rows) || !choices.rows.length) throw new Error('Invalid Ultra plan choices');
  const ids=new Set();
  for(const row of choices.rows) {
    if (!exact(row,['id','plan','months','total']) || typeof row.id!=='string' ||
        !/^[a-z0-9][a-z0-9-]{0,34}$/.test(row.id) || ids.has(row.id) ||
        typeof row.plan!=='string' || !/^[A-Za-z0-9+ -]{1,40}$/.test(row.plan) ||
        ![1,3,6,12].includes(row.months) || !Number.isSafeInteger(row.total) || row.total<=0 ||
        row.total*100 % row.months !== 0) throw new Error('Invalid Ultra plan price or duration');
    ids.add(row.id);
  }
  if(!ids.has(choices.default)) throw new Error('Missing default Ultra plan');
}
export function validatePromos(config) {
  if (!exact(config,['offers']) || !Array.isArray(config.offers)) throw new Error('Expected an offers array');
  const ids=new Set();
  for (const o of config.offers) {
    const keys=['id','startsOn','endsOn','copy'];
    if (o && Object.hasOwn(o,'choices')) {validateChoices(o.choices); keys.push('choices');}
    if (!exact(o,keys) || typeof o.id!=='string' ||
        !/^[a-z0-9][a-z0-9-]{0,47}$/.test(o.id) || ids.has(o.id)) throw new Error('Expected a unique Ultra promotion ID');
    ids.add(o.id);
    if (!validDate(o.startsOn) || !validDate(o.endsOn) || o.startsOn>o.endsOn || o.startsOn<'2027-01-01')
      throw new Error('Check the date range for '+o.id);
    if (!exact(o.copy,languages)) throw new Error('All four languages are required for '+o.id);
    for (const lang of languages) {
      const text=o.copy[lang];
      if (!exact(text,fields) || fields.some(k=>typeof text[k]!=='string' || !text[k].trim() ||
          text[k].length>({title:96,details:260,terms:900})[k] || /[<>]/.test(text[k])))
        throw new Error('Check the public title, details and terms for '+o.id+' in '+lang);
    }
  }
  return config.offers;
}
export function activePromos(config,now) {
  const date=chicagoDate(now);
  return validatePromos(config).filter(o=>o.startsOn<=date && date<=o.endsOn);
}

// Only a verified, in-window ID can populate the staff's scheduled-offer fields.
export function resolvePromo(config,input,now) {
  if(input.request!=='ultra-promo' && input.promoId===undefined) return input;
  if(input.request!=='ultra-promo') return null;
  const offer=activePromos(config,now).find(o=>o.id===input.promoId);
  if(!offer) return null;
  const language=languages.includes(input.language)?input.language:'en';
  const copy=offer.copy[language];
  if(offer.choices) {
    const row=offer.choices.rows.find(option=>option.id===input.choiceId);
    if(!row) return null;
    const monthly=row.total/row.months;
    return {...input,language,planInterest:'Ultra '+row.plan+' ['+offer.id+']',
      selectedDuration:row.months+' month'+(row.months===1?'':'s'),selectedDurationKey:String(row.months),
      selectedPrice:'$'+monthly.toFixed(2)+' / month equivalent',
      selectedBilled:'$'+row.total+' upfront, plus taxes and fees',
      simQuantity:'1',notes:[copy.terms,offer.startsOn+' – '+offer.endsOn,input.notes].filter(Boolean).join('\n')};
  }
  if(input.choiceId!==undefined) return null;
  if(offer.id==='jan27-family') {
    const simQuantity=String(input.simQuantity??4);
    if(!['1','2','3','4'].includes(simQuantity)) return null;
    return {...input,language,simQuantity,planInterest:copy.title+' ['+offer.id+']',
      selectedDuration:'1 month',selectedDurationKey:'1',selectedPrice:'$100 / month for all four lines',
      selectedBilled:'$100 total for four lines, plus taxes and fees',
      notes:[copy.terms,offer.startsOn+' – '+offer.endsOn,input.notes].filter(Boolean).join('\n')};
  }
  return {...input,language,planInterest:copy.title+' ['+offer.id+']', selectedDuration:'',
    selectedDurationKey:'',selectedPrice:copy.details,selectedBilled:'',
    notes:[copy.terms,offer.startsOn+' – '+offer.endsOn,input.notes].filter(Boolean).join('\n')};
}
