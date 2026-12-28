import {repairDeskFetch} from '../api/repairdesk-oauth-utils.js';

const phone = value => String(value || '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/,'');
const text = value => String(value || '').trim().replace(/\s+/g,' ').toLowerCase();
const valid = value => /^[a-z0-9_-]{1,64}$/i.test(String(value || ''));

// Staff supplies an exact order number after checking the job in RepairDesk.
// Read from the POS, update only an unlinked website row. No automatic replay.
export async function linkExistingLead(req,res,endpoint,headers) {
  const fail = (code,message) => res.status(code).json({ok:false,message});
  let body;
  try { body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body; }
  catch { return fail(400,'Invalid request.'); }
  const rowId = String(body?.id || '').toLowerCase();
  const order = String(body?.order || '').trim().toUpperCase();
  if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(rowId) || !valid(order)) {
    return fail(400,'Enter a valid RepairDesk lead number.');
  }
  const db = async (query,patch) => {
    const result = await fetch(endpoint+'?'+query,{
      headers:patch ? {...headers,'Content-Type':'application/json',Prefer:'return=representation'} : headers,
      method:patch ? 'PATCH' : 'GET', ...(patch ? {body:JSON.stringify(patch)} : {}),
      signal:AbortSignal.timeout(4500),cache:'no-store'
    });
    if (!result.ok) throw new Error('Storage unavailable');
    const rows=await result.json();
    if (!Array.isArray(rows)) throw new Error('Storage unavailable');
    return rows;
  };
  const match = 'id=eq.'+rowId+'&repairdesk_lead_id=is.null&repairdesk_lead_order_id=is.null&repairdesk_ticket_id=is.null&status=not.in.(completed,closed,ultra_sim_request_saved)';
  try {
    const [row] = await db(match+'&select=submitted_at,customer_phone,customer_email,customer_name,device,integration_errors,repairdesk_customer_id');
    if (!row || row.device==='Ultra Mobile SIM' || !(Date.now()-Date.parse(row.submitted_at)>=900000)) {
      return fail(409,'Refresh and check this request. Only unlinked repairs at least 15 minutes old are eligible.');
    }
    const response = await repairDeskFetch('/appointment?keyword='+encodeURIComponent(order));
    const data = await response.json();
    if (!response.ok || data?.success===false || !Array.isArray(data?.data?.LeadsData)) {
      return fail(503,'RepairDesk lookup unavailable. Check the connection.');
    }
    const leads = data.data.LeadsData.map(l=>l?.summary).filter(l=>String(l?.order_id).toUpperCase()===order);
    const lead = leads[0], customer = lead?.customer;
    const samePhone = phone(row.customer_phone).length >= 10 &&
      [customer?.mobile,customer?.phone].some(n=>phone(n)===phone(row.customer_phone));
    const sameEmail = text(customer?.email) && text(customer.email)===text(row.customer_email);
    const sameName = text(row.customer_name) && text(customer?.fullName || customer?.fullname)===text(row.customer_name);
    if (leads.length!==1 || !valid(lead?.id) || !valid(customer?.id) || !samePhone ||
        (text(customer?.email) ? !sameEmail : !sameName) ||
        (row.repairdesk_customer_id && String(row.repairdesk_customer_id)!==String(customer.id))) {
      return fail(409,'Could not verify one matching lead and customer. Check the order number and contact details.');
    }
    const taken = await db('select=id&or=(repairdesk_lead_id.eq.'+lead.id+',repairdesk_lead_order_id.eq.'+order+')&limit=1');
    if (taken.length) return fail(409,'That lead is already linked. Refresh the dashboard.');
    const keep = Array.isArray(row.integration_errors)
      ? row.integration_errors.filter(w=>['Check email delivery','Check calendar notification'].includes(w)) : [];
    const updated = await db(match+'&select=id',{
      status:'repairdesk_lead_linked', repairdesk_customer_id:String(customer.id),
      repairdesk_lead_id:String(lead.id), repairdesk_lead_order_id:order, integration_errors:keep.length?keep:null
    });
    if (updated[0]?.id!==rowId) return fail(409,'This request changed. Refresh the dashboard.');
    return res.status(200).json({ok:true});
  } catch { return fail(503,'Could not confirm the link. Refresh and check the connection.'); }
}
