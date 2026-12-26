import { randomUUID } from 'node:crypto';

const validId = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
export function repairIdentity(value) {
  if (value !== undefined && (typeof value !== 'string' || !validId.test(value))) return null;
  const id = value?.toLowerCase() || randomUUID();
  return { id, reference:'CT-'+id.slice(0,13).toUpperCase() };
}

function table() {
  const {SUPABASE_URL:url, SUPABASE_SERVICE_ROLE_KEY:key, SUPABASE_REPAIR_REQUESTS_TABLE:name='website_repair_requests'} = process.env;
  if (!url || !key) throw new Error('Storage not configured');
  return { endpoint:url.replace(/\/+$/,'')+'/rest/v1/'+name,
    headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'} };
}

export async function claimRequest(request) {
  const { endpoint, headers } = table();
  const record = {
    id:request.id, submitted_at:request.submittedAt, source:request.source,
    device:request.device, series:request.series, model:request.model, issue:request.issue,
    customer_name:request.name, customer_phone:request.phone, customer_email:request.email,
    requested_date:request.requestedDate, requested_time:request.requestedTimeLabel,
    notes:request.notes, status:'repairdesk_pending', raw_payload:request
  };
  // Existing UUID primary key is the atomic claim, including concurrent submissions.
  const result = await fetch(endpoint, {method:'POST',headers:{...headers,Prefer:'return=minimal'},
    body:JSON.stringify(record),signal:AbortSignal.timeout(4500)});
  if(result.ok) return 'saved';
  if(result.status!==409) throw new Error('Storage not confirmed');
  const previous = await fetch(endpoint+'?id=eq.'+request.id+'&select=raw_payload&limit=1',
    {method:'GET',headers,signal:AbortSignal.timeout(3500),cache:'no-store'});
  if(!previous.ok) throw new Error('Could not verify submission');
  const existing = (await previous.json())?.[0]?.raw_payload;
  const fields = ['id','device','series','model','issue','name','phone','email','requestedDate','requestedTime','notes','contactPreference','protector','checkProtector'];
  return existing && fields.every(key=>existing[key]===request[key]) ? 'repeat' : 'conflict';
}

export async function updateRequest(id,values) {
  const { endpoint, headers } = table();
  const result = await fetch(endpoint+'?id=eq.'+id+'&select=id',{method:'PATCH',headers:{...headers,Prefer:'return=representation'},
    body:JSON.stringify(values),signal:AbortSignal.timeout(4000)});
  if(!result.ok || (await result.json())?.[0]?.id !== id) throw new Error('Review saved request');
}
