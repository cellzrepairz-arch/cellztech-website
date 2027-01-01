import {createRequire} from 'node:module';

const load = createRequire(import.meta.url);
export const models = load('../shared/buyback-models.json');


// Each row contains the five final in-store estimates in this order.
// Do not infer missing grades from neighbouring columns or from another carrier.
export const conditions = ['mint', 'light', 'wear', 'glass', 'display'];
const options = [...conditions, 'other', 'parts'];
const HOUR = 3600000;

export function validateBook(data) {
  if (!data || typeof data !== 'object' || !data.prices || Array.isArray(data.prices)
      || typeof data.prices !== 'object' || Object.keys(data).some(k=>!['reviewedAt','prices'].includes(k)))
    throw Error('Invalid review');
  const valid = new Set();
  for (const [id, model] of Object.entries(models)) {
    for (const variant of model.variants) for (const size of model.sizes) {
      const key = [id, variant, size].join('.');
      const row = data.prices[key];
      if (valid.has(key) || !Array.isArray(row) || row.length !== conditions.length) throw Error('Missing or duplicate configuration: '+key);
      valid.add(key);
      let ceiling = 3000;
      for (const price of row) {
        if (price === null) continue;
        if (!Number.isSafeInteger(price) || price < 5 || price > ceiling) throw Error('Check condition prices: '+key);
        ceiling = price;
      }
    }
  }
  if (Object.keys(data.prices).length !== valid.size) throw Error('Unknown offer configuration');
  if (typeof data.reviewedAt!=='string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:Z|[+-]\d\d:\d\d)$/.test(data.reviewedAt) || !Number.isFinite(Date.parse(data.reviewedAt))) throw Error('Missing review date');
}

// Only the server reads this setting. Missing or incomplete reviews must
// never expose cached offers or select a fallback dollar amount.
export function readReview(value) {
  if (!value) return null;
  try {
    const data=JSON.parse(value);
    validateBook(data);
    return data;
  } catch {
    return null;
  }
}

const activeReview=process.env.VERCEL_ENV==='preview' ? null : readReview(process.env.CELLZTECH_BUYBACK_OFFERS);

// A locked phone may be priced differently by color. Unknown colors, storage
// or lock status never inherit the price of a more valuable configuration.
export function quote(input, now=Date.now(), data=activeReview) {
  if (!input || typeof input !== 'object') return null;
  const {model, variant, size, condition} = input;
  if (![model,variant,size,condition].every(s=>typeof s==='string')) return null;
  const item = Object.hasOwn(models,model) ? models[model] : null;
  if (!item || !options.includes(condition)) return null;
  if (variant!=='unknown' && !item.variants.includes(variant)) return null;
  if (size!=='unknown' && !item.sizes.includes(size)) return null;
  const start = Date.parse(data?.reviewedAt);
  const end = start + 168 * HOUR;
  if (!(start <= now && now < end)) return {price:null, reason:'stale'};
  const row = data.prices?.[[model,variant,size].join('.')];
  const amount = row?.[conditions.indexOf(condition)];
  if (!Array.isArray(row) || row.length!==5 || !Number.isSafeInteger(amount) || amount < 5 || amount>3000) {
    return {price:null, reason:'inspection'};
  }
  return {price:amount,reason:'estimate',expires:end};
}
