import { randomUUID } from 'node:crypto';
import { getOAuthBaseUrl, getRepairDeskRedirectUri } from '../../repairdesk-oauth-utils.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ok:false});
  }
  if (process.env.VERCEL_ENV==='preview' || !process.env.CELLZTECH_ADMIN_KEY ||
      req.headers?.['x-cellztech-admin-key'] !== process.env.CELLZTECH_ADMIN_KEY) {
    return res.status(403).json({ok:false});
  }
  const clientId = process.env.REPAIRDESK_CLIENT_ID;
  if (!clientId || !process.env.REPAIRDESK_CLIENT_SECRET || !process.env.REPAIRDESK_REDIRECT_URI) {
    return res.status(503).json({ok:false});
  }

  const redirectUri = getRepairDeskRedirectUri(req);
  const target = new URL(redirectUri);
  // The callback must return to the same host as the staff-only request.
  if (target.protocol !== 'https:' || target.pathname !== '/api/repairdesk/oauth/callback') {
    return res.status(503).json({ok:false});
  }
  if (target.host !== req.headers.host) {
    return res.status(409).json({ok:false,adminUrl:target.origin+'/admin'});
  }
  const state = randomUUID();
  const url = new URL(getOAuthBaseUrl()+'/authorize');
  url.searchParams.set('client_id',clientId);
  url.searchParams.set('redirect_uri',redirectUri);
  url.searchParams.set('response_type','code');
  url.searchParams.set('state',state);
  res.setHeader('Set-Cookie','__Host-ctdesk='+state+'; Max-Age=600; Path=/; Secure; HttpOnly; SameSite=Lax');
  return res.status(200).json({ok:true,authorize:url.href});
}
