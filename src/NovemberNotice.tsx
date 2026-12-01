import { localizedPath } from './site-language';
import React from 'react';
import { ChristmasLights, WinterMark } from './SeasonDetails';
import { HolidayWalkers } from './HolidayWalkers';
import { HOLIDAY_END } from './ultra-offers';
import type { SiteLanguage } from './site-copy';
const text = {
  en: ['MERRY CHRISTMAS FROM CELLZTECH','Final month of Ultra Mobile holiday offers · through December 31, 2026.','See offers'],
  pl: ['CELLZTECH ŻYCZY WESOŁYCH ŚWIĄT','Ostatni miesiąc świątecznych ofert Ultra Mobile · do 31 grudnia 2026 r.','Zobacz oferty'],
  es: ['¡CELLZTECH TE DESEA FELIZ NAVIDAD!','Último mes de ofertas navideñas de Ultra Mobile · hasta el 31 de diciembre de 2026.','Ver ofertas'],
  uk: ['CELLZTECH ВІТАЄ З РІЗДВОМ','Останній місяць святкових пропозицій Ultra Mobile · до 31 грудня 2026 року.','Переглянути']
};
export function HolidayNotice({lang}:{lang:SiteLanguage}) {
  if(Date.now() >= Date.parse(HOLIDAY_END)) return null;
  const t=text[lang];
  return <div className="novNotice"><div className="oct-container"><strong><WinterMark />{t[0]}</strong><span>{t[1]}</span><a href={localizedPath('/ultra-mobile#holiday',lang)}>{t[2]}</a></div><ChristmasLights /><HolidayWalkers lang={lang} /></div>;
}
// Legacy entrypoint retained for existing imports.
export const NovemberNotice = HolidayNotice;
