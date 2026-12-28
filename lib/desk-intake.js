import { getRepairDeskAccessToken, buildRepairDeskApiUrl } from '../api/repairdesk-oauth-utils.js';

const normalize = value => String(value || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
const digits = value => String(value || '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
const id = value => /^[a-z0-9_-]{1,64}$/i.test(String(value ?? '')) ? String(value) : '';

export function matchDevice(brands, request) {
  // A broad keyword hit can pick a part for the wrong phone. Match the entire model.
  const matches = brands.flatMap(brand => Array.isArray(brand?.devices) ? brand.devices : [])
    .filter(model => normalize(model?.name) && normalize(model.name) === normalize(request.model));
  if (matches.length !== 1) return null;
  return matches[0];
}

function matchingCustomer(rows, body) {
  if (!rows.length) return null;
  const unique = new Map(rows.map(row=>[id(row?.cid || row?.customer_id || row?.id),row]));
  const [cid, customer] = [...unique][0];
  const samePhone = [customer?.phone,customer?.mobile].some(p=>digits(p)===digits(body.phone));
  const sameEmail = customer?.email && customer.email.trim().toLowerCase() === body.email;
  const name = String(customer?.fullName || [customer?.first_name,customer?.last_name].filter(Boolean).join(' '));
  const sameName = name.trim().toLowerCase() === body.name.toLowerCase();
  if (unique.size !== 1 || !cid || !samePhone || (!sameEmail && !sameName) || (customer?.email && !sameEmail)) {
    throw new Error('Check customer match before creating a lead');
  }
  return cid;
}

function time(date, start, offset) {
  const t = new Date(date+'T'+start+':00Z');
  t.setUTCMinutes(t.getUTCMinutes()+offset);
  return t.toISOString().slice(0,16).replaceAll('-','/').replace('T',' ');
}

// The documented appointment endpoint accepts a customer summary, returning the
// resulting customer and lead IDs. A separate customer POST can leave duplicates.
export async function sendLead(body, notes) {
  const token = await getRepairDeskAccessToken().catch(()=>null);
  if (!token) throw new Error('Check RepairDesk authorization');
  async function call(path, payload) {
    const options = {
      headers: {Authorization: 'Bearer '+token, 'Content-Type':'application/json'},
      signal: AbortSignal.timeout(payload ? 6500 : 4500),
      ...(payload ? {method:'POST',body:JSON.stringify(payload)} : {method:'GET'})
    };
    let response, result;
    try {
      response = await fetch(buildRepairDeskApiUrl(path), options);
      result = await response.json();
    } catch {
      throw new Error(payload ? 'Check RepairDesk for this reference before retrying' : 'RepairDesk lookup unavailable');
    }
    if ([401,403].includes(response.status)) throw new Error('Check RepairDesk authorization');
    if (response.status===429) throw new Error('RepairDesk request limit reached');
    if (!response.ok || result?.success===false || Number(result?.statusCode)>=400) {
      throw new Error(payload ? 'Check lead details and search RepairDesk before retrying' : 'RepairDesk lookup unavailable');
    }
    if (!payload && !Array.isArray(result?.data)) throw new Error('Review RepairDesk lookup');
    return result?.data;
  }

  const number = digits(body.phone);
  const contacts = [call('/customers?phone='+encodeURIComponent(number))];
  if (number.length === 10) contacts.push(call('/customers?phone=1'+number));
  if (process.env.REPAIRDESK_SEND_CUSTOMER_EMAIL === 'true') contacts.push(call('/customers?email='+encodeURIComponent(body.email)));
  const [customers,inventory] = await Promise.all([Promise.all(contacts),call('/appointment/inventory')]);
  const customerId = matchingCustomer(customers.flat(),body);
  const device = matchDevice(inventory,body);
  const deviceId = id(device?.id) || id(process.env.REPAIRDESK_DEFAULT_APPOINTMENT_DEVICE_ID);
  const issue = device?.problems?.find(item=>normalize(item.name)===normalize(body.issue));
  const problems = issue && id(issue.id) ? [{id:id(issue.id),name:issue.name}] : [];
  const [firstName,...rest] = body.name.split(/\s+/);
  const summary = {
    firstName, lastName:rest.join(' '), mobile:body.phone,
    referredBy:process.env.REPAIRDESK_REFERRED_BY || 'CellzTech website',
    ...(process.env.REPAIRDESK_SEND_CUSTOMER_EMAIL==='true'?{email:body.email}:{})
  };
  const item = {
    repairType:process.env.REPAIRDESK_DEFAULT_APPOINTMENT_REPAIR_TYPE || '0',
    serviceType:process.env.REPAIRDESK_DEFAULT_APPOINTMENT_SERVICE_TYPE || '5',
    device:deviceId || body.model, additionalProblem:body.issue, customerNotes:notes,
    price:process.env.REPAIRDESK_DEFAULT_LEAD_PRICE || '0.00',
    tax:process.env.REPAIRDESK_DEFAULT_LEAD_TAX || '0.00',
    repairProdItems:problems, startTime:time(body.requestedDate,body.requestedTime,0),
    endTime:time(body.requestedDate,body.requestedTime,Number(process.env.REPAIRDESK_DEFAULT_LEAD_MINUTES)||30)
  };
  // The request UUID has already been claimed in the database. One write only.
  const lead = await call('/appointment/create',{summary,devices:[item]});
  const leadId = id(lead?.id || lead?.lead_id || lead?.appointment_id);
  const orderId = id(lead?.order_id || lead?.lead_order_id);
  if (!leadId && !orderId) throw new Error('Check RepairDesk for this reference before retrying');
  const returnedId = id(lead?.customer_id || lead?.cid);
  return {id:leadId,orderId,customerId:returnedId || customerId,
    review: Boolean(customerId && returnedId && customerId !== returnedId)};
}
