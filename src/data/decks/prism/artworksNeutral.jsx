import React from 'react';

// Cards 31-45: Pink, White, Black
const S = {
  fill: 'none',
  stroke: '#FFFFFF',
  strokeWidth: 1.85,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

export const NEUTRAL_ARTWORKS = {
  // === PINK ===
  comfort: {
    bg: '#F48EC9',
    bgDeep: '#C95A9C',
    accent: '#FFC4E7',
    backLayer: () => (
      <circle cx="100" cy="144" r="74" fill="rgba(255,255,255,0.08)" />
    ),
    midLayer: () => null,
    heroLayer: (uid) => (
      <g>
        {/* All 3 stems and blooms united so side branches stay welded to the central stem */}
        <line x1="100" y1="74" x2="100" y2="280" {...S} strokeWidth="1.95" />
        <path d="M 100 226 Q 58 224 58 178" {...S} strokeWidth="1.95" />
        <path d="M 100 212 Q 144 210 144 146" {...S} strokeWidth="1.95" />
        {[
          [100, 62],
          [58, 162],
          [144, 130],
        ].map(([cx, cy], idx) => (
          <g key={idx} transform={`translate(${cx} ${cy})`}>
            <path d="M -22 0 Q 0 -30 22 0 Z" fill={`url(#dots-${uid})`} stroke="#FFFFFF" strokeWidth="1.9" />
            <path d="M -22 0 A 22 20 0 0 0 22 0 Z" fill="#F48EC9" stroke="#FFFFFF" strokeWidth="2" />
            <path d="M -12 0 Q 0 -16 12 0" fill="none" stroke="#FFFFFF" strokeWidth="1.4" />
          </g>
        ))}
      </g>
    ),
  },

  disruption: {
    bg: '#EE1B74',
    bgDeep: '#A6094B',
    accent: '#FF75AD',
    backLayer: (uid) => <rect x="0" y="0" width="200" height="280" fill={`url(#dots-${uid})`} />,
    midLayer: () => (
      <polygon points="-20,204 220,-10 220,46 -20,260" fill="#D11262" stroke="#FFFFFF" strokeWidth="2" />
    ),
    heroLayer: () => (
      <g>
        <rect x="-20" y="96" width="240" height="32" fill="#EE1B74" stroke="#FFFFFF" strokeWidth="2.1" />
        <rect x="-20" y="148" width="240" height="32" fill="#EE1B74" stroke="#FFFFFF" strokeWidth="2.1" />
      </g>
    ),
  },

  ideation: {
    bg: '#F4543B',
    bgDeep: '#B52D18',
    accent: '#FF9785',
    backLayer: (uid) => <rect x="0" y="0" width="200" height="280" fill={`url(#dots-${uid})`} />,
    midLayer: () => (
      <circle cx="100" cy="140" r="54" fill="#F4543B" stroke="#FFFFFF" strokeWidth="2.1" />
    ),
    heroLayer: () => (
      <g>
        <polygon points="100,96 144,140 100,184 56,140" fill="#F4543B" stroke="#FFFFFF" strokeWidth="2.2" />
        {[0, 45, 90, 135].map((a) => {
          const rad = (a * Math.PI) / 180;
          const r = a % 90 === 0 ? 14 : 10;
          return (
            <line
              key={a}
              x1={100 - Math.cos(rad) * r}
              y1={140 - Math.sin(rad) * r}
              x2={100 + Math.cos(rad) * r}
              y2={140 + Math.sin(rad) * r}
              {...S}
              strokeWidth="2"
            />
          );
        })}
      </g>
    ),
  },

  love: {
    bg: '#F47392',
    bgDeep: '#BD4260',
    accent: '#FFB5C6',
    backLayer: () => (
      <g>
        {Array.from({ length: 24 }).map((_, i) => {
          const rad = ((i * 15) * Math.PI) / 180;
          return (
            <line
              key={i}
              x1="100"
              y1="140"
              x2={100 + Math.cos(rad) * 215}
              y2={140 + Math.sin(rad) * 215}
              {...S}
              strokeWidth="1.4"
            />
          );
        })}
      </g>
    ),
    midLayer: () => (
      <circle cx="100" cy="140" r="24" fill="#F47392" />
    ),
    heroLayer: () => (
      <path
        d="M 100 155 C 84 143 80 132 86 125 A 9.5 9.5 0 0 1 100 129 A 9.5 9.5 0 0 1 114 125 C 120 132 116 143 100 155 Z"
        fill="#FFFFFF"
        stroke="#FFFFFF"
        strokeWidth="1.5"
      />
    ),
  },

  sweetness: {
    bg: '#F47AC0',
    bgDeep: '#BD468B',
    accent: '#FFB8E0',
    backLayer: (uid) => <rect x="0" y="0" width="200" height="280" fill={`url(#dots-${uid})`} />,
    midLayer: () => null,
    heroLayer: () => (
      <g>
        {/* Heart candy and stick united on heroLayer so lollipop never detaches */}
        <rect x="96" y="132" width="8" height="106" rx="4" fill="#F47AC0" stroke="#FFFFFF" strokeWidth="1.9" />
        <path
          d="M 100 138 C 60 112 52 84 64 68 A 23 23 0 0 1 100 76 A 23 23 0 0 1 136 68 C 148 84 140 112 100 138 Z"
          fill="#F47AC0"
          stroke="#FFFFFF"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
      </g>
    ),
  },

  // === WHITE ===
  consciousness: {
    bg: '#C8C2DA',
    bgDeep: '#9A93B0',
    accent: '#ECE9F5',
    darkText: true,
    backLayer: (uid) => (
      <>
        <rect x="0" y="0" width="200" height="280" fill={`url(#dots-${uid})`} />
        <line x1="100" y1="0" x2="100" y2="280" {...S} />
      </>
    ),
    midLayer: () => null,
    heroLayer: () => (
      <g>
        {/* Three concentric chakra nodes united cleanly along the axis */}
        <circle cx="100" cy="48" r="18" fill="#C8C2DA" stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="100" cy="48" r="10" {...S} strokeWidth="1.7" />
        <circle cx="100" cy="48" r="4" fill="#FFFFFF" />

        <circle cx="100" cy="122" r="30" fill="#C8C2DA" stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="100" cy="122" r="20" {...S} strokeWidth="1.7" />
        <circle cx="100" cy="122" r="10" {...S} strokeWidth="1.7" />

        <circle cx="100" cy="206" r="42" fill="#C8C2DA" stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="100" cy="206" r="30" {...S} strokeWidth="1.7" />
        <circle cx="100" cy="206" r="18" {...S} strokeWidth="1.7" />
        <circle cx="100" cy="206" r="7" {...S} strokeWidth="1.7" />
      </g>
    ),
  },

  ghost: {
    bg: '#BCAAA4',
    bgDeep: '#8E7B74',
    accent: '#E3D5D0',
    darkText: true,
    backLayer: (uid) => <rect x="0" y="0" width="200" height="280" fill={`url(#dots-${uid})`} />,
    midLayer: () => null,
    heroLayer: () => (
      <g>
        <path
          d="M 60 198 V 114 A 40 40 0 0 1 140 114 V 198 Q 130 212 120 198 Q 110 186 100 198 Q 90 212 80 198 Q 70 186 60 198 Z"
          fill="#BCAAA4"
          stroke="#FFFFFF"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <circle cx="94" cy="112" r="4" fill="#FFFFFF" />
        <circle cx="108" cy="112" r="4" fill="#FFFFFF" />
      </g>
    ),
  },

  isolation: {
    bg: '#C8CEBE',
    bgDeep: '#99A18D',
    accent: '#E9EDE2',
    darkText: true,
    backLayer: (uid) => <rect x="0" y="0" width="200" height="280" fill={`url(#dots-${uid})`} opacity="0.55" />,
    midLayer: () => <circle cx="100" cy="140" r="14" fill="none" stroke="#FFFFFF" strokeWidth="1" strokeOpacity="0.35" />,
    heroLayer: () => <circle cx="100" cy="140" r="4.8" fill="#FFFFFF" />,
  },

  peace: {
    bg: '#D1BCAA',
    bgDeep: '#A38C79',
    accent: '#F0E3D7',
    darkText: true,
    backLayer: (uid) => <rect x="0" y="0" width="200" height="280" fill={`url(#dots-${uid})`} />,
    midLayer: () => null,
    heroLayer: () => (
      <g>
        {/* Dove and olive branch united so the branch never detaches from the beak */}
        <g stroke="#FFFFFF" strokeWidth="1.6" fill="none" strokeLinecap="round">
          <path d="M 140 132 Q 154 142 164 152" />
          <ellipse cx="148" cy="134" rx="4" ry="2" transform="rotate(-30 148 134)" fill="#FFFFFF" />
          <ellipse cx="154" cy="146" rx="4" ry="2" transform="rotate(20 154 146)" fill="#FFFFFF" />
          <ellipse cx="160" cy="140" rx="4" ry="2" transform="rotate(-25 160 140)" fill="#FFFFFF" />
          <ellipse cx="164" cy="152" rx="4" ry="2" transform="rotate(15 164 152)" fill="#FFFFFF" />
        </g>
        <path
          d="M 46 154 C 52 178 76 190 104 184 C 126 179 138 158 134 134 L 146 128 L 134 122 C 130 110 118 106 108 112 C 102 116 98 122 92 120 C 78 106 60 96 46 92 C 52 110 56 122 66 130 C 56 130 48 128 40 124 C 46 138 54 148 64 152 C 56 154 50 154 46 154 Z"
          fill="#D1BCAA"
          stroke="#FFFFFF"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <path d="M 118 124 A 4 4 0 0 0 125 124" {...S} strokeWidth="1.8" />
      </g>
    ),
  },

  surrender: {
    bg: '#BFD7E6',
    bgDeep: '#8AAABF',
    accent: '#E5F2FA',
    darkText: true,
    backLayer: (uid) => <rect x="0" y="0" width="200" height="280" fill={`url(#dots-${uid})`} />,
    midLayer: () => (
      <g>
        <circle cx="100" cy="196" r="46" fill="#BFD7E6" stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="100" cy="140" r="34" fill="#BFD7E6" stroke="#FFFFFF" strokeWidth="2" />
      </g>
    ),
    heroLayer: () => (
      <g>
        <circle cx="100" cy="100" r="24" fill="#BFD7E6" stroke="#FFFFFF" strokeWidth="2.1" />
        <circle cx="100" cy="70" r="16" fill="#BFD7E6" stroke="#FFFFFF" strokeWidth="2.1" />
        <circle cx="100" cy="49" r="9.5" fill="#BFD7E6" stroke="#FFFFFF" strokeWidth="2.1" />
      </g>
    ),
  },

  // === BLACK ===
  confidence: {
    bg: '#121215',
    bgDeep: '#050507',
    accent: '#52525B',
    backLayer: () => null,
    midLayer: () => null,
    heroLayer: (uid) => (
      <g>
        {/* Sunglasses and smile united as one cohesive face */}
        <circle cx="72" cy="120" r="24" fill={`url(#dots-${uid})`} stroke="#FFFFFF" strokeWidth="2.3" />
        <circle cx="128" cy="120" r="24" fill={`url(#dots-${uid})`} stroke="#FFFFFF" strokeWidth="2.3" />
        <path d="M 96 118 Q 100 112 104 118" {...S} strokeWidth="2.3" />
        <line x1="40" y1="118" x2="48" y2="118" {...S} strokeWidth="2.2" />
        <line x1="152" y1="118" x2="160" y2="118" {...S} strokeWidth="2.2" />
        <path d="M 52 152 A 48 48 0 0 0 148 152" {...S} strokeWidth="2.3" />
      </g>
    ),
  },

  death: {
    bg: '#111510',
    bgDeep: '#050705',
    accent: '#4F5E4D',
    backLayer: (uid) => (
      <>
        <rect x="0" y="0" width="200" height="280" fill={`url(#dots-${uid})`} />
        <circle cx="152" cy="48" r="16" fill="#111510" stroke="#FFFFFF" strokeWidth="1.9" />
      </>
    ),
    midLayer: () => (
      <path
        d="M -10 42 H 96 A 10 10 0 0 1 96 62 H 58 A 10 10 0 0 0 58 82 H 116 A 10 10 0 0 1 116 102 H -10 Z"
        fill="#111510"
        stroke="#FFFFFF"
        strokeWidth="1.9"
      />
    ),
    heroLayer: () => (
      <g>
        {/* Ground plane + gravestone united in foreground */}
        <rect x="-10" y="216" width="220" height="75" fill="#111510" stroke="#FFFFFF" strokeWidth="1.8" />
        <path
          d="M 64 236 V 168 A 36 36 0 0 1 136 168 V 236 Z"
          fill="#111510"
          stroke="#FFFFFF"
          strokeWidth="2.3"
        />
        <rect x="52" y="236" width="96" height="14" fill="#111510" stroke="#FFFFFF" strokeWidth="2.1" />
        <line x1="100" y1="160" x2="100" y2="196" {...S} strokeWidth="2" />
        <line x1="88" y1="172" x2="112" y2="172" {...S} strokeWidth="2" />
      </g>
    ),
  },

  fear: {
    bg: '#0E0F12',
    bgDeep: '#040406',
    accent: '#474B57',
    backLayer: (uid) => (
      /* Recessed dark doorway threshold sitting DEEP behind the brick wall! */
      <g>
        <rect x="0" y="0" width="200" height="280" fill="#030305" />
        <path
          d="M 44 280 V 104 A 56 56 0 0 1 156 104 V 280 Z"
          fill={`url(#dots-${uid})`}
          stroke="#FFFFFF"
          strokeWidth="1.8"
        />
        <path
          d="M 56 280 V 106 A 44 44 0 0 1 144 106 V 280 Z"
          fill="#020204"
          stroke="#FFFFFF"
          strokeWidth="2"
        />
      </g>
    ),
    midLayer: () => null,
    heroLayer: () => (
      /* Foreground brick wall with an arched cutout so tilting lets you peer INTO the doorway */
      <g>
        <path
          d="M -10 -10 H 210 V 290 H 152 V 104 A 52 52 0 0 0 48 104 V 290 H -10 Z"
          fill="#0E0F12"
          fillRule="evenodd"
        />
        <g stroke="#FFFFFF" strokeWidth="1.35" strokeOpacity="0.85">
          {[34, 54, 74, 94, 114, 134, 154, 174, 194, 214, 234, 252].map((y) => (
            <React.Fragment key={y}>
              {y <= 54 ? (
                <line x1="0" y1={y} x2="200" y2={y} />
              ) : (
                <>
                  <line x1="0" y1={y} x2={y < 104 ? 100 - Math.sqrt(Math.max(0, 52 * 52 - (104 - y) * (104 - y))) : 48} y2={y} />
                  <line x1={y < 104 ? 100 + Math.sqrt(Math.max(0, 52 * 52 - (104 - y) * (104 - y))) : 152} y1={y} x2="200" y2={y} />
                </>
              )}
            </React.Fragment>
          ))}
          {/* Vertical mortar ticks on wall exterior */}
          {[
            [36, 14, 34], [84, 14, 34], [132, 14, 34], [170, 14, 34],
            [56, 34, 54], [104, 34, 54], [152, 34, 54],
            [34, 54, 74], [166, 54, 74],
            [28, 74, 94], [172, 74, 94],
            [34, 94, 114], [166, 94, 114],
            [26, 114, 134], [174, 114, 134],
            [34, 134, 154], [166, 134, 154],
            [26, 154, 174], [174, 154, 174],
            [34, 174, 194], [166, 174, 194],
            [26, 194, 214], [174, 194, 214],
            [34, 214, 234], [166, 214, 234],
            [26, 234, 254], [174, 234, 254],
          ].map(([x, y1, y2], i) => (
            <line key={i} x1={x} y1={y1} x2={x} y2={y2} />
          ))}
        </g>
        <path
          d="M 48 280 V 104 A 52 52 0 0 1 152 104 V 280"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.2"
        />
      </g>
    ),
  },

  protection: {
    bg: '#101014',
    bgDeep: '#050508',
    accent: '#4E4E5C',
    backLayer: (uid) => (
      <>
        <rect x="0" y="0" width="200" height="72" fill={`url(#dots-${uid})`} />
        <rect x="0" y="208" width="200" height="72" fill={`url(#dots-${uid})`} />
        <line x1="0" y1="72" x2="200" y2="72" {...S} />
        <line x1="0" y1="208" x2="200" y2="208" {...S} />
      </>
    ),
    midLayer: () => (
      <g>
        <circle cx="100" cy="68" r="42" fill="#101014" stroke="#FFFFFF" strokeWidth="2.1" />
        <circle cx="100" cy="68" r="24" fill="none" stroke="#FFFFFF" strokeWidth="1.9" />
        <circle cx="100" cy="212" r="42" fill="#101014" stroke="#FFFFFF" strokeWidth="2.1" />
        <circle cx="100" cy="212" r="24" fill="none" stroke="#FFFFFF" strokeWidth="1.9" />
      </g>
    ),
    heroLayer: () => (
      <g>
        <rect x="78" y="88" width="44" height="104" rx="22" fill="#101014" stroke="#FFFFFF" strokeWidth="2.4" />
        <rect x="91" y="102" width="18" height="76" rx="9" fill="#050508" stroke="#FFFFFF" strokeWidth="1.9" />
      </g>
    ),
  },

  space: {
    bg: '#09090C',
    bgDeep: '#020203',
    accent: '#3F3F46',
    backLayer: () => (
      <g fill="#FFFFFF" opacity="0.24">
        <circle cx="48" cy="64" r="1.1" />
        <circle cx="144" cy="96" r="1.2" />
        <circle cx="72" cy="184" r="1" />
        <circle cx="132" cy="218" r="1.1" />
      </g>
    ),
    midLayer: () => null,
    heroLayer: () => (
      <g fill="#FFFFFF" opacity="0.38">
        <circle cx="122" cy="54" r="1" />
        <circle cx="56" cy="136" r="0.9" />
        <circle cx="148" cy="168" r="1.1" />
      </g>
    ),
  },
};
