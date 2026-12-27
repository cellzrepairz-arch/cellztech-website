import { readFileSync } from 'node:fs';
import { repairDeskFetch } from '../api/repairdesk-oauth-utils.js';

const products = JSON.parse(readFileSync(new URL('../shared/store.json', import.meta.url), 'utf8'));

// Only send the descriptions for the authorized subset.
export function catalogFor(lines){
  return Object.fromEntries(lines.map(({sku})=>[sku,products[sku]]).filter(([,value])=>value));
}

// Only staff can select exact inventory names. Category labels alone don't distinguish
// sellable phones from screen protectors and repair parts. Never accept client keywords.
export function approvedItems(value = process.env.CELLZTECH_SHOP_ITEMS) {
  if (!value) return [];
  const mapping = JSON.parse(value);
  const seen = new Set();
  const items = [];
  for (const [sku, {group}] of Object.entries(products)) {
    const name = mapping[sku];
    if (name === undefined) continue;
    const keyword = group === 'cable' ? 'USB-C' : 'iPhone 15';
    if (typeof name !== 'string' || !name.includes(keyword) || name.length > 150 || seen.has(name)) {
      throw new Error('Check shop configuration');
    }
    seen.add(name);
    items.push({sku, name, keyword, cap:sku.startsWith('phone-')?1:3});
  }
  return items;
}

function cents(value) {
  if (!['number','string'].includes(typeof value) || !/^\d{1,5}(?:\.\d{1,2}0*)?$/.test(String(value))) return 0;
  const [whole, decimal=''] = String(value).split('.');
  return Number(whole)*100+Number(decimal.padEnd(2,'0').slice(0,2));
}

export async function readStock(items, request=repairDeskFetch) {
  const bySearch = new Map();
  await Promise.all([...new Set(items.map(item=>item.keyword))].map(async keyword=>{
    const query = new URLSearchParams({keyword,pagesize:'100'});
    const response = await request('/inventory?'+query, {method:'GET',cache:'no-store'});
    if (!response.ok) throw new Error('Inventory unavailable');
    const data = await response.json();
    const rows = data?.items ?? data?.data?.items ?? data?.data;
    const paging = data?.pagination ?? data?.data?.pagination;
    if (!Array.isArray(rows) || data.success===false || data.statusCode>=400 ||
        rows.length>=100 || Number(paging?.total_pages)>1 || Number(paging?.total_records)>rows.length) {
      throw new Error('Incomplete inventory');
    }
    bySearch.set(keyword, rows);
  }));
  return items.flatMap(({sku, name, keyword, cap})=>{
    const matches = bySearch.get(keyword).filter(row=>row?.name===name);
    if (matches.length!==1) return [];
    const row=matches[0];
    const price=cents(row.retail_price ?? row.price);
    const units=Number(row.in_stock);
    if (!price || !Number.isSafeInteger(units) || units<1 || !/^\d+$/.test(String(row.in_stock)) ||
        Number(row.is_deleted)>0 || row.type==='part' || (row.active!=null && Number(row.active)===0)) return [];
    // No raw inventory records, serials, costs or supplier information leave the server.
    return [{sku, cents:price, limit:Math.min(units,cap)}];
  });
}

// Cache only the filtered public projection. A checkout always rechecks RepairDesk.
// Join simultaneous reads and limit upstream traffic even if a client retries rapidly.
export function stockReader(read=readStock, now=()=>Date.now(), wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))) {
  let cached, pending, freshUntil=0, next=0;
  return async function inventory(items, verify=false) {
    if (pending) return pending;
    if (!verify && cached && now()<freshUntil) return cached;
    const delay=Math.max(0,next-now());
    cached=undefined;
    pending=wait(delay).then(()=>{
      next=now()+3000;
      return read(items);
    }).then(rows=>{
      cached=rows;
      freshUntil=now()+45000;
      return rows;
    }).finally(()=>{ pending=undefined; });
    return pending;
  };
}
