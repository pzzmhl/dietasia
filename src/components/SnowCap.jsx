import React, { useId } from 'react';

const SNOW_VARIANTS = {
  'wide-a': {
    viewBox: '0 0 400 28',
    mainPath:
      'M0 10 C12 2, 34 1, 56 5 C76 0, 108 0, 134 5 C160 1, 198 0, 224 4 C252 0, 290 1, 318 6 C348 1, 380 2, 400 10 L400 13 C392 17, 380 12, 370 18 C362 23, 353 16, 344 13 C332 10, 322 21, 312 18 C302 15, 294 11, 282 14 C269 17, 260 26, 249 21 C239 17, 234 12, 218 14 C202 16, 192 22, 180 16 C168 11, 152 13, 138 20 C126 26, 118 16, 104 14 C89 12, 78 23, 66 19 C54 15, 44 11, 30 16 C18 20, 8 15, 0 13 Z',
    highlightPath:
      'M8 8 C22 2, 44 2, 60 6 M84 4 C106 1, 128 2, 146 6 M182 4 C204 1, 226 1, 246 5 M276 4 C300 2, 326 3, 344 7 M362 5 C376 3, 386 4, 394 8',
    sparkles: [
      { cx: 58, cy: 6, r: 1.4 },
      { cx: 140, cy: 7, r: 1.1 },
      { cx: 248, cy: 6, r: 1.5 },
      { cx: 334, cy: 8, r: 1.2 }
    ],
    wrapperStyle: {
      position: 'absolute',
      top: '-7px',
      left: '8px',
      right: '8px',
      height: '26px',
      zIndex: 6,
      pointerEvents: 'none'
    }
  },
  'wide-b': {
    viewBox: '0 0 400 28',
    mainPath:
      'M0 11 C18 3, 46 2, 74 6 C100 1, 128 0, 158 4 C188 0, 222 2, 248 6 C276 1, 310 0, 342 5 C366 1, 386 3, 400 11 L400 14 C389 18, 376 14, 366 20 C356 25, 345 14, 332 13 C316 11, 304 23, 290 19 C277 16, 268 12, 252 15 C236 18, 226 24, 214 18 C202 12, 186 12, 174 17 C160 23, 149 25, 138 18 C126 11, 110 13, 94 20 C80 26, 68 16, 54 14 C39 12, 28 21, 16 17 C8 14, 4 15, 0 13 Z',
    highlightPath:
      'M10 8 C28 3, 52 3, 72 6 M108 4 C132 1, 154 2, 174 5 M204 4 C228 2, 252 3, 270 6 M304 4 C328 1, 354 2, 376 6',
    sparkles: [
      { cx: 42, cy: 7, r: 1.2 },
      { cx: 162, cy: 6, r: 1.5 },
      { cx: 280, cy: 7, r: 1.3 },
      { cx: 364, cy: 7, r: 1.1 }
    ],
    wrapperStyle: {
      position: 'absolute',
      top: '-7px',
      left: '8px',
      right: '8px',
      height: '26px',
      zIndex: 6,
      pointerEvents: 'none'
    }
  },
  'wide-c': {
    viewBox: '0 0 400 28',
    mainPath:
      'M0 10 C16 2, 42 1, 68 4 C96 0, 126 2, 150 6 C178 1, 208 0, 238 5 C266 0, 298 1, 326 4 C354 1, 382 2, 400 10 L400 13 C390 16, 378 13, 366 19 C356 24, 348 15, 336 13 C322 10, 310 19, 298 17 C286 15, 276 11, 262 16 C248 21, 240 25, 228 19 C216 12, 200 12, 186 17 C170 23, 160 15, 144 13 C128 11, 118 24, 104 20 C90 16, 80 11, 66 16 C52 21, 40 24, 28 17 C18 11, 8 15, 0 13 Z',
    highlightPath:
      'M12 7 C32 2, 54 2, 74 5 M112 4 C138 2, 158 3, 180 6 M202 3 C228 1, 250 2, 272 6 M302 4 C328 2, 356 2, 380 6',
    sparkles: [
      { cx: 68, cy: 6, r: 1.3 },
      { cx: 196, cy: 6, r: 1.2 },
      { cx: 298, cy: 6, r: 1.5 },
      { cx: 372, cy: 8, r: 1.1 }
    ],
    wrapperStyle: {
      position: 'absolute',
      top: '-7px',
      left: '8px',
      right: '8px',
      height: '26px',
      zIndex: 6,
      pointerEvents: 'none'
    }
  },
  bobinsky: {
    viewBox: '0 0 380 24',
    mainPath:
      'M0 9 C16 2, 40 1, 66 5 C94 0, 124 1, 152 4 C180 0, 212 1, 240 5 C268 1, 298 1, 326 4 C350 1, 368 3, 380 9 L380 12 C370 15, 358 11, 346 17 C336 22, 326 14, 314 12 C300 9, 288 18, 274 15 C262 12, 250 10, 236 14 C222 18, 212 22, 198 16 C184 10, 168 11, 154 16 C140 21, 128 13, 114 12 C98 10, 86 20, 72 16 C58 12, 46 10, 32 15 C18 19, 8 14, 0 12 Z',
    highlightPath:
      'M10 7 C28 2, 52 2, 72 5 M112 3 C140 1, 162 2, 186 5 M218 3 C244 2, 268 2, 290 5 M320 4 C340 2, 358 3, 370 6',
    sparkles: [
      { cx: 52, cy: 6, r: 1.2 },
      { cx: 178, cy: 5, r: 1.3 },
      { cx: 306, cy: 6, r: 1.1 }
    ],
    wrapperStyle: {
      position: 'absolute',
      top: '-6px',
      left: '8px',
      right: '8px',
      height: '22px',
      zIndex: 6,
      pointerEvents: 'none'
    }
  },
  'card-a': {
    viewBox: '0 0 200 18',
    mainPath:
      'M0 0 L200 0 L200 6 C190 9, 178 6, 168 11 C159 15, 149 9, 138 7 C124 5, 114 14, 102 12 C90 10, 82 5, 68 8 C54 11, 44 16, 33 11 C22 6, 12 10, 0 7 Z',
    highlightPath: 'M12 2.5 C46 2.2, 82 2.2, 116 2.5 M138 2.5 C158 2.2, 176 2.2, 190 2.5',
    sparkles: [
      { cx: 38, cy: 5, r: 1.0 },
      { cx: 112, cy: 6, r: 1.1 },
      { cx: 172, cy: 5, r: 0.9 }
    ],
    wrapperStyle: {
      position: 'absolute',
      top: '-1px',
      left: 0,
      right: 0,
      height: '17px',
      zIndex: 2,
      pointerEvents: 'none'
    }
  },
  'card-b': {
    viewBox: '0 0 200 18',
    mainPath:
      'M0 0 L200 0 L200 7 C188 11, 176 6, 164 9 C152 12, 144 16, 132 11 C120 6, 108 6, 94 11 C80 16, 70 10, 56 8 C42 6, 30 13, 18 10 C10 8, 5 9, 0 6 Z',
    highlightPath: 'M10 2.5 C36 2.2, 68 2.2, 98 2.5 M126 2.5 C152 2.2, 174 2.2, 192 2.5',
    sparkles: [
      { cx: 28, cy: 5, r: 0.9 },
      { cx: 92, cy: 5.5, r: 1.1 },
      { cx: 158, cy: 5, r: 1.0 }
    ],
    wrapperStyle: {
      position: 'absolute',
      top: '-1px',
      left: 0,
      right: 0,
      height: '17px',
      zIndex: 2,
      pointerEvents: 'none'
    }
  },
  'card-c': {
    viewBox: '0 0 200 18',
    mainPath:
      'M0 0 L200 0 L200 6 C188 8, 176 14, 164 11 C152 8, 140 5, 126 9 C112 13, 102 15, 90 10 C78 5, 64 7, 52 12 C40 16, 29 9, 16 8 C8 7, 4 9, 0 7 Z',
    highlightPath: 'M14 2.5 C48 2.2, 78 2.2, 108 2.5 M134 2.5 C158 2.2, 178 2.2, 190 2.5',
    sparkles: [
      { cx: 48, cy: 5.5, r: 1.1 },
      { cx: 120, cy: 5, r: 0.9 },
      { cx: 170, cy: 5.5, r: 1.0 }
    ],
    wrapperStyle: {
      position: 'absolute',
      top: '-1px',
      left: 0,
      right: 0,
      height: '17px',
      zIndex: 2,
      pointerEvents: 'none'
    }
  },
  compact: {
    viewBox: '0 0 96 16',
    mainPath:
      'M0 7 C10 1, 24 1, 36 4 C49 0, 66 1, 78 4 C86 2, 92 4, 96 7 L96 9 C90 12, 82 9, 75 13 C68 15, 60 9, 52 9 C44 9, 36 14, 28 11 C20 8, 11 12, 0 9 Z',
    highlightPath: 'M8 5 C20 2, 34 2, 46 4 M56 3 C68 2, 80 2, 88 5',
    sparkles: [
      { cx: 24, cy: 4.5, r: 1.0 },
      { cx: 68, cy: 5, r: 0.9 }
    ],
    wrapperStyle: {
      position: 'absolute',
      top: '-5px',
      left: '3px',
      right: '3px',
      height: '15px',
      zIndex: 6,
      pointerEvents: 'none'
    }
  },
  mini: {
    viewBox: '0 0 56 15',
    mainPath:
      'M0 6 C8 1, 18 1, 27 4 C36 0, 48 1, 56 6 L56 8 C50 11, 44 8, 37 12 C31 14, 24 8, 18 9 C12 10, 6 12, 0 8 Z',
    highlightPath: 'M6 4.5 C16 2, 26 2, 36 4 M42 3.5 C46 3, 50 3.5, 52 5',
    sparkles: [{ cx: 20, cy: 4, r: 0.9 }],
    wrapperStyle: {
      position: 'absolute',
      top: '-5px',
      left: '2px',
      right: '2px',
      height: '14px',
      zIndex: 6,
      pointerEvents: 'none'
    }
  },
  strip: {
    viewBox: '0 0 340 12',
    mainPath:
      'M0 0 L340 0 L340 4 C326 6, 312 3, 296 7 C282 10, 268 4, 250 4 C232 4, 218 9, 200 7 C184 5, 170 3, 152 6 C134 9, 120 10, 102 6 C84 2, 68 4, 52 8 C36 11, 20 5, 0 5 Z',
    highlightPath: 'M12 1.8 C74 1.5, 148 1.5, 224 1.8 M248 1.8 C280 1.5, 308 1.5, 330 1.8',
    sparkles: [
      { cx: 64, cy: 3.5, r: 0.9 },
      { cx: 196, cy: 3.5, r: 0.9 },
      { cx: 294, cy: 3.5, r: 0.8 }
    ],
    wrapperStyle: {
      position: 'absolute',
      top: '-1px',
      left: 0,
      right: 0,
      height: '11px',
      zIndex: 2,
      opacity: 0.85,
      pointerEvents: 'none'
    }
  },
  modal: {
    viewBox: '0 0 430 18',
    mainPath:
      'M0 0 L430 0 L430 6 C416 10, 400 5, 386 10 C372 15, 358 8, 342 7 C324 5, 310 14, 294 11 C278 8, 264 5, 246 9 C228 13, 214 16, 198 10 C182 5, 166 7, 150 12 C134 16, 118 8, 100 7 C82 5, 68 14, 52 10 C36 6, 18 11, 0 7 Z',
    highlightPath: 'M18 2.2 C110 2, 206 2, 294 2.2 M320 2.2 C358 2, 392 2, 416 2.2',
    sparkles: [
      { cx: 74, cy: 5, r: 1.0 },
      { cx: 204, cy: 5.5, r: 1.1 },
      { cx: 344, cy: 5, r: 1.0 }
    ],
    wrapperStyle: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: '16px',
      zIndex: 3,
      opacity: 0.9,
      pointerEvents: 'none'
    }
  }
};

