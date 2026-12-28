import { useEffect, useState } from 'react';
import { HOLIDAY_END, RENEWAL_END } from './ultra-offers';
import promotions from '../shared/ultra-promos.json';
import { activePromos, chicagoDate } from '../shared/ultra-schedule';

const newYear = Date.parse(HOLIDAY_END);
const renewalEnd = Date.parse(RENEWAL_END);

function currentTime(){
  // Static HTML stays useful indefinitely. The preview lets staff see Jan 1 ahead of time.
  if (typeof window === 'undefined') return null;
  return import.meta.env.CT_PREVIEW ? Math.max(Date.now(),newYear) : Date.now();
}

export function useCampaign() {
  const [now,setNow] = useState(currentTime);
  useEffect(()=>{
    let timer: number;
    function check(){
      clearTimeout(timer);
      setNow(currentTime());
      // Chicago midnight always falls on a UTC hour, including daylight saving time.
      timer=window.setTimeout(check,3600000-Date.now()%3600000);
    }
    check();
    document.addEventListener('visibilitychange',check);
    window.addEventListener('pageshow',check);
    return ()=>{
      clearTimeout(timer);
      document.removeEventListener('visibilitychange',check);
      window.removeEventListener('pageshow',check);
    };
  },[]);
  return {
    year: now===null ? '' : chicagoDate(now).slice(0,4),
    activation: now!==null && now<newYear,
    renewal: now!==null && now<renewalEnd,
    welcome: now!==null && now>=newYear && chicagoDate(now)<='2027-01-10',
    offers: now===null ? [] : activePromos(promotions,now)
  };
}
