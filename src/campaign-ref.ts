// Preserve a campaign code through navigation in this tab. Never copy whole URLs or ad IDs.
export function readCampaign() {
  const url = new URLSearchParams(window.location.search);
  const tag = url.get('utm_campaign') || url.get('utm_source') || '';
  const safe = /^[a-z0-9_-]{1,72}$/i.test(tag) ? tag : '';
  try {
    if (safe) sessionStorage.setItem('cellztech-campaign', safe);
    return safe || sessionStorage.getItem('cellztech-campaign') || '';
  } catch { return safe; }
}