const SnowCap = React.memo(function SnowCap({ active, variant = 'wide-a', style }) {
  const reactId = useId();
  if (!active) return null;

  const preset = SNOW_VARIANTS[variant] || SNOW_VARIANTS['wide-a'];
  const safeId = reactId.replace(/[^a-zA-Z0-9_-]/g, '');
  const gradId = `snowGrad-${safeId}`;
  const shadowGradId = `snowShade-${safeId}`;

  return (
    <div
      aria-hidden="true"
      style={{
        ...preset.wrapperStyle,
        ...style
      }}
    >
      <svg
        className="snow-cap-svg"
        viewBox={preset.viewBox}
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="56%" stopColor="#eff6ff" stopOpacity="0.98" />
            <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id={shadowGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(15, 38, 68, 0.52)" />
            <stop offset="100%" stopColor="rgba(147, 197, 253, 0.42)" />
          </linearGradient>
        </defs>

        {/* Ombra blu-ghiaccio inferiore per dare volume sulla card scura */}
        <path
          d={preset.mainPath}
          fill={`url(#${shadowGradId})`}
          transform="translate(0, 2.2)"
        />

        {/* Corpo principale della neve */}
        <path d={preset.mainPath} fill={`url(#${gradId})`} />

        {/* Riflesso superiore nitido */}
        <path
          d={preset.highlightPath}
          fill="none"
          stroke="rgba(255, 255, 255, 0.92)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Piccoli punti brina scintillanti */}
        {preset.sparkles.map((sp, i) => (
          <circle
            key={i}
            cx={sp.cx}
            cy={sp.cy}
            r={sp.r}
            fill="rgba(255, 255, 255, 0.96)"
          />
        ))}
      </svg>
    </div>
  );
});

export default SnowCap;
