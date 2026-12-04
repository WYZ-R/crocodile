import React, { useEffect, useId, useRef, useState } from 'react';
import { DrinkType } from '../../types';

interface InteractiveDrinkGlassProps {
  drink: DrinkType;
  volumeMl: number;
  minMl?: number;
  maxMl?: number;
  onChangeVolume: (ml: number) => void;
}

/**
 * Full-size interactive draggable drink vessel matching Waterllama (00:10 - 00:15 & 02:15 - 02:17).
 * Dragging vertically anywhere on the vessel smoothly raises/lowers the liquid level,
 * boosts sloshing wave physics, and displays the signature cyan circular ↕ drag handle.
 */
export const InteractiveDrinkGlass: React.FC<InteractiveDrinkGlassProps> = ({
  drink,
  volumeMl,
  minMl = 50,
  maxMl = 500,
  onChangeVolume,
}) => {
  const clipId = useId().replace(/:/g, '');
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [phase, setPhase] = useState(0);
  const sloshRef = useRef(3.2);
  const lastYRef = useRef<number | null>(null);

  const fillFraction = Math.max(0.08, Math.min(0.96, (volumeMl - minMl) / (maxMl - minMl) * 0.86 + 0.1));

  useEffect(() => {
    let rafId = 0;
    let last = performance.now();
    let localPhase = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      sloshRef.current += ((isDragging ? 7.5 : 3.0) - sloshRef.current) * Math.min(1, dt * 4);
      localPhase += dt * (isDragging ? 5.2 : 2.6);
      setPhase(localPhase);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isDragging]);

  const updateFromClientY = (clientY: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relY = (clientY - rect.top) / rect.height; // 0 at top, 1 at bottom
    const clampedFrac = Math.max(0, Math.min(1, 1 - (relY - 0.08) / 0.84));
    const rawMl = minMl + clampedFrac * (maxMl - minMl);
    const snappedMl = Math.round(rawMl / 10) * 10;
    if (lastYRef.current !== null) {
      const vel = Math.abs(clientY - lastYRef.current);
      sloshRef.current = Math.min(13, sloshRef.current + vel * 0.18);
    }
    lastYRef.current = clientY;
    onChangeVolume(Math.max(minMl, Math.min(maxMl, snappedMl)));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    lastYRef.current = e.clientY;
    updateFromClientY(e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateFromClientY(e.clientY);
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    lastYRef.current = null;
  };

  // Vessel geometry inside viewBox 0 0 260 320
  const vesselTop = 26;
  const vesselBottom = 296;
  const vesselH = vesselBottom - vesselTop;
  const surfaceY = vesselBottom - fillFraction * vesselH;

  const buildWave = (yBase: number, amp: number, offset: number) => {
    let d = `M 0 330 L 0 ${yBase}`;
    for (let x = 0; x <= 260; x += 13) {
      const y = yBase + Math.sin(x * 0.032 + phase + offset) * amp;
      d += ` L ${x} ${y.toFixed(1)}`;
    }
    d += ' L 260 330 Z';
    return d;
  };

  const getVesselPath = () => {
    switch (drink.vessel) {
      case 'coffee':
        return 'M 44 64 C 44 46, 62 34, 84 34 L 176 34 C 198 34, 216 46, 216 64 L 194 274 C 192 288, 180 296, 166 296 L 94 296 C 80 296, 68 288, 66 274 Z';
      case 'jar':
        return 'M 66 44 L 194 44 C 210 44, 218 58, 218 78 L 218 264 C 218 284, 202 296, 182 296 L 78 296 C 58 296, 42 284, 42 264 L 42 78 C 42 58, 50 44, 66 44 Z';
      case 'bottle':
        return 'M 98 26 L 162 26 C 170 26, 172 44, 174 62 C 188 78, 206 94, 206 122 L 206 270 C 206 286, 192 296, 174 296 L 86 296 C 68 296, 54 286, 54 270 L 54 122 C 54 94, 72 78, 86 62 C 88 44, 90 26, 98 26 Z';
      case 'can':
        return 'M 68 30 L 192 30 C 206 30, 214 44, 214 60 L 214 268 C 214 286, 202 296, 184 296 L 76 296 C 58 296, 46 286, 46 268 L 46 60 C 46 44, 54 30, 68 30 Z';
      case 'mug':
        return 'M 42 64 C 42 52, 52 44, 64 44 L 196 44 C 208 44, 218 52, 218 64 L 210 248 C 208 278, 184 296, 152 296 L 108 296 C 76 296, 52 278, 50 248 Z';
      default:
        // Iconic Waterllama smooth tapered tumbler
        return 'M 36 42 C 35 30, 46 26, 62 26 L 198 26 C 214 26, 225 30, 224 42 L 202 272 C 200 288, 186 296, 168 296 L 92 296 C 74 296, 60 288, 58 272 Z';
    }
  };

  const vesselPath = getVesselPath();
  const handleTopPercent = Math.max(12, Math.min(88, (surfaceY / 320) * 100));

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="relative w-64 h-80 mx-auto touch-none cursor-ns-resize select-none"
    >
      <svg viewBox="0 0 260 320" className="w-full h-full overflow-visible">
        <defs>
          <clipPath id={`vessel-${clipId}`}>
            <path d={vesselPath} />
          </clipPath>
        </defs>

        {/* Straw behind cup for juice */}
        {drink.vessel === 'straw' && (
          <path d="M 165 40 L 188 -6 L 208 -6" stroke={drink.accent} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        )}

        {/* Handle for green tea mug */}
        {drink.vessel === 'mug' && (
          <path d="M 212 96 C 254 96, 254 206, 206 206" fill="none" stroke="#EBECEF" strokeWidth="22" strokeLinecap="round" />
        )}

        {/* Empty translucent glass backdrop */}
        <path d={vesselPath} fill="#EBECEF" />

        {/* Clipped animated liquid */}
        <g clipPath={`url(#vessel-${clipId})`}>
          {/* Back wave crest */}
          <path d={buildWave(surfaceY - 3, sloshRef.current * 0.9, 2.2)} fill={drink.waveLight} opacity={0.85} />
          {/* Front wave body */}
          <path d={buildWave(surfaceY, sloshRef.current, 0)} fill={drink.color} />

          {/* Subtle rising bubbles */}
          <g fill="#FFFFFF" opacity={0.32}>
            {[
              { x: 96, offset: 0.1, r: 4.5 },
              { x: 158, offset: 0.55, r: 3.5 },
              { x: 124, offset: 0.85, r: 5 },
              { x: 178, offset: 0.3, r: 3 },
            ].map((b, i) => {
              const p = (phase * 0.14 + b.offset) % 1;
              const cy = vesselBottom - p * (vesselBottom - surfaceY - 12);
              if (cy < surfaceY + 8) return null;
              return <circle key={i} cx={b.x + Math.sin(phase + i) * 5} cy={cy} r={b.r} opacity={Math.sin(p * Math.PI)} />;
            })}
          </g>

          {/* Emblem overlay for coffee bean / tea leaf / lightning */}
          {drink.id === 'coffee' && (
            <g transform="translate(130, 175) rotate(-25)" opacity={0.9}>
              <ellipse cx="0" cy="0" rx="28" ry="38" fill="#FFFFFF" />
              <path d="M 0 -38 C 12 -12, -12 12, 0 38" fill="none" stroke={drink.color} strokeWidth="7" />
            </g>
          )}
          {drink.id === 'greentea' && (
            <g transform="translate(130, 178)" opacity={0.9}>
              <path d="M 0 -28 C 28 -18, 28 16, 0 28 C -28 16, -28 -18, 0 -28 Z" fill="#FFFFFF" />
              <path d="M 0 -22 L 0 24" stroke={drink.color} strokeWidth="5" strokeLinecap="round" />
            </g>
          )}
          {drink.id === 'energy' && (
            <polygon points="140,130 108,184 132,184 120,234 156,174 132,174" fill="#FFDD3C" />
          )}
        </g>

        {/* Subtle glossy vertical reflection on the glass */}
        <path
          d="M 62 66 L 76 254"
          stroke="#FFFFFF"
          strokeWidth="6"
          strokeLinecap="round"
          opacity={0.22}
        />
      </svg>

      {/* Waterllama signature circular ↕ vertical drag badge centered on the waterline */}
      <div
        style={{ top: `${handleTopPercent}%` }}
        className={`absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full flex flex-col items-center justify-center shadow-lg transition-transform duration-150 pointer-events-none ${
          isDragging ? 'scale-110' : 'scale-100'
        }`}
      >
        <div
          className="w-12 h-12 rounded-full flex flex-col items-center justify-center border-2 border-white/70"
          style={{ backgroundColor: drink.waveLight }}
        >
          <svg viewBox="0 0 24 24" className="w-6 h-6 text-slate-900">
            <path d="M 7 10 L 12 5 L 17 10" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 7 14 L 12 19 L 17 14" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </div>
  );
};

