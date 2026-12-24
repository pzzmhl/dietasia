import React, { useEffect, useState } from 'react';

// Array deterministico di 38 fiocchi su 3 livelli di profondità (zero Math.random in render)
const SNOWFLAKES = [
  // Far layer (16 fiocchi lontani, morbidi e lenti)
  { id: 'f01', left: 3, size: 2.5, opacity: 0.45, duration: 19.5, delayFrac: 0.12, drift: 'c', staticY: '14vh', bg: 'rgba(224, 242, 254, 0.62)' },
  { id: 'f02', left: 9, size: 3.0, opacity: 0.50, duration: 16.8, delayFrac: 0.64, drift: 'a', staticY: '38vh', bg: 'rgba(224, 242, 254, 0.58)' },
  { id: 'f03', left: 16, size: 2.6, opacity: 0.42, duration: 18.2, delayFrac: 0.33, drift: 'b', staticY: '66vh', bg: 'rgba(224, 242, 254, 0.52)' },
  { id: 'f04', left: 22, size: 3.2, opacity: 0.52, duration: 15.4, delayFrac: 0.81, drift: 'c', staticY: '22vh', bg: 'rgba(224, 242, 254, 0.58)' },
  { id: 'f05', left: 29, size: 2.8, opacity: 0.46, duration: 19.0, delayFrac: 0.47, drift: 'a', staticY: '79vh', bg: 'rgba(224, 242, 254, 0.54)' },
  { id: 'f06', left: 35, size: 3.4, opacity: 0.54, duration: 14.6, delayFrac: 0.08, drift: 'b', staticY: '11vh', bg: 'rgba(224, 242, 254, 0.60)' },
  { id: 'f07', left: 42, size: 2.6, opacity: 0.44, duration: 17.6, delayFrac: 0.55, drift: 'c', staticY: '51vh', bg: 'rgba(224, 242, 254, 0.55)' },
  { id: 'f08', left: 49, size: 3.1, opacity: 0.48, duration: 16.0, delayFrac: 0.27, drift: 'a', staticY: '88vh', bg: 'rgba(224, 242, 254, 0.56)' },
  { id: 'f09', left: 55, size: 2.5, opacity: 0.43, duration: 19.8, delayFrac: 0.72, drift: 'b', staticY: '29vh', bg: 'rgba(224, 242, 254, 0.50)' },
  { id: 'f10', left: 61, size: 3.5, opacity: 0.55, duration: 14.2, delayFrac: 0.19, drift: 'c', staticY: '62vh', bg: 'rgba(224, 242, 254, 0.62)' },
  { id: 'f11', left: 68, size: 2.7, opacity: 0.45, duration: 18.4, delayFrac: 0.90, drift: 'a', staticY: '18vh', bg: 'rgba(224, 242, 254, 0.54)' },
  { id: 'f12', left: 74, size: 3.3, opacity: 0.51, duration: 15.8, delayFrac: 0.41, drift: 'b', staticY: '73vh', bg: 'rgba(224, 242, 254, 0.57)' },
  { id: 'f13', left: 80, size: 2.9, opacity: 0.47, duration: 17.2, delayFrac: 0.62, drift: 'c', staticY: '44vh', bg: 'rgba(224, 242, 254, 0.56)' },
  { id: 'f14', left: 86, size: 3.2, opacity: 0.53, duration: 14.9, delayFrac: 0.14, drift: 'a', staticY: '84vh', bg: 'rgba(224, 242, 254, 0.59)' },
  { id: 'f15', left: 92, size: 2.6, opacity: 0.44, duration: 19.2, delayFrac: 0.77, drift: 'b', staticY: '34vh', bg: 'rgba(224, 242, 254, 0.52)' },
  { id: 'f16', left: 97, size: 3.0, opacity: 0.48, duration: 16.5, delayFrac: 0.25, drift: 'c', staticY: '58vh', bg: 'rgba(224, 242, 254, 0.55)' },

  // Mid layer (14 fiocchi intermedi con gradiente luminoso)
  { id: 'm01', left: 6, size: 4.5, opacity: 0.74, duration: 13.8, delayFrac: 0.21, drift: 'b', staticY: '26vh', bg: 'radial-gradient(circle, #ffffff 0%, rgba(224, 242, 254, 0.85) 45%, rgba(186, 230, 253, 0.25) 100%)' },
  { id: 'm02', left: 13, size: 5.0, opacity: 0.78, duration: 12.2, delayFrac: 0.74, drift: 'a', staticY: '69vh', bg: 'radial-gradient(circle, #ffffff 0%, rgba(224, 242, 254, 0.85) 45%, rgba(186, 230, 253, 0.25) 100%)' },
  { id: 'm03', left: 20, size: 4.2, opacity: 0.70, duration: 14.5, delayFrac: 0.42, drift: 'c', staticY: '16vh', bg: 'radial-gradient(circle, #ffffff 0%, rgba(224, 242, 254, 0.82) 45%, rgba(186, 230, 253, 0.25) 100%)' },
  { id: 'm04', left: 27, size: 5.4, opacity: 0.80, duration: 11.4, delayFrac: 0.88, drift: 'b', staticY: '54vh', bg: 'radial-gradient(circle, #ffffff 0%, rgba(224, 242, 254, 0.88) 45%, rgba(186, 230, 253, 0.30) 100%)' },
  { id: 'm05', left: 34, size: 4.4, opacity: 0.72, duration: 13.4, delayFrac: 0.16, drift: 'a', staticY: '82vh', bg: 'radial-gradient(circle, #ffffff 0%, rgba(224, 242, 254, 0.84) 45%, rgba(186, 230, 253, 0.25) 100%)' },
  { id: 'm06', left: 41, size: 4.8, opacity: 0.76, duration: 12.6, delayFrac: 0.59, drift: 'c', staticY: '36vh', bg: 'radial-gradient(circle, #ffffff 0%, rgba(224, 242, 254, 0.86) 45%, rgba(186, 230, 253, 0.28) 100%)' },
  { id: 'm07', left: 48, size: 4.0, opacity: 0.68, duration: 14.9, delayFrac: 0.31, drift: 'b', staticY: '75vh', bg: 'radial-gradient(circle, #ffffff 0%, rgba(224, 242, 254, 0.82) 45%, rgba(186, 230, 253, 0.24) 100%)' },
  { id: 'm08', left: 56, size: 5.5, opacity: 0.82, duration: 10.8, delayFrac: 0.04, drift: 'a', staticY: '12vh', bg: 'radial-gradient(circle, #ffffff 0%, rgba(224, 242, 254, 0.88) 45%, rgba(186, 230, 253, 0.30) 100%)' },
  { id: 'm09', left: 63, size: 4.3, opacity: 0.73, duration: 13.9, delayFrac: 0.67, drift: 'c', staticY: '48vh', bg: 'radial-gradient(circle, #ffffff 0%, rgba(224, 242, 254, 0.84) 45%, rgba(186, 230, 253, 0.26) 100%)' },
  { id: 'm10', left: 70, size: 5.1, opacity: 0.78, duration: 11.9, delayFrac: 0.48, drift: 'b', staticY: '86vh', bg: 'radial-gradient(circle, #ffffff 0%, rgba(224, 242, 254, 0.86) 45%, rgba(186, 230, 253, 0.28) 100%)' },
  { id: 'm11', left: 77, size: 4.6, opacity: 0.74, duration: 13.1, delayFrac: 0.93, drift: 'a', staticY: '21vh', bg: 'radial-gradient(circle, #ffffff 0%, rgba(224, 242, 254, 0.85) 45%, rgba(186, 230, 253, 0.26) 100%)' },
  { id: 'm12', left: 84, size: 5.2, opacity: 0.79, duration: 11.6, delayFrac: 0.29, drift: 'c', staticY: '64vh', bg: 'radial-gradient(circle, #ffffff 0%, rgba(224, 242, 254, 0.87) 45%, rgba(186, 230, 253, 0.29) 100%)' },
  { id: 'm13', left: 90, size: 4.1, opacity: 0.69, duration: 14.3, delayFrac: 0.52, drift: 'b', staticY: '39vh', bg: 'radial-gradient(circle, #ffffff 0%, rgba(224, 242, 254, 0.82) 45%, rgba(186, 230, 253, 0.24) 100%)' },
  { id: 'm14', left: 95, size: 4.9, opacity: 0.76, duration: 12.4, delayFrac: 0.84, drift: 'a', staticY: '77vh', bg: 'radial-gradient(circle, #ffffff 0%, rgba(224, 242, 254, 0.86) 45%, rgba(186, 230, 253, 0.28) 100%)' },

  // Near layer (8 fiocchi vicini: glow + cristalli delicati ❄)
  { id: 'n01', left: 11, size: 6.5, opacity: 0.86, duration: 10.2, delayFrac: 0.17, drift: 'a', staticY: '31vh', bg: 'radial-gradient(circle, #ffffff 0%, rgba(224, 242, 254, 0.90) 48%, rgba(186, 230, 253, 0.22) 100%)' },
  { id: 'n02', left: 24, glyph: true, size: 11, opacity: 0.68, duration: 11.4, delayFrac: 0.58, drift: 'b', staticY: '46vh' },
  { id: 'n03', left: 38, size: 7.2, opacity: 0.88, duration: 8.9, delayFrac: 0.36, drift: 'c', staticY: '71vh', bg: 'radial-gradient(circle, #ffffff 0%, rgba(224, 242, 254, 0.92) 48%, rgba(186, 230, 253, 0.24) 100%)' },
  { id: 'n04', left: 52, glyph: true, size: 13, opacity: 0.65, duration: 10.6, delayFrac: 0.82, drift: 'a', staticY: '19vh' },
  { id: 'n05', left: 66, size: 6.8, opacity: 0.85, duration: 9.6, delayFrac: 0.09, drift: 'b', staticY: '60vh', bg: 'radial-gradient(circle, #ffffff 0%, rgba(224, 242, 254, 0.90) 48%, rgba(186, 230, 253, 0.22) 100%)' },
  { id: 'n06', left: 79, glyph: true, size: 10, opacity: 0.72, duration: 11.8, delayFrac: 0.44, drift: 'c', staticY: '35vh' },
  { id: 'n07', left: 88, size: 7.5, opacity: 0.86, duration: 8.4, delayFrac: 0.71, drift: 'a', staticY: '83vh', bg: 'radial-gradient(circle, #ffffff 0%, rgba(224, 242, 254, 0.92) 48%, rgba(186, 230, 253, 0.24) 100%)' },
  { id: 'n08', left: 45, glyph: true, size: 12, opacity: 0.62, duration: 9.8, delayFrac: 0.26, drift: 'b', staticY: '90vh' }
];

