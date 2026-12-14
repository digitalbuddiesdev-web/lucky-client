import React from 'react';

/**
 * Hand-drawn toile / botanical line-art illustrations (Deep Indigo #234386 or Sky Blue #6aa8dc,
 * 1–1.5px stroke, NO fills) matching the Pa'lais sketchbook design system.
 */
export function RosemarySprig({ color = '#234386', className = '' }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 220"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
    >
      <path
        d="M62 210 C58 160, 64 110, 56 18"
        stroke={color}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {[
        'M59 180 C40 170, 26 154, 22 140',
        'M60 178 C78 168, 92 152, 98 138',
        'M59 152 C42 142, 24 128, 18 112',
        'M60 148 C78 136, 94 122, 100 106',
        'M60 122 C42 112, 26 98, 22 82',
        'M60 118 C78 106, 92 92, 96 76',
        'M59 92 C44 82, 30 68, 28 54',
        'M59 88 C74 78, 86 64, 90 48',
        'M58 64 C46 54, 38 42, 36 30',
        'M58 60 C68 50, 78 38, 82 26',
        'M56 38 C50 28, 46 20, 46 12',
        'M56 36 C64 26, 68 18, 70 10',
      ].map((d, i) => (
        <path
          key={i}
          d={d}
          stroke={color}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}

export function GarlicBulb({ color = '#6aa8dc', className = '' }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
    >
      <path
        d="M58 14 C56 28, 52 40, 40 50 C24 64, 22 86, 38 98 C50 106, 70 106, 82 98 C98 86, 96 64, 80 50 C68 40, 64 28, 62 14 Z"
        stroke={color}
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M58 26 C52 48, 42 74, 48 101"
        stroke={color}
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <path
        d="M62 26 C68 48, 78 74, 72 101"
        stroke={color}
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <path
        d="M60 32 C60 56, 60 80, 60 104"
        stroke={color}
        strokeWidth="1"
        strokeDasharray="3 4"
      />
      <path d="M52 104 L48 112 M60 105 L60 114 M68 104 L72 112" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export function ButcherKnifeSketch({ color = '#234386', className = '' }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 90"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
    >
      <path
        d="M18 32 L138 22 C140 42, 138 56, 128 66 L26 62 C20 56, 16 44, 18 32 Z"
        stroke={color}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M138 26 L202 22 C208 22, 210 34, 202 38 L138 42"
        stroke={color}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="40" r="3" stroke={color} strokeWidth="1.2" />
      <circle cx="158" cy="31" r="2.2" stroke={color} strokeWidth="1.2" />
      <circle cx="184" cy="29" r="2.2" stroke={color} strokeWidth="1.2" />
      <path d="M24 54 C60 58, 96 58, 124 56" stroke={color} strokeWidth="0.9" strokeDasharray="4 4" />
    </svg>
  );
}

export function RoosterCrestEmblem({ color = '#234386', className = '' }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      fill="none"
      className={className}
    >
      <circle cx="24" cy="24" r="21" stroke={color} strokeWidth="1.5" />
      <path
        d="M17 20 C17 13, 21 10, 23 14 C25 9, 29 10, 28 16 C32 14, 34 18, 30 22 C33 23, 35 25, 32 27 C30 28, 29 31, 29 34 C29 36, 20 37, 17 34 C14 31, 14 25, 17 20 Z"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="26" cy="22" r="1.2" fill={color} />
    </svg>
  );
}
