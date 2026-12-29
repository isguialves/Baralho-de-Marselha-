import React from 'react';

// Cards 16-30: Green, Blue, Purple
const S = {
  fill: 'none',
  stroke: '#FFFFFF',
  strokeWidth: 1.85,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

export const COOL_ARTWORKS = {
  // === GREEN ===
  abundance: {
    bg: '#0B4B0E',
    bgDeep: '#052907',
    accent: '#49B552',
    backLayer: () => (
      <g opacity="0.72">
        {[
          [38, 42, -25],
          [148, 48, 30],
          [162, 134, -20],
          [34, 178, 25],
          [154, 218, -35],
        ].map(([cx, cy, rot], i) => (
          <g key={i} transform={`translate(${cx} ${cy}) rotate(${rot})`}>
            <ellipse cx="0" cy="4" rx="18" ry="11" fill="#073809" stroke="#FFFFFF" strokeWidth="1.4" />
            <ellipse cx="0" cy="0" rx="18" ry="11" fill="#0B4B0E" stroke="#FFFFFF" strokeWidth="1.5" />
          </g>
        ))}
      </g>
    ),
    midLayer: () => (
      <g>
        {[
          [96, 56, 20],
          [52, 108, -18],
          [136, 104, 15],
          [62, 224, -15],
          [116, 232, 24],
        ].map(([cx, cy, rot], i) => (
          <g key={i} transform={`translate(${cx} ${cy}) rotate(${rot})`}>
            <ellipse cx="0" cy="5" rx="20" ry="12" fill="#063308" stroke="#FFFFFF" strokeWidth="1.6" />
            <ellipse cx="0" cy="0" rx="20" ry="12" fill="#0B4B0E" stroke="#FFFFFF" strokeWidth="1.8" />
          </g>
        ))}
      </g>
    ),
    heroLayer: () => (
      <g>
        {[
          [100, 146, -12],
          [44, 148, 32],
          [144, 168, -28],
          [88, 194, 18],
        ].map(([cx, cy, rot], i) => (
          <g key={i} transform={`translate(${cx} ${cy}) rotate(${rot})`}>
            <ellipse cx="0" cy="5.5" rx="21" ry="12.5" fill="#063308" stroke="#FFFFFF" strokeWidth="1.8" />
            <ellipse cx="0" cy="0" rx="21" ry="12.5" fill="#0B4B0E" stroke="#FFFFFF" strokeWidth="2.1" />
            <ellipse cx="0" cy="0" rx="14" ry="7.5" fill="none" stroke="#FFFFFF" strokeWidth="1" strokeOpacity="0.65" />
          </g>
        ))}
      </g>
    ),
  },

  balance: {
    bg: '#0B8B10',
    bgDeep: '#065C09',
    accent: '#5DE264',
    backLayer: (uid) => (
      <>
        <rect x="100" y="0" width="110" height="280" fill={`url(#dots-${uid})`} />
        <line x1="100" y1="0" x2="100" y2="280" {...S} />
      </>
    ),
    midLayer: () => null,
    heroLayer: (uid) => (
      <g>
        <circle cx="100" cy="140" r="54" fill="#0B8B10" stroke="#FFFFFF" strokeWidth="2.2" />
        <path
          d="M 62 178 A 54 54 0 0 1 138 102 Z"
          fill={`url(#dots-${uid})`}
          stroke="#FFFFFF"
          strokeWidth="2"
        />
        <line x1="62" y1="178" x2="138" y2="102" {...S} strokeWidth="2.2" />
      </g>
    ),
  },

  growth: {
    bg: '#1E5708',
    bgDeep: '#103603',
    accent: '#76C94F',
    backLayer: () => (
      <>
        <line x1="0" y1="112" x2="200" y2="112" {...S} strokeOpacity="0.65" />
        <line x1="0" y1="186" x2="200" y2="186" {...S} strokeOpacity="0.65" />
        <line x1="100" y1="0" x2="100" y2="280" {...S} strokeOpacity="0.65" />
      </>
    ),
    midLayer: (uid) => (
      <circle cx="100" cy="112" r="56" fill={`url(#dots-${uid})`} stroke="#FFFFFF" strokeWidth="1.9" />
    ),
    heroLayer: () => (
      <g>
        {/* Complete plant (bloom + stem + leaves) united on heroLayer so flower never detaches from stem */}
        <line x1="100" y1="152" x2="100" y2="280" {...S} strokeWidth="2.2" />
        <path d="M 100 256 C 68 254 54 226 52 198 C 78 202 98 226 100 256 Z" fill="#1E5708" stroke="#FFFFFF" strokeWidth="2" />
        <path d="M 100 256 C 132 254 146 226 148 198 C 122 202 102 226 100 256 Z" fill="#1E5708" stroke="#FFFFFF" strokeWidth="2" />
        <path d="M 100 154 C 70 144 62 108 72 86 C 88 94 98 112 100 154 Z" fill="#1E5708" stroke="#FFFFFF" strokeWidth="2" />
        <path d="M 100 154 C 130 144 138 108 128 86 C 112 94 102 112 100 154 Z" fill="#1E5708" stroke="#FFFFFF" strokeWidth="2" />
        <path d="M 100 154 C 78 130 80 94 100 72 C 120 94 122 130 100 154 Z" fill="#1E5708" stroke="#FFFFFF" strokeWidth="2.2" />
      </g>
    ),
  },

  movement: {
    bg: '#21AE19',
    bgDeep: '#12730D',
    accent: '#7EF576',
    backLayer: (uid) => <rect x="0" y="0" width="200" height="280" fill={`url(#dots-${uid})`} />,
    midLayer: () => (
      <g>
        {/* 2 distant diagonal cylinders (exact perpendicular width = 2*r = 20px along 45deg) */}
        <path d="M -20 132 L 78 34 L 92 48 L -6 146 Z" fill="#21AE19" stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="85" cy="41" r="10" fill="#21AE19" stroke="#FFFFFF" strokeWidth="2" />
        <path d="M -20 228 L 136 72 L 150 86 L -6 242 Z" fill="#21AE19" stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="143" cy="79" r="10" fill="#21AE19" stroke="#FFFFFF" strokeWidth="2" />
      </g>
    ),
    heroLayer: () => (
      <g>
        {/* 2 foreground diagonal cylinders cleanly spaced */}
        <path d="M -20 180 L 106 54 L 120 68 L -6 194 Z" fill="#1A9413" stroke="#FFFFFF" strokeWidth="2.15" />
        <circle cx="113" cy="61" r="10" fill="#21AE19" stroke="#FFFFFF" strokeWidth="2.15" />
        <path d="M -20 278 L 76 182 L 90 196 L -6 292 Z" fill="#1A9413" stroke="#FFFFFF" strokeWidth="2.15" />
        <circle cx="83" cy="189" r="10" fill="#21AE19" stroke="#FFFFFF" strokeWidth="2.15" />
      </g>
    ),
  },

  rest: {
    bg: '#2CBB5A',
    bgDeep: '#1A853C',
    accent: '#82F2A5',
    backLayer: () => <circle cx="100" cy="140" r="66" fill="rgba(255,255,255,0.06)" />,
    midLayer: () => null,
    heroLayer: () => (
      <g>
        <path d="M 38 134 A 24 20 0 0 0 86 134" {...S} strokeWidth="2.3" />
        {[[-22, 10, -28, 16], [-11, 17, -14, 25], [0, 20, 0, 29], [11, 17, 14, 25], [22, 10, 28, 16]].map(
          ([x1, y1, x2, y2], i) => (
            <line key={`l${i}`} x1={62 + x1} y1={134 + y1} x2={62 + x2} y2={134 + y2} {...S} strokeWidth="1.9" />
          )
        )}
        <path d="M 114 134 A 24 20 0 0 0 162 134" {...S} strokeWidth="2.3" />
        {[[-22, 10, -28, 16], [-11, 17, -14, 25], [0, 20, 0, 29], [11, 17, 14, 25], [22, 10, 28, 16]].map(
          ([x1, y1, x2, y2], i) => (
            <line key={`r${i}`} x1={138 + x1} y1={134 + y1} x2={138 + x2} y2={134 + y2} {...S} strokeWidth="1.9" />
          )
        )}
      </g>
    ),
  },

  // === BLUE ===
  cleanse: {
    bg: '#2A94E6',
    bgDeep: '#1562A3',
    accent: '#85CAFF',
    backLayer: () => (
      <circle cx="100" cy="138" r="50" fill="rgba(255,255,255,0.06)" />
    ),
    midLayer: () => (
      /* Moon/Sun orb sitting partially behind the ocean horizon */
      <circle cx="100" cy="138" r="50" fill="rgba(42,148,230,0.35)" stroke="#FFFFFF" strokeWidth="2.2" />
    ),
    heroLayer: (uid) => (
      /* Foreground wavy ocean cleanly overlapping the lower orb with zero seam gap */
      <g>
        <path
          d="M -14 146 Q 0 136 14 146 T 42 146 T 70 146 T 98 146 T 126 146 T 154 146 T 182 146 T 214 146 V 290 H -14 Z"
          fill="#2A94E6"
          fillOpacity="0.62"
        />
        <path
          d="M -14 146 Q 0 136 14 146 T 42 146 T 70 146 T 98 146 T 126 146 T 154 146 T 182 146 T 214 146 V 290 H -14 Z"
          fill={`url(#dots-${uid})`}
        />
        <path
          d="M -14 146 Q 0 136 14 146 T 42 146 T 70 146 T 98 146 T 126 146 T 154 146 T 182 146 T 214 146"
          {...S}
          strokeWidth="2.2"
        />
      </g>
    ),
  },

  flow: {
    bg: '#4CCAC3',
    bgDeep: '#27918B',
    accent: '#9EF5F0',
    backLayer: (uid) => (
      <rect x="0" y="0" width="200" height="280" fill={`url(#dots-${uid})`} />
    ),
    midLayer: () => null,
    heroLayer: () => (
      <g>
        {/* Solid curved river ribbon so the 5 wave lines glide cohesively over the dotted field */}
        <path
          d="M -14 106 Q 0 97 14 106 T 42 106 T 70 106 T 98 106 T 126 106 T 154 106 T 182 106 T 214 106 V 170 Q 198 161 182 170 T 154 170 T 126 170 T 98 170 T 70 170 T 42 170 T 14 170 T -14 170 Z"
          fill="#4CCAC3"
        />
        {[106, 122, 138, 154, 170].map((y) => (
          <path
            key={y}
            d={`M -14 ${y} Q 0 ${y - 9} 14 ${y} T 42 ${y} T 70 ${y} T 98 ${y} T 126 ${y} T 154 ${y} T 182 ${y} T 214 ${y}`}
            {...S}
            strokeWidth="2.2"
          />
        ))}
      </g>
    ),
  },

  reflection: {
    bg: '#5B8AD9',
    bgDeep: '#355CA1',
    accent: '#A3C4FF',
    backLayer: () => (
      <line x1="0" y1="140" x2="200" y2="140" {...S} strokeOpacity="0.88" />
    ),
    midLayer: () => null,
    heroLayer: (uid) => (
      <g>
        {/* Complete mirrored reflection unit kept united so cradles never detach from orbs */}
        <line x1="100" y1="120" x2="100" y2="160" {...S} strokeWidth="2" />
        <path d="M 60 88 A 42 42 0 0 0 140 88" {...S} strokeWidth="2" />
        <path d="M 60 192 A 42 42 0 0 1 140 192" {...S} strokeWidth="2" />
        <circle cx="100" cy="84" r="34" fill={`url(#dots-${uid})`} stroke="#FFFFFF" strokeWidth="2.1" />
        <circle cx="100" cy="196" r="34" fill={`url(#dots-${uid})`} stroke="#FFFFFF" strokeWidth="2.1" />
      </g>
    ),
  },

  sadness: {
    bg: '#092F5A',
    bgDeep: '#041A36',
    accent: '#4F89CC',
    backLayer: (uid) => <rect x="0" y="0" width="200" height="280" fill={`url(#dots-${uid})`} />,
    midLayer: () => null,
    heroLayer: () => (
      <g>
        <path
          d="M 48 178 H 152 A 22 22 0 0 0 152 134 A 24 24 0 0 0 128 112 A 30 30 0 0 0 72 114 A 22 22 0 0 0 48 134 A 22 22 0 0 0 48 178 Z"
          fill="#092F5A"
          stroke="#FFFFFF"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <path d="M 76 138 A 7 7 0 0 0 90 138" {...S} strokeWidth="2" />
        <path d="M 106 138 A 7 7 0 0 0 120 138" {...S} strokeWidth="2" />
        <path d="M 80 162 A 20 18 0 0 1 118 162" {...S} strokeWidth="2" />
        <path
          d="M 122 142 C 122 142 128 150 128 153 A 4 4 0 0 1 120 153 C 120 150 122 142 122 142 Z"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.6"
        />
      </g>
    ),
  },

  trust: {
    bg: '#0C4999',
    bgDeep: '#062B61',
    accent: '#599CF0',
    backLayer: (uid) => (
      <>
        <rect x="0" y="0" width="200" height="280" fill={`url(#dots-${uid})`} />
      </>
    ),
    midLayer: () => (
      <g>
        {/* Circular labyrinth rings matching original Trust card */}
        <circle cx="100" cy="140" r="64" fill="#0C4999" stroke="#FFFFFF" strokeWidth="2" />
        <path d="M 100 84 A 56 56 0 1 1 44 140" {...S} strokeWidth="1.8" />
        <path d="M 146 140 A 46 46 0 1 1 100 94" {...S} strokeWidth="1.8" />
        <path d="M 100 104 A 36 36 0 1 0 136 140" {...S} strokeWidth="1.8" />
        <line x1="36" y1="140" x2="74" y2="140" {...S} strokeWidth="1.8" />
        <line x1="126" y1="140" x2="164" y2="140" {...S} strokeWidth="1.8" />
        <line x1="100" y1="76" x2="100" y2="114" {...S} strokeWidth="1.8" />
        <line x1="100" y1="166" x2="100" y2="204" {...S} strokeWidth="1.8" />
      </g>
    ),
    heroLayer: () => (
      <g>
        <circle cx="100" cy="140" r="24" fill="#0C4999" stroke="#FFFFFF" strokeWidth="2.2" />
        <path
          d="M 100 148 C 91 141 88 135 92 131 A 5.5 5.5 0 0 1 100 134 A 5.5 5.5 0 0 1 108 131 C 112 135 109 141 100 148 Z"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2"
        />
      </g>
    ),
  },

  // === PURPLE ===
  creativity: {
    bg: '#612F91',
    bgDeep: '#3A175E',
    accent: '#AE7BE3',
    backLayer: () => (
      <g>
        {Array.from({ length: 12 }).map((_, i) => {
          const rad = ((i * 30) * Math.PI) / 180;
          return (
            <line
              key={i}
              x1="100"
              y1="126"
              x2={100 + Math.cos(rad) * 185}
              y2={126 + Math.sin(rad) * 185}
              {...S}
              strokeWidth="1.4"
            />
          );
        })}
      </g>
    ),
    midLayer: () => (
      <circle cx="100" cy="126" r="54" fill="#612F91" stroke="#FFFFFF" strokeWidth="1.9" />
    ),
    heroLayer: () => (
      <g>
        <circle cx="100" cy="126" r="44" fill="#612F91" stroke="#FFFFFF" strokeWidth="2.2" />
        <path d="M 68 106 Q 100 130 132 106" {...S} strokeWidth="2" />
        <circle cx="100" cy="100" r="8" {...S} strokeWidth="2" />
        <line x1="100" y1="122" x2="100" y2="170" {...S} strokeWidth="2" />
        <line x1="88" y1="122" x2="112" y2="122" {...S} strokeWidth="2" />
        <rect x="84" y="170" width="32" height="18" rx="4" fill="#612F91" stroke="#FFFFFF" strokeWidth="2" />
        <line x1="86" y1="176" x2="114" y2="176" {...S} strokeWidth="1.5" />
        <line x1="86" y1="182" x2="114" y2="182" {...S} strokeWidth="1.5" />
        <path d="M 92 188 Q 100 196 108 188" fill="#612F91" stroke="#FFFFFF" strokeWidth="2" />
      </g>
    ),
  },

  faith: {
    bg: '#4A0C66',
    bgDeep: '#2A043D',
    accent: '#9E54BF',
    backLayer: (uid) => <rect x="0" y="0" width="200" height="280" fill={`url(#dots-${uid})`} />,
    midLayer: () => (
      <circle cx="100" cy="140" r="66" fill="none" stroke="#FFFFFF" strokeWidth="1" strokeOpacity="0.28" />
    ),
    heroLayer: () => (
      <g>
        {/* Connecting circle and 8 luminous orbs united so beads never drift off the ring */}
        <circle cx="100" cy="140" r="52" fill="#4A0C66" stroke="#FFFFFF" strokeWidth="2" />
        {Array.from({ length: 8 }).map((_, i) => {
          const rad = ((i * 45) * Math.PI) / 180;
          return (
            <circle
              key={i}
              cx={100 + Math.cos(rad) * 52}
              cy={140 + Math.sin(rad) * 52}
              r="10.5"
              fill="#4A0C66"
              stroke="#FFFFFF"
              strokeWidth="2.1"
            />
          );
        })}
      </g>
    ),
  },

  intuition: {
    bg: '#2E0A6C',
    bgDeep: '#18043D',
    accent: '#8257D6',
    backLayer: (uid) => (
      <rect x="0" y="0" width="200" height="280" fill={`url(#dots-${uid})`} opacity="0.5" />
    ),
    midLayer: (uid) => (
      <g>
        {/* Sacred intersecting Venn circles united with their mandorla aperture */}
        <circle cx="100" cy="112" r="54" fill="#2E0A6C" stroke="#FFFFFF" strokeWidth="1.9" />
        <circle cx="100" cy="168" r="54" fill="#2E0A6C" stroke="#FFFFFF" strokeWidth="1.9" />
        <circle cx="100" cy="112" r="40" fill="none" stroke="#FFFFFF" strokeWidth="1.7" />
        <circle cx="100" cy="168" r="40" fill="none" stroke="#FFFFFF" strokeWidth="1.7" />
        <path
          d="M 58 140 Q 100 104 142 140 Q 100 176 58 140 Z"
          fill={`url(#dots-${uid})`}
          stroke="#FFFFFF"
          strokeWidth="2"
        />
      </g>
    ),
    heroLayer: () => (
      <g>
        {/* Floating Third Eye iris + pupil centered cleanly inside the mandorla */}
        <circle cx="100" cy="140" r="16" fill="#2E0A6C" stroke="#FFFFFF" strokeWidth="2.2" />
        <circle cx="100" cy="140" r="5.5" fill="#FFFFFF" />
      </g>
    ),
  },

  magic: {
    bg: '#8C0E7A',
    bgDeep: '#540649',
    accent: '#E35CD0',
    backLayer: () => (
      <g>
        {Array.from({ length: 24 }).map((_, i) => {
          const rad = ((i * 15) * Math.PI) / 180;
          return (
            <line
              key={i}
              x1="100"
              y1="140"
              x2={100 + Math.cos(rad) * 210}
              y2={140 + Math.sin(rad) * 210}
              {...S}
              strokeWidth="1.35"
            />
          );
        })}
      </g>
    ),
    midLayer: () => (
      <g>
        <circle cx="100" cy="140" r="56" fill="#8C0E7A" stroke="#FFFFFF" strokeWidth="2.1" />
        <circle cx="100" cy="114" r="36" fill="none" stroke="#FFFFFF" strokeWidth="1.7" />
        <circle cx="100" cy="166" r="36" fill="none" stroke="#FFFFFF" strokeWidth="1.7" />
        <path
          d="M 52 140 Q 100 104 148 140 Q 100 176 52 140 Z"
          fill="#8C0E7A"
          stroke="#FFFFFF"
          strokeWidth="2"
        />
      </g>
    ),
    heroLayer: () => (
      <g>
        {/* Floating radiant iris sunburst + pupil */}
        {Array.from({ length: 18 }).map((_, i) => {
          const rad = ((i * 20) * Math.PI) / 180;
          return (
            <line
              key={i}
              x1={100 + Math.cos(rad) * 6}
              y1={140 + Math.sin(rad) * 6}
              x2={100 + Math.cos(rad) * 20}
              y2={140 + Math.sin(rad) * 20}
              {...S}
              strokeWidth="1.35"
            />
          );
        })}
        <circle cx="100" cy="140" r="5.5" fill="#FFFFFF" />
      </g>
    ),
  },

  mystery: {
    bg: '#3B0536',
    bgDeep: '#1F011C',
    accent: '#9C4B94',
    backLayer: () => (
      <>
        <line x1="0" y1="168" x2="200" y2="168" {...S} strokeOpacity="0.85" />
        <circle cx="152" cy="48" r="15" {...S} strokeWidth="1.9" />
      </>
    ),
    midLayer: (uid) => (
      <g>
        <polygon points="104,76 128,64 156,78 132,90" fill="#3B0536" stroke="#FFFFFF" strokeWidth="1.9" />
        <polygon points="104,76 132,90 132,196 104,182" fill={`url(#dots-${uid})`} stroke="#FFFFFF" strokeWidth="1.9" />
        <polygon points="156,78 132,90 132,196 156,184" fill="#2A0326" stroke="#FFFFFF" strokeWidth="1.9" />
      </g>
    ),
    heroLayer: (uid) => (
      <g>
        <polygon points="48,124 72,112 100,126 76,138" fill="#3B0536" stroke="#FFFFFF" strokeWidth="2.1" />
        <polygon points="48,124 76,138 76,244 48,230" fill={`url(#dots-${uid})`} stroke="#FFFFFF" strokeWidth="2.1" />
        <polygon points="100,126 76,138 76,244 100,232" fill="#2A0326" stroke="#FFFFFF" strokeWidth="2.1" />
      </g>
    ),
  },
};