const SnowfallOverlay = React.memo(function SnowfallOverlay({ active }) {
  const [isVisible, setIsVisible] = useState(() =>
    typeof document !== 'undefined' ? !document.hidden : true
  );

  useEffect(() => {
    if (!active || typeof document === 'undefined') return undefined;
    const handleVisibility = () => {
      setIsVisible(!document.hidden);
    };
    setIsVisible(!document.hidden);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [active]);

  if (!active) return null;

  const playState = isVisible ? 'running' : 'paused';

  return (
    <div className="snowfall-overlay" aria-hidden="true">
      {SNOWFLAKES.map((flake) => {
        const delaySec = -(flake.duration * flake.delayFrac);
        const sharedStyle = {
          left: `${flake.left}%`,
          animationDuration: `${flake.duration}s`,
          animationDelay: `${delaySec.toFixed(2)}s`,
          animationPlayState: playState,
          '--flake-opacity': String(flake.opacity),
          '--static-y': flake.staticY
        };

        if (flake.glyph) {
          return (
            <span
              key={flake.id}
              data-drift={flake.drift}
              className="snowflake-particle snowflake-glyph"
              style={{
                ...sharedStyle,
                fontSize: `${flake.size}px`,
                color: `rgba(224, 242, 254, ${flake.opacity})`
              }}
            >
              ❄
            </span>
          );
        }

        return (
          <span
            key={flake.id}
            data-drift={flake.drift}
            className="snowflake-particle snowflake-dot"
            style={{
              ...sharedStyle,
              width: `${flake.size}px`,
              height: `${flake.size}px`,
              background: flake.bg,
              boxShadow: flake.size >= 6 ? '0 0 6px rgba(224, 242, 254, 0.55)' : 'none'
            }}
          />
        );
      })}
    </div>
  );
});

export default SnowfallOverlay;
