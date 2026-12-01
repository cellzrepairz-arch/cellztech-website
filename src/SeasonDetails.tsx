import React from 'react';

/** Static, decorative winter marks. Never intercept input or cover the price card. */
export function WinterMark({ className = '' }: { className?: string }) {
  return <svg className={className} width="24" height="24" viewBox="0 0 48 48" fill="none" aria-hidden="true" focusable="false">
    <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M24 4v40M6.7 14l34.6 20M6.7 34l34.6-20"/>
      <path d="m17 9 7 7 7-7m-14 30 7-7 7 7M7 22l9-2-2-9m27 15-9 2 2 9M7 26l9 2-2 9m27-15-9-2 2-9"/>
    </g>
  </svg>;
}
// Alias used only by the legacy October entrypoint.
export const AutumnLeaf = WinterMark;

const bulbColors = ['#e84b57', '#39b968', '#438fea', '#eeb631', '#ffe5ac'];

/** A decorative C7 strand: dark green wire, ribbed sockets and rounded glass bulbs. */
export function ChristmasLights() {
  return <div className="dec-holiday-lights" aria-hidden="true">
    {Array.from({ length: 30 }, (_, index) => <span
      className="dec-light"
      key={index}
      style={{
        '--bulb-color': bulbColors[index % bulbColors.length],
        '--twinkle-delay': `${-((index * 1.17) % 4.2).toFixed(2)}s`,
        '--twinkle-duration': `${(2.8 + (index % 5) * .35).toFixed(2)}s`,
        '--bulb-tilt': `${[-9, 6, -4, 10, -6][index % 5]}deg`
      } as React.CSSProperties}
    >
      <svg className="dec-light-wire" viewBox="0 0 100 12" preserveAspectRatio="none" focusable="false">
        <path d="M-1 2Q25 10 50 6T101 2" fill="none" stroke="#315747" strokeWidth="1.8"/>
      </svg>
      <svg className="dec-c7-bulb" width="24" height="43" viewBox="0 0 24 43" fill="none" focusable="false">
        <path d="M12 1v5" stroke="#315747" strokeWidth="2"/>
        <rect x="7" y="5" width="10" height="9" rx="2" fill="#244b3c"/>
        <path d="M8 7h8M8 10h8M8 13h8" stroke="#668977" strokeWidth=".8"/>
        <g className="dec-c7-glass">
          <ellipse className="dec-c7-glow" cx="12" cy="25" rx="10" ry="13" fill="currentColor"/>
          <path d="M7 13C4 16 2.8 19.2 3.7 24.1C4.6 29.1 9.1 35.9 12 38C14.9 35.9 19.4 29.1 20.3 24.1C21.2 19.2 20 16 17 13Z" fill="currentColor" stroke="#244b3c" strokeOpacity=".22" strokeWidth=".7"/>
          <path d="M7.7 17.3c-1.6 2.5-1.7 5.3-.4 8.6" stroke="#fff" strokeOpacity=".62" strokeWidth="2" strokeLinecap="round"/>
          <path d="M15.6 17.4c2.3 4.4 1.7 8.3-1.8 14.3" stroke="#fff" strokeOpacity=".18" strokeWidth="1.2" strokeLinecap="round"/>
        </g>
      </svg>
    </span>)}
  </div>;
}

export function SeasonDetails({ variant }: { variant: 'device' | 'ultra' }) {
  return <div className={`dec-winter-details dec-winter-${variant}`} aria-hidden="true">
    <WinterMark className="dec-flake-one" />
    <WinterMark className="dec-flake-two" />
    <WinterMark className="dec-flake-three" />

  </div>;
}
