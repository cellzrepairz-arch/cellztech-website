import { useEffect, useState } from 'react';
import { HOLIDAY_END, RENEWAL_END } from './ultra-offers';

// Never freeze a time-limited price into static HTML. Recheck open tabs at the Chicago cutoffs.
function phase() {
  if (typeof window === 'undefined') return 0;
  if (import.meta.env.CT_PREVIEW && Date.now() < Date.parse(HOLIDAY_END)) return 1;
  return Date.now() < Date.parse(HOLIDAY_END) ? 2 : Date.now() < Date.parse(RENEWAL_END) ? 1 : 0;
}
export function useCampaign() {
  const [current, setCurrent] = useState(phase);
  useEffect(() => {
    if (!current) return;
    const refresh = () => setCurrent(phase());
    const end = Date.parse(current===2 ? HOLIDAY_END : RENEWAL_END);
    let timer: number;
    function schedule() {
      if (end <= Date.now()) { refresh(); return; }
      timer = window.setTimeout(schedule, Math.min(end-Date.now(), 2147483647));
    }
    schedule();
    document.addEventListener('visibilitychange', refresh);
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', refresh); };
  }, [current]);
  return {activation:current===2, renewal:current>0};
}
