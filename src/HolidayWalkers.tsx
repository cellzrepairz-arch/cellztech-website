import React from 'react';
import './holiday-walkers.css';

/** Quiet seasonal decoration; no data, no tracking and no interaction. */
export function HolidayWalkers() {
  return <div className="dec-holiday-parade" aria-hidden="true">
    <svg className="dec-holiday-parade-art" viewBox="0 0 240 109" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false">
      <defs>
        <linearGradient id="cellzSantaCoat" x1="32" y1="37" x2="79" y2="88" gradientUnits="userSpaceOnUse"><stop stopColor="#f43e49"/><stop offset="1" stopColor="#bc1c35"/></linearGradient>
        <linearGradient id="cellzElfCoat" x1="138" y1="42" x2="177" y2="86" gradientUnits="userSpaceOnUse"><stop stopColor="#40bf7b"/><stop offset="1" stopColor="#16814f"/></linearGradient>
      </defs>
      <ellipse cx="68" cy="102" rx="40" ry="4" fill="#142d49" fillOpacity=".16"/>
      <ellipse cx="160" cy="102" rx="36" ry="4" fill="#142d49" fillOpacity=".14"/>
      <g className="dec-parade-foot dec-parade-foot-one" style={{transformOrigin:'57px 80px'}}><path d="M52 76 L52 94 L47 97" stroke="#15253a" strokeWidth="11" strokeLinecap="round"/><path d="M42 94 Q41 100 58 100" stroke="#132239" strokeWidth="8" strokeLinecap="round"/></g>
      <g className="dec-parade-foot dec-parade-foot-two" style={{transformOrigin:'73px 80px'}}><path d="M72 76 L72 94 L76 97" stroke="#192c42" strokeWidth="11" strokeLinecap="round"/><path d="M72 97 Q86 100 92 95" stroke="#142338" strokeWidth="8" strokeLinecap="round"/></g>
      <g className="dec-parade-santa-body">
        <g transform="rotate(-12 29 67)"><rect x="14" y="51" width="24" height="38" rx="5.5" fill="#153650" stroke="#9bc8f7" strokeWidth="2"/><rect x="18" y="57" width="16" height="25" rx="2.5" fill="#1591e9"/><path d="M21 64 L30 64 M21 70 L28 70" stroke="#d6efff" strokeWidth="2" strokeLinecap="round"/></g>
        <path d="M44 61 Q35 60 34 75" stroke="#be1e39" strokeWidth="14" strokeLinecap="round"/><circle cx="34" cy="75" r="8" fill="#fff6ed" stroke="#f7e2d8" strokeWidth="1.5"/>
        <path d="M83 59 Q95 57 97 45" stroke="#c51c3b" strokeWidth="14" strokeLinecap="round"/><circle cx="97" cy="44" r="7.5" fill="#fbe0bd"/>
        <path d="M45 50 Q67 40 83 52 L91 85 Q66 94 38 84 Z" fill="url(#cellzSantaCoat)" stroke="#a81931" strokeWidth="1.5"/>
        <path d="M39 82 Q66 89 91 82" stroke="#fff9ef" strokeWidth="9" strokeLinecap="round"/>
        <path d="M63 47 L63 87" stroke="#fff7eb" strokeWidth="8" strokeLinecap="round"/>
        <path d="M39 70 Q65 76 87 68" stroke="#272f39" strokeWidth="10" strokeLinecap="round"/>
        <rect x="57" y="66" width="16" height="13" rx="3" fill="#ffce62" stroke="#be8a20" strokeWidth="1.6"/><rect x="62" y="69" width="5.5" height="7" rx="1" fill="#273342"/>
        <circle cx="63" cy="33" r="24" fill="#f5cba4" stroke="#dfaa82" strokeWidth="1.5"/>
        <path d="M44 41 Q36 61 61 67 Q89 63 88 41 L78 44 Q70 56 62 54 Q53 56 48 43 Z" fill="#fff9f1"/>
        <path d="M44 41 Q54 35 62 42 Q71 35 82 41" stroke="#fff9f1" strokeWidth="8" strokeLinecap="round"/>
        <circle cx="64" cy="43" r="5" fill="#f0a7a0"/><circle cx="55" cy="30" r="2.4" fill="#2e3847"/><circle cx="72" cy="30" r="2.4" fill="#2e3847"/>
        <path d="M62 47 Q67 50 71 46" stroke="#c7836c" strokeWidth="1.4" strokeLinecap="round"/>
        <path d="M39 25 Q36 7 55 5 Q75 3 89 16 Q91 6 83 3" fill="#d8213d" stroke="#a41e35" strokeWidth="1.5"/>
        <path d="M43 23 Q62 15 84 24" stroke="#fffefa" strokeWidth="10" strokeLinecap="round"/><circle cx="87" cy="8" r="9" fill="#fffefa"/>
      </g>
      <g className="dec-parade-foot dec-parade-elf-foot-one" style={{transformOrigin:'150px 84px'}}><path d="M148 80 L145 96" stroke="#e34346" strokeWidth="8" strokeLinecap="round"/><path d="M143 97 Q135 101 127 96" stroke="#254632" strokeWidth="8" strokeLinecap="round"/></g>
      <g className="dec-parade-foot dec-parade-elf-foot-two" style={{transformOrigin:'173px 84px'}}><path d="M170 80 L174 96" stroke="#d53c41" strokeWidth="8" strokeLinecap="round"/><path d="M174 97 Q184 102 191 94" stroke="#254632" strokeWidth="8" strokeLinecap="round"/></g>
      <g className="dec-parade-elf-body">
        <path d="M174 55 Q187 58 198 48" stroke="#257746" strokeWidth="10" strokeLinecap="round"/><circle cx="199" cy="48" r="6" fill="#f0c5a5"/>
        <g transform="rotate(22 203 37)"><path d="M203 45 L203 16" stroke="#b4c4d3" strokeWidth="4" strokeLinecap="round"/><path d="M198 17 L208 17 M203 11 L203 21" stroke="#e2ecf5" strokeWidth="2.8" strokeLinecap="round"/><rect x="198" y="34" width="10" height="18" rx="3" fill="#0d8fe3" stroke="#064e85" strokeWidth="1.6"/><path d="M200 39 L206 39 M200 44 L206 44" stroke="#a1daff" strokeWidth="1.2"/></g>
        <path d="M141 57 Q132 59 124 54" stroke="#23884b" strokeWidth="10" strokeLinecap="round"/><circle cx="122" cy="53" r="6" fill="#f4c4a1"/>
        <path d="M140 50 Q158 41 178 50 L185 85 Q159 92 134 85Z" fill="url(#cellzElfCoat)" stroke="#126a40" strokeWidth="1.6"/>
        <path d="M135 82 L141 88 L148 82 L155 88 L163 82 L171 88 L184 82" stroke="#edcc66" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M157 48 L159 86" stroke="#d5f0d2" strokeWidth="3" strokeLinecap="round"/>
        <circle cx="159" cy="66" r="3.5" fill="#ffd260"/><circle cx="157" cy="77" r="3.5" fill="#ffd260"/>
        <path d="M143 44 L153 52 L158 45 L164 52 L174 44" stroke="#f0d56c" strokeWidth="5" strokeLinecap="round"/>
        <path d="M137 28 Q124 20 130 39 Q136 44 144 38" fill="#efc1a4" stroke="#cc997f" strokeWidth="1.2"/>
        <path d="M177 28 Q192 19 185 39 Q181 43 175 38" fill="#efc1a4" stroke="#cc997f" strokeWidth="1.2"/>
        <ellipse cx="158" cy="30" rx="19" ry="21" fill="#f8cfab" stroke="#d5a17c" strokeWidth="1.5"/>
        <circle cx="152" cy="31" r="2.4" fill="#233a39"/><circle cx="168" cy="31" r="2.4" fill="#233a39"/>
        <path d="M156 38 Q161 42 166 38" stroke="#b27060" strokeWidth="2" strokeLinecap="round"/>
        <ellipse cx="145" cy="35" rx="5" ry="3" fill="#ee9d98" fillOpacity=".7"/>
        <path d="M136 22 Q153 9 179 21 L172 15 L190 2 Q165 -4 152 6 Q140 11 136 22Z" fill="#21a666" stroke="#116b44" strokeWidth="1.5"/>
        <path d="M137 20 Q155 15 177 21" stroke="#d8f4e6" strokeWidth="5" strokeLinecap="round"/>
        <circle cx="190" cy="3" r="5.5" fill="#f2c744" stroke="#b8861e" strokeWidth="1"/>
      </g>
      <path d="M94 103 C113 99 123 104 134 103" stroke="#87b8dc" strokeOpacity=".45" strokeWidth="2" strokeLinecap="round" strokeDasharray="2 9"/>
    </svg>
  </div>;
}
