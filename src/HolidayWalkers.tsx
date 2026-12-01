import React, { useState } from 'react';
import { localizedPath } from './site-language';
import type { SiteLanguage } from './site-copy';
import './holiday-walkers.css';

const captions: Record<SiteLanguage, { phones: string; repairs: string; close: string }> = {
  en: { phones: 'Santa: see our phones', repairs: 'Elf: explore phone repairs', close: 'Hide holiday characters' },
  pl: { phones: 'Mikołaj: zobacz telefony', repairs: 'Elf: sprawdź naprawy', close: 'Ukryj świąteczne postacie' },
  es: { phones: 'Papá Noel: ver teléfonos', repairs: 'Duende: ver reparaciones', close: 'Ocultar personajes navideños' },
  uk: { phones: 'Санта: переглянути телефони', repairs: 'Ельф: послуги ремонту', close: 'Приховати святкових персонажів' }
};

/** Small, accessible holiday cameo. The independent arms actually wave. */
export function HolidayWalkers({ lang }: { lang: SiteLanguage }) {
  const [hidden, setHidden] = useState(() => {
    try { return typeof sessionStorage !== 'undefined' && sessionStorage.getItem('cellztech-holiday-helpers-hidden') === '1'; }
    catch { return false; }
  });
  if (hidden) return null;
  const t = captions[lang];
  const hide = () => {
    setHidden(true);
    try { sessionStorage.setItem('cellztech-holiday-helpers-hidden', '1'); } catch { /* Storage is optional. */ }
  };

  return <aside className="dec-holiday-helpers" aria-label="CellzTech Christmas helpers">
    <a className="dec-helper-link dec-helper-santa" href={localizedPath('/phones', lang)} aria-label={t.phones} title={t.phones}>
      <svg viewBox="0 0 120 150" aria-hidden="true" focusable="false">
        <ellipse cx="61" cy="146" rx="44" ry="3.5" fill="#133554" fillOpacity=".2"/>
        <path d="M34 111 L35 135 L53 136 L57 112Z M68 111 L67 136 L85 136 L89 111Z" fill="#c82037"/>
        <path d="M27 136 Q27 128 40 130 H56 L58 143 H27Z M66 135 Q67 128 78 130 H89 Q99 132 98 143 H66Z" fill="#15243a"/>
        <path d="M45 74 Q65 60 86 74 Q103 84 103 118 Q61 132 20 118 Q20 91 45 74Z" fill="#df273b" stroke="#af1a30" strokeWidth="2"/>
        <path d="M22 117 Q61 127 102 117" fill="none" stroke="#fffdf6" strokeWidth="11" strokeLinecap="round"/>
        <path d="M60 76 L60 121" stroke="#fff9f0" strokeWidth="10" strokeLinecap="round"/>
        <path d="M28 105 Q59 111 95 105" stroke="#142238" strokeWidth="12" strokeLinecap="round"/>
        <rect x="53" y="99" width="17" height="13" rx="3" fill="#f9ca56" stroke="#ac791b" strokeWidth="1.5"/>
        <rect x="59" y="103" width="6" height="5" rx="1" fill="#2b3646"/>
        <path d="M29 88 Q13 89 14 110" fill="none" stroke="#cb2339" strokeWidth="16" strokeLinecap="round"/>
        <circle cx="13" cy="108" r="9" fill="#fff9f1" stroke="#d9dde4" strokeWidth="1"/>
        <g transform="rotate(-13 22 100)">
          <rect x="8" y="79" width="25" height="40" rx="5" fill="#172d43" stroke="#4c6878" strokeWidth="1.5"/>
          <rect x="11" y="84" width="19" height="29" rx="2.5" fill="#0a91e7"/>
          <path d="M16 92 L25 92 M16 98 L23 98 M16 104 L25 104" stroke="#f7fdff" strokeWidth="1.8" strokeLinecap="round"/>
        </g>
        <g className="dec-santa-wave-arm">
          <path d="M91 90 Q112 76 103 55" fill="none" stroke="#cb253b" strokeWidth="16" strokeLinecap="round"/>
          <circle cx="103" cy="53" r="9" fill="#fff8f0" stroke="#dfe3e9" strokeWidth="1"/>
        </g>
        <ellipse cx="62" cy="62" rx="31" ry="32" fill="#f8c9a5" stroke="#dfa883" strokeWidth="1.3"/>
        <path d="M40 69 Q28 82 43 100 Q43 111 55 109 Q59 120 67 112 Q81 116 84 104 Q100 100 91 81 Q89 71 84 67 Q83 84 65 88 Q48 86 40 69Z" fill="#fffefa" stroke="#e2e9ef" strokeWidth="1.1"/>
        <path d="M46 72 Q53 65 63 73 Q72 65 80 72 Q73 85 62 79 Q53 86 46 72Z" fill="#fff" stroke="#e5e5e5" strokeWidth=".6"/>
        <path d="M51 57 Q55 53 59 57 M70 57 Q74 53 78 57" stroke="#fff" strokeWidth="5" strokeLinecap="round"/>
        <circle cx="54" cy="62" r="2.2" fill="#304051"/><circle cx="74" cy="62" r="2.2" fill="#304051"/>
        <ellipse cx="63" cy="69" rx="6.5" ry="4.8" fill="#f39788"/>
        <path d="M59 83 Q63 87 69 83" fill="none" stroke="#b96059" strokeWidth="1.8" strokeLinecap="round"/>
        <ellipse cx="44" cy="68" rx="5" ry="3" fill="#f6a6a0" fillOpacity=".65"/><ellipse cx="82" cy="68" rx="5" ry="3" fill="#f6a6a0" fillOpacity=".65"/>
        <path d="M33 45 Q37 13 64 13 Q89 11 106 36 L92 47Z" fill="#e22339" stroke="#ad1930" strokeWidth="2"/>
        <path d="M36 45 Q62 36 92 45" stroke="#fffdf8" strokeWidth="12" strokeLinecap="round"/>
        <circle cx="107" cy="38" r="9" fill="#fffdf8" stroke="#e5e9ed" strokeWidth="1"/>
      </svg>
    </a>
    <a className="dec-helper-link dec-helper-elf" href={localizedPath('/repairs', lang)} aria-label={t.repairs} title={t.repairs}>
      <svg viewBox="0 0 112 150" aria-hidden="true" focusable="false">
        <ellipse cx="57" cy="146" rx="38" ry="3.5" fill="#17324a" fillOpacity=".18"/>
        <path d="M36 115 L34 135 M71 115 L72 135" stroke="#f5faf5" strokeWidth="10" strokeDasharray="7 6"/>
        <path d="M29 133 Q26 128 22 139 Q24 145 36 143 L46 139 L45 131Z M66 133 L80 131 Q95 134 86 143 Q73 147 62 141Z" fill="#208d55" stroke="#126640" strokeWidth="1.5"/>
        <circle cx="25" cy="140" r="4" fill="#f6c94f"/><circle cx="84" cy="141" r="4" fill="#f6c94f"/>
        <path d="M27 86 Q54 72 83 88 L89 121 L78 130 L70 121 L60 129 L51 121 L41 129 L29 122Z" fill="#25a766" stroke="#147345" strokeWidth="1.7"/>
        <path d="M31 120 L40 127 L51 118 L60 126 L71 118 L81 126 L89 120" stroke="#f1ce52" strokeWidth="3" fill="none"/>
        <path d="M42 87 L51 98 L57 89 L66 98 L76 87" stroke="#e6cf5b" strokeWidth="4.5" fill="none" strokeLinecap="round"/>
        <circle cx="53" cy="106" r="3.3" fill="#f4c84a"/><circle cx="61" cy="117" r="3.3" fill="#f4c84a"/>
        <path d="M31 112 Q58 117 84 112" stroke="#1d3444" strokeWidth="8" strokeLinecap="round"/>
        <rect x="53" y="108" width="13" height="11" rx="2" fill="#eac04d"/>
        <rect x="57" y="111" width="5" height="5" rx="1" fill="#1c3449"/>
        <g className="dec-elf-wave-arm">
          <path d="M31 92 Q12 90 17 63" fill="none" stroke="#22935a" strokeWidth="11" strokeLinecap="round"/>
          <circle cx="17" cy="60" r="7.5" fill="#f8cfaa" stroke="#e0ac89" strokeWidth="1"/>
        </g>
        <g className="dec-elf-tool-arm">
          <path d="M81 93 Q101 90 95 69" fill="none" stroke="#208954" strokeWidth="11" strokeLinecap="round"/>
          <circle cx="95" cy="70" r="7.5" fill="#f6cbab" stroke="#dca986" strokeWidth="1"/>
          <g transform="rotate(18 97 58)">
            <rect x="92" y="49" width="10" height="23" rx="3" fill="#0879c5" stroke="#184d86" strokeWidth="1.3"/>
            <path d="M95 54 V66 M99 54 V66" stroke="#8bc8ff" strokeWidth="1.2"/>
            <path d="M97 49 V31" stroke="#99afc0" strokeWidth="3.2" strokeLinecap="round"/>
            <path d="M93 31 H101" stroke="#c9d9e6" strokeWidth="2.5" strokeLinecap="round"/>
          </g>
        </g>
        <path d="M27 63 Q10 57 18 78 L34 77Z M79 64 Q99 55 93 78 L80 78Z" fill="#f5c8a5" stroke="#dfae90" strokeWidth="1.2"/>
        <ellipse cx="55" cy="64" rx="27" ry="28" fill="#facfa9" stroke="#d5a080" strokeWidth="1.4"/>
        <path d="M36 47 Q38 35 56 37 Q73 35 75 49 Q66 43 60 45 Q50 36 36 47Z" fill="#774a30"/>
        <circle cx="47" cy="65" r="2.7" fill="#27394a"/><circle cx="65" cy="65" r="2.7" fill="#27394a"/>
        <path d="M49 77 Q56 85 64 77" fill="none" stroke="#b66c55" strokeWidth="2" strokeLinecap="round"/>
        <circle cx="39" cy="73" r="4" fill="#e99799" fillOpacity=".62"/><circle cx="73" cy="73" r="4" fill="#e99799" fillOpacity=".62"/>
        <path d="M29 47 Q40 13 64 15 Q81 15 92 28 L84 30 Q79 14 66 32 Q45 39 29 47Z" fill="#168d57" stroke="#0d6842" strokeWidth="1.5"/>
        <path d="M29 47 L42 39 L52 46 L62 39 L74 46 L84 38" fill="none" stroke="#f4ce56" strokeWidth="6" strokeLinecap="round"/>
        <circle cx="92" cy="28" r="6" fill="#f4c74f" stroke="#b78d2a" strokeWidth=".8"/>
      </svg>
    </a>
    <button type="button" className="dec-helper-close" aria-label={t.close} title={t.close} onClick={hide}>×</button>
  </aside>;
}
