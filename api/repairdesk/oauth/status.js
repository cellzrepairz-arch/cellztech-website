import { repairDeskFetch } from '../../repairdesk-oauth-utils.js';

// Only staff can initiate a provider read. A saved token alone cannot prove a working sync.
export default async function handler(req,res) {
  res.setHeader('Cache-Control','private, no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow','POST');
    return res.status(405).json({ok:false});
  }
  if (process.env.VERCEL_ENV==='preview' || !process.env.CELLZTECH_ADMIN_KEY ||
    req.headers?.['x-cellztech-admin-key'] !== process.env.CELLZTECH_ADMIN_KEY) {
    return res.status(403).json({ok:false});
  }
  try {
    const response = await repairDeskFetch('/appointment/servicetypes',{signal:AbortSignal.timeout(5000)});
    const result = await response.json();
    if(response.ok && result.success !== false && Array.isArray(result.data)) {
      return res.status(200).json({ok:true,verified:true});
    }
  } catch { /* Keep provider data and configuration server-side. */ }
  return res.status(503).json({ok:false,verified:false});
}
