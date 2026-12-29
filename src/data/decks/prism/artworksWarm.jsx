import React from 'react';

// Cards 1-15: Red, Orange, Yellow
// Artwork window coordinate space: x in [14..186] (cx=100), y in [14..266] (cy=140)
// Edge-bleeding elements extend slightly past [14..186, 14..266] so 3D parallax inside
// the shadowbox window never exposes empty seams along the frame edges.
const S = {
  fill: 'none',
  stroke: '#FFFFFF',
  strokeWidth: 1.85,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

export const WARM_ARTWORKS = {
  // === RED ===
  anger: {
    bg: '#F4140A',
    bgDeep: '#B80804',
    accent: '#FF6B5B',
    backLayer: () => (
      <line x1="0" y1="98" x2="200" y2="30" {...S} strokeOpacity="0.92" />
    ),
    midLayer: () => (
      <g {...S} strokeWidth="2">
        <path d="M 100 0 L 92 16 L 108 32 L 91 50 L 109 68 L 93 86 L 100 102" />
        <path d="M 100 178 L 92 194 L 108 212 L 92 230 L 108 248 L 96 280" />
      </g>
    ),
    heroLayer: (uid) => (
      <g>
        <path
          d="M 32 140 Q 100 84 168 140 Q 100 196 32 140 Z"
          fill="#F4140A"
          stroke="#FFFFFF"
          strokeWidth="2.2"
        />
        <path
          d="M 41 140 Q 100 93 159 140 Q 100 187 41 140 Z"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.25"
          strokeOpacity="0.88"
        />
        <circle cx="100" cy="140" r="24" fill={`url(#dots-${uid})`} stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="100" cy="140" r="7.5" fill="#FFFFFF" />
      </g>
    ),
  },

  pain: {
    bg: '#96120A',
    bgDeep: '#610804',
    accent: '#E04438',
    backLayer: (uid) => (
      <rect x="0" y="0" width="200" height="280" fill={`url(#dots-${uid})`} />
    ),
    midLayer: () => null,
    heroLayer: () => (
      <path
        d="M -10 158 Q 22 144 40 152 V 188 A 15 15 0 0 0 70 188 V 158 A 14 14 0 0 1 98 158 V 200 A 15 15 0 0 0 128 200 V 122 A 14 14 0 0 1 156 122 V 168 Q 174 184 210 166 V 290 H -10 Z"
        fill="#96120A"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    ),
  },

  passion: {
    bg: '#EC140A',
    bgDeep: '#A80904',
    accent: '#FF6A4D',
    backLayer: () => (
      <>
        <path d="M 0 112 Q 100 144 200 112" {...S} strokeOpacity="0.82" />
        <path d="M 0 168 Q 100 136 200 168" {...S} strokeOpacity="0.82" />
      </>
    ),
    midLayer: (uid) => (
      <g>
        <path
          d="M 100 134 C 52 110 56 46 100 22 C 144 46 148 110 100 134 Z"
          fill={`url(#dots-${uid})`}
          stroke="#FFFFFF"
          strokeWidth="2"
        />
        <path
          d="M 100 146 C 52 170 56 234 100 258 C 144 234 148 170 100 146 Z"
          fill={`url(#dots-${uid})`}
          stroke="#FFFFFF"
          strokeWidth="2"
        />
      </g>
    ),
    heroLayer: () => (
      <g>
        <path
          d="M 100 118 C 74 98 78 54 100 34 C 122 54 126 98 100 118 Z"
          fill="#EC140A"
          stroke="#FFFFFF"
          strokeWidth="2"
        />
        <path
          d="M 100 96 C 88 82 90 60 100 48 C 110 60 112 82 100 96 Z"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.6"
        />
        <path
          d="M 100 162 C 74 182 78 226 100 246 C 122 226 126 182 100 162 Z"
          fill="#EC140A"
          stroke="#FFFFFF"
          strokeWidth="2"
        />
        <path
          d="M 100 184 C 88 198 90 220 100 232 C 110 220 112 198 100 184 Z"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.6"
        />
      </g>
    ),
  },

  stop: {
    bg: '#F24212',
    bgDeep: '#B52A04',
    accent: '#FF8657',
    backLayer: (uid) => <rect x="0" y="0" width="200" height="280" fill={`url(#dots-${uid})`} />,
    midLayer: () => (
      <g>
        <polygon
          points="70,74 130,74 170,114 170,166 130,206 70,206 30,166 30,114"
          fill="#F24212"
          stroke="#FFFFFF"
          strokeWidth="2.2"
        />
        <polygon
          points="73,80 127,80 164,117 164,163 127,200 73,200 36,163 36,117"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.4"
        />
      </g>
    ),
    heroLayer: () => (
      <g>
        <line x1="76" y1="116" x2="124" y2="164" {...S} strokeWidth="2.8" />
        <line x1="124" y1="116" x2="76" y2="164" {...S} strokeWidth="2.8" />
      </g>
    ),
  },

  strength: {
    bg: '#D6280E',
    bgDeep: '#941704',
    accent: '#FF6F54',
    backLayer: (uid) => <rect x="0" y="0" width="200" height="280" fill={`url(#dots-${uid})`} />,
    midLayer: () => null,
    heroLayer: () => (
      <g>
        {/* Complete Greek column united as a single rigid 3D architectural object */}
        <rect x="52" y="52" width="96" height="12" fill="#D6280E" stroke="#FFFFFF" strokeWidth="2" />
        <rect x="60" y="64" width="80" height="10" fill="#D6280E" stroke="#FFFFFF" strokeWidth="2" />
        <rect x="68" y="74" width="64" height="132" fill="#D6280E" stroke="#FFFFFF" strokeWidth="2.1" />
        <line x1="82" y1="84" x2="82" y2="196" {...S} strokeWidth="1.6" />
        <line x1="100" y1="84" x2="100" y2="196" {...S} strokeWidth="1.6" />
        <line x1="118" y1="84" x2="118" y2="196" {...S} strokeWidth="1.6" />
        <rect x="60" y="206" width="80" height="10" fill="#D6280E" stroke="#FFFFFF" strokeWidth="2" />
        <rect x="52" y="216" width="96" height="12" fill="#D6280E" stroke="#FFFFFF" strokeWidth="2" />
      </g>
    ),
  },

  // === ORANGE ===
  energy: {
    bg: '#F85D0E',
    bgDeep: '#BD3D02',
    accent: '#FFA15C',
    backLayer: () => (
      <circle cx="100" cy="140" r="70" fill="rgba(255,255,255,0.06)" />
    ),
    midLayer: () => (
      <g>
        <circle cx="100" cy="140" r="64" fill="none" stroke="#FFFFFF" strokeWidth="1.9" />
        {[0, 30, 60, 90, 120, 150].map((deg) => (
          <ellipse
            key={deg}
            cx="100"
            cy="140"
            rx="64"
            ry="24"
            transform={`rotate(${deg} 100 140)`}
            {...S}
            strokeWidth="1.35"
          />
        ))}
      </g>
    ),
    heroLayer: () => (
      <g>
        <circle cx="100" cy="140" r="24" fill="#F85D0E" fillOpacity="0.55" stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="100" cy="140" r="9" fill="#F85D0E" stroke="#FFFFFF" strokeWidth="2.1" />
      </g>
    ),
  },

  frustration: {
    bg: '#D52B08',
    bgDeep: '#941802',
    accent: '#FF7648',
    backLayer: (uid) => (
      <>
        <rect x="0" y="130" width="200" height="155" fill={`url(#dots-${uid})`} />
        <line x1="0" y1="130" x2="200" y2="130" {...S} />
        {/* Round hole anchored directly on the ground plane */}
        <ellipse cx="100" cy="224" rx="34" ry="13" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="1.8" />
        <ellipse cx="100" cy="227" rx="22" ry="7.5" fill="#941802" />
      </>
    ),
    midLayer: () => null,
    heroLayer: () => (
      <g>
        {/* Isometric 3D square prism hovering above the round hole */}
        <polygon points="100,48 134,66 100,84 66,66" fill="#D52B08" stroke="#FFFFFF" strokeWidth="2" />
        <polygon points="66,66 100,84 100,192 66,174" fill="#B82104" stroke="#FFFFFF" strokeWidth="2" />
        <polygon points="134,66 100,84 100,192 134,174" fill="#D52B08" stroke="#FFFFFF" strokeWidth="2" />
      </g>
    ),
  },

  happiness: {
    bg: '#FA460A',
    bgDeep: '#C42D02',
    accent: '#FF9359',
    backLayer: () => (
      <circle cx="100" cy="140" r="70" fill="rgba(255,255,255,0.07)" />
    ),
    midLayer: () => null,
    heroLayer: () => (
      <g>
        {/* Eyes and smile united as one cohesive face */}
        <path d="M 62 120 A 14 14 0 0 0 90 120" {...S} strokeWidth="2.2" />
        <path d="M 110 120 A 14 14 0 0 0 138 120" {...S} strokeWidth="2.2" />
        <path d="M 52 142 A 48 48 0 0 0 148 142" {...S} strokeWidth="2.4" />
        <path d="M 46 138 Q 52 143 56 140" {...S} strokeWidth="2" />
        <path d="M 154 138 Q 148 143 144 140" {...S} strokeWidth="2" />
      </g>
    ),
  },

  rejection: {
    bg: '#F78412',
    bgDeep: '#BF5D02',
    accent: '#FFBD66',
    backLayer: (uid) => <rect x="0" y="0" width="200" height="280" fill={`url(#dots-${uid})`} />,
    midLayer: () => (
      <g transform="translate(0, 11)">
        <path
          d="M 56 84 L 74 66 L 100 92 L 126 66 L 144 84 L 118 110 L 144 136 L 126 154 L 100 128 L 74 154 L 56 136 L 82 110 Z"
          fill="#D46604"
          stroke="#FFFFFF"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </g>
    ),
    heroLayer: () => (
      <path
        d="M 56 84 L 74 66 L 100 92 L 126 66 L 144 84 L 118 110 L 144 136 L 126 154 L 100 128 L 74 154 L 56 136 L 82 110 Z"
        fill="#F78412"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    ),
  },

  success: {
    bg: '#F9A112',
    bgDeep: '#C47702',
    accent: '#FFD36B',
    backLayer: (uid) => (
      <>
        <rect x="0" y="0" width="200" height="240" fill={`url(#dots-${uid})`} />
        {/* Distant sun in the sky */}
        <circle cx="154" cy="48" r="14" fill="#F9A112" stroke="#FFFFFF" strokeWidth="1.8" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
          const rad = (a * Math.PI) / 180;
          return (
            <line
              key={a}
              x1={154 + Math.cos(rad) * 18}
              y1={48 + Math.sin(rad) * 18}
              x2={154 + Math.cos(rad) * 24}
              y2={48 + Math.sin(rad) * 24}
              {...S}
              strokeWidth="1.5"
            />
          );
        })}
      </>
    ),
    midLayer: () => (
      <g>
        {/* Rainbow arches anchored deep behind the foreground hill */}
        {[60, 49, 38, 27, 16].map((r, i) => (
          <path
            key={r}
            d={`M ${100 - r} 236 V 146 A ${r} ${r} 0 0 1 ${100 + r} 146 V 236`}
            fill={i === 0 ? '#F9A112' : 'none'}
            stroke="#FFFFFF"
            strokeWidth="2"
          />
        ))}
      </g>
    ),
    heroLayer: () => (
      <path
        d="M -10 218 Q 100 190 210 218 V 290 H -10 Z"
        fill="#F9A112"
        stroke="#FFFFFF"
        strokeWidth="2.2"
      />
    ),
  },

  // === YELLOW ===
  anxiety: {
    bg: '#E8E614',
    bgDeep: '#B5B206',
    accent: '#FFF97A',
    darkText: true,
    backLayer: () => (
      <g stroke="#FFFFFF" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity="0.72">
        <path d="M 28 42 Q 44 30 54 48 Q 62 64 78 52" />
        <path d="M 134 40 Q 152 34 156 52 Q 160 68 176 62" />
        <path d="M 26 218 Q 44 204 52 222 Q 60 238 78 232" />
        <path d="M 122 228 Q 140 218 148 236 Q 156 250 174 242" />
      </g>
    ),
    midLayer: () => null,
    heroLayer: () => (
      <g stroke="#FFFFFF" strokeWidth="2.1" fill="#E8E614" strokeLinecap="round" strokeLinejoin="round">
        {[
          'M 34 78 C 46 66 56 84 68 74 C 76 68 82 78 74 86 C 62 96 52 80 40 90 C 32 94 28 84 34 78 Z',
          'M 94 64 C 106 50 120 66 132 56 C 140 50 146 62 138 70 C 126 80 112 66 100 76 C 92 80 88 70 94 64 Z',
          'M 54 134 C 68 122 80 144 96 132 C 104 126 112 138 102 146 C 88 158 74 138 60 148 C 52 152 46 140 54 134 Z',
          'M 118 118 C 132 106 144 126 158 116 C 166 110 172 122 164 130 C 150 142 136 122 124 132 C 116 136 110 124 118 118 Z',
          'M 42 184 C 58 172 70 194 86 182 C 94 176 100 188 92 196 C 78 208 64 188 48 198 C 40 202 36 190 42 184 Z',
          'M 106 176 C 120 164 134 186 150 174 C 158 168 164 180 156 188 C 140 200 126 180 112 190 C 104 194 100 182 106 176 Z',
        ].map((d, idx) => (
          <path key={idx} d={d} />
        ))}
      </g>
    ),
  },

  caution: {
    bg: '#F4C314',
    bgDeep: '#BD9204',
    accent: '#FFE577',
    darkText: true,
    backLayer: (uid) => <rect x="0" y="0" width="200" height="280" fill={`url(#dots-${uid})`} />,
    midLayer: () => (
      <path
        d="M 60 118 V 82 A 10 10 0 0 1 80 82 V 104 A 10 10 0 0 0 100 104 V 54 A 12 12 0 0 1 124 54 V 114 A 10 10 0 0 0 144 114 V 84 A 10 10 0 0 1 164 84 V 178 A 12 12 0 0 1 140 178 V 210 A 12 12 0 0 1 116 210 V 188 A 10 10 0 0 0 96 188 V 224 A 12 12 0 0 1 72 224 V 172 A 10 10 0 0 1 60 172 Z"
        fill="#F4C314"
        stroke="#FFFFFF"
        strokeWidth="1.9"
      />
    ),
    heroLayer: () => (
      <g>
        <polygon
          points="100,90 156,192 44,192"
          fill="#E5B108"
          stroke="#FFFFFF"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <line x1="100" y1="126" x2="100" y2="162" {...S} strokeWidth="3" />
        <circle cx="100" cy="175" r="3" fill="#FFFFFF" />
      </g>
    ),
  },

  determination: {
    bg: '#F5DF14',
    bgDeep: '#BDAA04',
    accent: '#FFF67A',
    darkText: true,
    backLayer: (uid) => (
      <>
        <rect x="0" y="0" width="200" height="280" fill={`url(#dots-${uid})`} />
        {[200, 225, 250, 270, 290, 315, 340].map((a) => {
          const rad = (a * Math.PI) / 180;
          return (
            <line
              key={a}
              x1="100"
              y1="96"
              x2={100 + Math.cos(rad) * 165}
              y2={96 + Math.sin(rad) * 165}
              {...S}
              strokeWidth="1.4"
            />
          );
        })}
      </>
    ),
    midLayer: () => (
      <g>
        <circle cx="100" cy="96" r="32" fill="#F5DF14" stroke="#FFFFFF" strokeWidth="1.8" />
        <circle cx="100" cy="96" r="22" fill="none" stroke="#FFFFFF" strokeWidth="1.6" />
      </g>
    ),
    heroLayer: () => (
      <g>
        <polygon points="-10,290 56,162 122,290" fill="#E3CC08" stroke="#FFFFFF" strokeWidth="2" />
        <polygon points="18,290 100,118 192,290" fill="#F5DF14" stroke="#FFFFFF" strokeWidth="2.2" />
      </g>
    ),
  },

  hunger: {
    bg: '#F2CE22',
    bgDeep: '#BA9B08',
    accent: '#FFEB7A',
    darkText: true,
    backLayer: (uid) => <rect x="0" y="0" width="200" height="280" fill={`url(#dots-${uid})`} />,
    midLayer: () => null,
    heroLayer: () => (
      <circle cx="100" cy="140" r="64" fill="#F2CE22" stroke="#FFFFFF" strokeWidth="2.3" />
    ),
  },

  illumination: {
    bg: '#F2B80A',
    bgDeep: '#B58402',
    accent: '#FFE066',
    darkText: true,
    backLayer: () => (
      <g>
        {Array.from({ length: 16 }).map((_, i) => {
          const rad = ((i * 22.5) * Math.PI) / 180;
          return (
            <line
              key={i}
              x1="100"
              y1="194"
              x2={100 + Math.cos(rad) * 220}
              y2={194 + Math.sin(rad) * 220}
              {...S}
              strokeWidth="1.4"
            />
          );
        })}
      </g>
    ),
    midLayer: () => (
      <g>
        {[64, 52, 40].map((r, idx) => (
          <path
            key={r}
            d={`M ${100 - r} 194 V 118 A ${r} ${r} 0 0 1 ${100 + r} 118 V 194 Z`}
            fill={idx === 0 ? '#F2B80A' : 'none'}
            stroke="#FFFFFF"
            strokeWidth="2"
          />
        ))}
      </g>
    ),
    heroLayer: () => (
      <g>
        <circle cx="100" cy="194" r="24" fill="#F2B80A" stroke="#FFFFFF" strokeWidth="2.4" />
        <circle cx="100" cy="194" r="14" fill="rgba(255,255,255,0.24)" />
      </g>
    ),
  },
};
