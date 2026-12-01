import { useState } from 'react';
import { localizedPath } from './site-language';
import type { SiteLanguage } from './site-copy';
import './holiday-walkers.css';

const copy: Record<SiteLanguage, { phones: string; repairs: string; hide: string }> = {
  en: { phones: 'Santa: browse phones', repairs: 'Elf: see repair services', hide: 'Hide holiday characters' },
  pl: { phones: 'Miko\u0142aj: zobacz telefony', repairs: 'Elf: sprawd\u017a us\u0142ugi naprawy', hide: 'Ukryj \u015bwi\u0105teczne postacie' },
  es: { phones: 'Pap\u00e1 Noel: ver tel\u00e9fonos', repairs: 'Duende: ver reparaciones', hide: 'Ocultar personajes navide\u00f1os' },
  uk: { phones: '\u0421\u0430\u043d\u0442\u0430: \u043f\u0435\u0440\u0435\u0433\u043b\u044f\u043d\u0443\u0442\u0438 \u0442\u0435\u043b\u0435\u0444\u043e\u043d\u0438', repairs: '\u0415\u043b\u044c\u0444: \u043f\u043e\u0441\u043b\u0443\u0433\u0438 \u0440\u0435\u043c\u043e\u043d\u0442\u0443', hide: '\u041f\u0440\u0438\u0445\u043e\u0432\u0430\u0442\u0438 \u0441\u0432\u044f\u0442\u043a\u043e\u0432\u0438\u0445 \u043f\u0435\u0440\u0441\u043e\u043d\u0430\u0436\u0456\u0432' },
};

/** Seasonal, optional, accessible ornament; no requests, cookies or personal data. */
export function HolidayWalkers({ lang }: { lang: SiteLanguage }) {
  const [hidden, setHidden] = useState(() => {
    try { return sessionStorage.getItem('cellztech-holiday-helpers-hidden') === '1'; }
    catch { return false; }
  });
  if (hidden) return null;
  const t = copy[lang];
  const dismiss = () => {
    setHidden(true);
    try { sessionStorage.setItem('cellztech-holiday-helpers-hidden', '1'); } catch { /* optional */ }
  };
  return (
    <aside className="cellz-holiday-corner" aria-label="CellzTech Christmas helpers">
      <picture>
        <source media="(prefers-reduced-motion: reduce)" srcSet="/holiday/santa-elf-still.png" />
        <img src="/holiday/santa-elf-wave.webp" alt="" draggable={false} width="483" height="430" />
      </picture>
      <a className="cellz-helper-hotspot santa" href={localizedPath('/phones', lang)} aria-label={t.phones} title={t.phones} />
      <a className="cellz-helper-hotspot elf" href={localizedPath('/repairs', lang)} aria-label={t.repairs} title={t.repairs} />
      <button type="button" className="cellz-helper-dismiss" onClick={dismiss} aria-label={t.hide} title={t.hide}>×</button>
    </aside>
  );
}