/**
 * Compact flat-vector mini beverage icon for the horizontal drink bar & log entries
 */
export const DrinkMiniIcon: React.FC<{
  drink: DrinkType;
  showPlus?: boolean;
  className?: string;
}> = ({ drink, showPlus = false, className = 'w-11 h-12' }) => {
  return (
    <svg viewBox="0 0 56 64" className={className}>
      {drink.vessel === 'straw' && (
        <path d="M 35 16 L 42 4 L 49 4" fill="none" stroke={drink.accent} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {drink.vessel === 'mug' && (
        <path d="M 44 26 C 53 26, 53 45, 43 45" fill="none" stroke={drink.color} strokeWidth="4.5" strokeLinecap="round" />
      )}
      {drink.vessel === 'coffee' ? (
        <>
          <rect x="11" y="10" width="34" height="7" rx="3.5" fill={drink.accent} />
          <path d="M 13 17 L 43 17 L 39 54 C 38.5 57, 36 59, 33 59 L 23 59 C 20 59, 17.5 57, 17 54 Z" fill={drink.color} />
          <ellipse cx="28" cy="36" rx="5" ry="7" fill="#FFFFFF" opacity={0.85} transform="rotate(-20 28 36)" />
        </>
      ) : drink.vessel === 'mug' ? (
        <>
          <path d="M 11 18 L 45 18 L 43 46 C 42 54, 36 58, 28 58 C 20 58, 14 54, 13 46 Z" fill={drink.color} />
          <ellipse cx="28" cy="18" rx="17" ry="3.5" fill={drink.waveLight} />
        </>
      ) : drink.vessel === 'jar' ? (
        <>
          <rect x="17" y="10" width="22" height="6" rx="3" fill={drink.accent} />
          <rect x="12" y="16" width="32" height="42" rx="10" fill={drink.color} />
          <rect x="12" y="16" width="32" height="10" rx="5" fill={drink.waveLight} opacity={0.7} />
        </>
      ) : drink.vessel === 'bottle' ? (
        <>
          <rect x="21" y="6" width="14" height="7" rx="3" fill={drink.accent} />
          <path d="M 21 13 L 35 13 L 40 26 L 40 53 C 40 56, 37 59, 33 59 L 23 59 C 19 59, 16 56, 16 53 L 16 26 Z" fill={drink.color} />
        </>
      ) : drink.vessel === 'can' ? (
        <>
          <rect x="14" y="10" width="28" height="48" rx="8" fill={drink.color} />
          <rect x="16" y="8" width="24" height="5" rx="2.5" fill="#CBD5E1" />
          {drink.id === 'energy' ? (
            <polygon points="30,22 23,35 28,35 26,46 34,32 29,32" fill="#FFDD3C" />
          ) : (
            <circle cx="28" cy="34" r="5" fill="#FFFFFF" opacity={0.85} />
          )}
        </>
      ) : (
        <>
          {/* Classic Waterllama tapered tumbler */}
          <path d="M 10 12 L 46 12 L 41 54 C 40.5 57, 38 59, 34 59 L 22 59 C 18 59, 15.5 57, 15 54 Z" fill={drink.color} />
          <path d="M 10 12 Q 28 17 46 12 L 45.2 19 Q 28 24 10.8 19 Z" fill={drink.waveLight} opacity={0.65} />
        </>
      )}

      {showPlus && (
        <g transform="translate(28, 49)">
          <circle cx="0" cy="0" r="9" fill="#FFFFFF" />
          <path d="M -4 0 L 4 0 M 0 -4 L 0 4" stroke={drink.color} strokeWidth="2.6" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
};
