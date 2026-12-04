import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { CrocVariantId } from '../../types';

export interface LiquidLayer {
  color: string;
  waveLight: string;
  fraction: number; // fraction of total goal (0..1)
}

/**
 * Shared cute Waterllama-style crocodile silhouette geometry (viewBox 0 0 320 320).
 * Matches the user's reference illustration: chubby upright body, two rounded brow bumps,
 * friendly long snout, curved tail, stubby feet, rounded dorsal scales, and waving paw.
 */
/**
 * Direct <path> elements without a <g> wrapper so they are 100% valid inside SVG <clipPath>
 * (SVG spec ignores <g> children inside <clipPath>).
 */
export function CrocodileSilhouettePaths({
  fill,
  stroke,
  strokeWidth = 0,
}: {
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
}) {
  const props = {
    fill,
    stroke,
    strokeWidth,
    strokeLinejoin: 'round' as const,
    strokeLinecap: 'round' as const,
  };
  return (
    <>
      {/* Dorsal scales along back & tail */}
      <path {...props} d="M 118 96 C 102 96, 98 116, 114 122 Z" />
      <path {...props} d="M 113 120 C 96 122, 93 142, 110 148 Z" />
      <path {...props} d="M 109 146 C 92 150, 91 170, 108 176 Z" />
      <path {...props} d="M 107 174 C 91 180, 92 198, 108 202 Z" />
      <path {...props} d="M 95 204 C 86 189, 71 193, 75 210 Z" />
      <path {...props} d="M 76 212 C 66 200, 54 205, 60 220 Z" />

      {/* Main body + head + snout + curved tail + legs unified smooth path */}
      <path
        {...props}
        d="
          M 124 88
          C 122 65, 148 56, 162 69
          C 174 54, 202 60, 204 84
          C 205 90, 208 93, 215 94
          C 228 96, 244 102, 244 117
          C 244 134, 224 148, 207 151
          C 214 166, 222 188, 220 214
          C 218 232, 212 246, 206 254
          L 210 274
          C 212 282, 204 286, 192 286
          L 182 286
          C 175 286, 172 281, 172 274
          L 172 260
          C 166 261, 160 261, 155 260
          L 155 274
          C 155 282, 148 286, 138 286
          L 128 286
          C 120 286, 117 281, 117 273
          L 117 256
          C 86 252, 57 236, 48 219
          C 44 211, 52 204, 62 209
          C 76 216, 92 214, 106 202
          C 108 170, 112 124, 124 88 Z
        "
      />

      {/* Waving right paw */}
      <path
        {...props}
        d="
          M 205 162
          C 220 156, 232 146, 240 137
          C 244 132, 250 135, 248 141
          C 254 134, 261 137, 257 145
          C 264 141, 269 147, 262 153
          C 267 153, 269 160, 261 163
          C 247 174, 230 183, 211 186 Z
        "
      />
    </>
  );
}

export function CrocodileSilhouetteGroup({
  fill = '#EFEFF2',
  stroke,
  strokeWidth = 0,
}: {
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
}) {
  return (
    <g>
      <CrocodileSilhouettePaths fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
    </g>
  );
}

interface LiquidCrocodileProps {
  /** Total fill percentage 0..100 */
  percentage: number;
  /** Stacked drink layers from bottom to top */
  layers: LiquidLayer[];
  /** Increment to trigger an extra joyful slosh ripple */
  sloshTrigger?: number;
  /** Optional active character variant when 100% full or peeking */
  variant?: CrocVariantId;
  /** Whether to show full-color celebration form when >= 100% */
  revealOnFull?: boolean;
  /** Size CSS classes */
  className?: string;
  onClick?: () => void;
}

export const LiquidCrocodile: React.FC<LiquidCrocodileProps> = ({
  percentage,
  layers,
  sloshTrigger = 0,
  variant = 'classic',
  revealOnFull = true,
  className = 'w-64 h-64',
  onClick,
}) => {
  const clipId = useId().replace(/:/g, '');
  const clampedPct = Math.max(0, Math.min(100, percentage));
  const isFull = revealOnFull && clampedPct >= 100;

  // Physics-driven animation state via RAF for buttery 60fps sloshing waves
  const [phase, setPhase] = useState(0);
  const [displayPct, setDisplayPct] = useState(clampedPct);
  const [sloshAmp, setSloshAmp] = useState(3.2);
  const [isBouncing, setIsBouncing] = useState(false);

  const targetPctRef = useRef(clampedPct);
  const currentPctRef = useRef(clampedPct);
  const sloshRef = useRef(3.2);

  useEffect(() => {
    const delta = Math.abs(clampedPct - targetPctRef.current);
    targetPctRef.current = clampedPct;
    if (delta > 0.5) {
      sloshRef.current = Math.min(11, sloshRef.current + 5.5);
    }
  }, [clampedPct]);

  useEffect(() => {
    if (sloshTrigger > 0) {
      sloshRef.current = Math.min(12, sloshRef.current + 6.5);
      setIsBouncing(true);
      const t = window.setTimeout(() => setIsBouncing(false), 450);
      return () => window.clearTimeout(t);
    }
  }, [sloshTrigger]);

  useEffect(() => {
    let rafId = 0;
    let last = performance.now();
    let localPhase = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      // Smooth spring lerp toward target fill
      const diff = targetPctRef.current - currentPctRef.current;
      currentPctRef.current += diff * Math.min(1, dt * 4.5);

      // Decay slosh energy smoothly back to gentle idle ripple
      sloshRef.current += (2.8 - sloshRef.current) * Math.min(1, dt * 2.4);

      localPhase += dt * (2.6 + (sloshRef.current - 2.8) * 0.45);

      setPhase(localPhase);
      setDisplayPct(currentPctRef.current);
      setSloshAmp(sloshRef.current);

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Silhouette spans vertically from y=60 (top of brows) to y=286 (bottom of feet)
  const topY = 60;
  const bottomY = 286;
  const totalHeight = bottomY - topY; // 226

  // Normalize stacked layers to fill from bottomY up to current liquid surface
  const effectiveLayers = useMemo(() => {
    if (layers.length === 0) {
      return [{ color: '#00B8E6', waveLight: '#5CE1FF', fraction: 1 }];
    }
    const sum = layers.reduce((acc, l) => acc + Math.max(0.001, l.fraction), 0);
    return layers.map((l) => ({
      ...l,
      fraction: Math.max(0.001, l.fraction) / sum,
    }));
  }, [layers]);

  // Visible fill height (keep tiny lively 3% puddle at feet if percentage > 0 and < 3)
  const visiblePct = displayPct <= 0.1 ? 0 : Math.max(3.2, displayPct);
  const liquidTotalH = (visiblePct / 100) * totalHeight;
  const surfaceY = bottomY - liquidTotalH;

  // Build smooth SVG wave paths
  const buildWavePath = (yBase: number, amp: number, phaseOffset: number, freq = 0.032) => {
    const startX = 36;
    const endX = 284;
    const step = 12;
    let d = `M ${startX} ${bottomY + 20} L ${startX} ${yBase}`;
    for (let x = startX; x <= endX; x += step) {
      const y = yBase + Math.sin(x * freq + phase + phaseOffset) * amp;
      d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    d += ` L ${endX} ${bottomY + 20} Z`;
    return d;
  };

  // Precompute stacked strata rectangles + top wave layer
  const strata = useMemo(() => {
    let cursorY = bottomY;
    return effectiveLayers.map((layer, idx) => {
      const h = layer.fraction * liquidTotalH;
      const yTop = cursorY - h;
      cursorY = yTop;
      return {
        ...layer,
        yTop,
        height: h + 4,
        isTop: idx === effectiveLayers.length - 1,
      };
    });
  }, [effectiveLayers, liquidTotalH]);

  const topLayer = strata[strata.length - 1];

  return (
    <motion.div
      onClick={onClick}
      animate={isBouncing ? { scale: [1, 1.05, 0.97, 1.01, 1] } : { scale: 1 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className={`relative select-none flex items-center justify-center ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      <svg
        viewBox="0 0 320 320"
        className={`w-full h-full overflow-visible transition-opacity duration-300 ${
          isFull ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <defs>
          <clipPath id={`croc-clip-${clipId}`}>
            <CrocodileSilhouettePaths />
          </clipPath>
        </defs>

        {/* Subtle soft shadow ellipse underneath feet */}
        <ellipse cx="164" cy="288" rx="68" ry="8" fill="#E5E9EF" opacity={isFull ? 0.5 : 0.7} />

        {/* Base light-gray silhouette */}
        <CrocodileSilhouetteGroup fill="#EFEFF2" />

        {/* Clipped animated liquid inside silhouette */}
        {visiblePct > 0 && (
          <g clipPath={`url(#croc-clip-${clipId})`}>
            {/* Back translucent crest wave */}
            {topLayer && (
              <path
                d={buildWavePath(surfaceY - 2, sloshAmp * 0.9, Math.PI * 0.85, 0.028)}
                fill={topLayer.waveLight}
                opacity={0.75}
              />
            )}

            {/* Stacked beverage strata (rendered top-down so lower layers show distinct color bands) */}
            {[...strata].reverse().map((s, idx) =>
              s.isTop ? (
                <path
                  key={`top-${idx}`}
                  d={buildWavePath(s.yTop, sloshAmp, 0, 0.034)}
                  fill={s.color}
                />
              ) : (
                <path
                  key={`layer-${idx}`}
                  d={buildWavePath(s.yTop, Math.min(2.4, sloshAmp * 0.4), idx * 1.4, 0.026)}
                  fill={s.color}
                />
              )
            )}

            {/* Gentle rising micro-bubbles inside the filled water */}
            {visiblePct > 10 && (
              <g fill="#FFFFFF" opacity={0.35}>
                {[
                  { x: 142, speed: 0.6, r: 3.2, offset: 0 },
                  { x: 176, speed: 0.85, r: 2.3, offset: 2.1 },
                  { x: 196, speed: 0.5, r: 3.8, offset: 4.3 },
                  { x: 126, speed: 0.72, r: 2.1, offset: 1.2 },
                ].map((b, i) => {
                  const travel = Math.max(20, liquidTotalH - 12);
                  const prog = ((phase * b.speed * 0.25 + b.offset) % 1);
                  const cy = bottomY - 6 - prog * travel;
                  const cx = b.x + Math.sin(phase * 1.4 + b.offset) * 4;
                  return <circle key={i} cx={cx} cy={cy} r={b.r} opacity={Math.sin(prog * Math.PI) * 0.85} />;
                })}
              </g>
            )}
          </g>
        )}

        {/* Subtle inner facial dots hint when > 70% filled but not yet 100% */}
        {!isFull && visiblePct > 76 && (
          <g opacity={Math.min(0.45, (visiblePct - 76) / 35)}>
            <circle cx="152" cy="96" r="4" fill="#FFFFFF" />
            <circle cx="186" cy="93" r="4" fill="#FFFFFF" />
            <path d="M 156 122 Q 186 135 224 122" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        )}
      </svg>

      {/* Smooth bloom to full-color animated Crocodile when goal hits 100% */}
      {isFull && (
        <motion.div
          initial={{ opacity: 0, scale: 0.86 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
        >
          <CrocodileCharacter
            variant={variant}
            className="w-full h-full"
            showDroplet={variant === 'classic'}
          />
        </motion.div>
      )}
    </motion.div>
  );
};

interface CrocodileCharacterProps {
  variant?: CrocVariantId | 'dizzy' | 'straw' | 'swimming';
  className?: string;
  showDroplet?: boolean;
  animateWave?: boolean;
}

/**
 * Full-color procedural animated Crocodile inspired directly by the user's attached
 * cute Waterllama-style crocodile illustration.
 */
export const CrocodileCharacter: React.FC<CrocodileCharacterProps> = ({
  variant = 'classic',
  className = 'w-56 h-56',
  showDroplet = false,
  animateWave = true,
}) => {
  const [blinking, setBlinking] = useState(false);

  // Natural periodic eye blink every ~3.4 seconds
  useEffect(() => {
    if (variant === 'dizzy') return;
    let timeoutId = 0;
    const schedule = () => {
      const wait = 2600 + Math.random() * 2200;
      timeoutId = window.setTimeout(() => {
        setBlinking(true);
        window.setTimeout(() => {
          setBlinking(false);
          schedule();
        }, 150);
      }, wait);
    };
    schedule();
    return () => window.clearTimeout(timeoutId);
  }, [variant]);

  // Color theme tweaks per variant while staying faithfully in the signature sage-emerald family
  const bodyColor =
    variant === 'dizzy' ? '#7DB89B' : variant === 'zen' ? '#58B97F' : '#5DB986';
  const backLimbColor = variant === 'dizzy' ? '#658F7B' : '#5B8871';
  const spineColor = '#2E6F4E';
  const bellyColor = '#D9F3E1';
  const bellyStripe = '#B2E4C3';
  const jawColor = '#BCE9CA';

  if (variant === 'swimming') {
    // Horizontal swimming crocodile for the Goal Calculator ocean scene
    return (
      <svg viewBox="0 0 220 110" className={className}>
        {/* Trailing little water bubbles */}
        <motion.circle
          cx="18"
          cy="56"
          r="4"
          fill="#FFFFFF"
          opacity={0.65}
          animate={{ x: [-2, -14], opacity: [0.7, 0] }}
          transition={{ duration: 1.4, repeat: Infinity }}
        />
        <motion.circle
          cx="32"
          cy="44"
          r="2.8"
          fill="#FFFFFF"
          opacity={0.55}
          animate={{ x: [0, -16], opacity: [0.6, 0] }}
          transition={{ duration: 1.1, delay: 0.4, repeat: Infinity }}
        />

        {/* Swishing tail */}
        <motion.g
          animate={{ rotate: [-5, 6, -5] }}
          transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
          style={{ originX: '75px', originY: '58px' }}
        >
          <path d="M 78 52 C 52 50, 34 55, 22 62 C 34 70, 56 72, 80 68 Z" fill={bodyColor} />
          <path d="M 42 54 C 46 44, 56 44, 58 53 Z" fill={spineColor} />
          <path d="M 60 52 C 65 42, 74 43, 76 52 Z" fill={spineColor} />
        </motion.g>

        {/* Paddling legs */}
        <motion.ellipse
          cx="95"
          cy="76"
          rx="10"
          ry="6"
          fill={backLimbColor}
          animate={{ rotate: [-24, 24, -24] }}
          transition={{ duration: 0.65, repeat: Infinity }}
          style={{ originX: '95px', originY: '68px' }}
        />
        <motion.ellipse
          cx="140"
          cy="76"
          rx="10"
          ry="6"
          fill={backLimbColor}
          animate={{ rotate: [24, -24, 24] }}
          transition={{ duration: 0.65, repeat: Infinity }}
          style={{ originX: '140px', originY: '68px' }}
        />

        {/* Horizontal torso & head */}
        <path
          d="M 76 50 C 96 40, 128 40, 150 45 C 162 34, 178 36, 184 46 C 198 46, 210 52, 210 61 C 210 70, 195 75, 174 75 C 148 77, 102 77, 76 68 Z"
          fill={bodyColor}
        />
        {/* Back spines */}
        <path d="M 88 45 C 93 34, 103 35, 106 44 Z" fill={spineColor} />
        <path d="M 110 43 C 116 32, 126 33, 129 43 Z" fill={spineColor} />
        <path d="M 132 44 C 138 35, 147 36, 149 45 Z" fill={spineColor} />
        {/* Light mint belly */}
        <path d="M 86 67 C 112 74, 154 75, 194 69 C 180 76, 118 77, 86 67 Z" fill={bellyColor} />

        {/* Cute swimming goggles */}
        <rect x="160" y="42" width="16" height="11" rx="5.5" fill="#FFDD4A" stroke="#2D3748" strokeWidth="2" />
        <circle cx="168" cy="47.5" r="3" fill="#3B2B23" />
        <circle cx="169" cy="46.5" r="1" fill="#FFFFFF" />
        {/* Rosy cheek & happy smile */}
        <ellipse cx="174" cy="59" rx="4.5" ry="2.4" fill="#F47B6A" />
        <circle cx="200" cy="55" r="2" fill="#2E4E3D" />
        <path d="M 177 65 Q 192 68 205 63" fill="none" stroke="#2D4A3B" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 320 320" className={`overflow-visible ${className}`}>
      {/* Soft warm shadow under feet */}
      <ellipse cx="164" cy="288" rx="68" ry="9" fill="#E8DEC8" opacity="0.65" />

      {/* Surfboard under feet for surfboard variant */}
      {variant === 'surfboard' && (
        <g>
          <path
            d="M 60 288 C 110 264, 215 264, 266 286 C 228 308, 108 308, 60 288 Z"
            fill="#FFE156"
          />
          <path
            d="M 75 288 C 122 273, 206 273, 252 287 C 215 299, 120 299, 75 288 Z"
            fill="#2EC4B6"
          />
          <path
            d="M 96 288 C 138 281, 190 281, 232 287"
            stroke="#FF6B6B"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      )}

      {/* Dorsal rounded forest-green ridges */}
      <g fill={spineColor}>
        <path d="M 118 96 C 102 96, 98 116, 114 122 Z" />
        <path d="M 113 120 C 96 122, 93 142, 110 148 Z" />
        <path d="M 109 146 C 92 150, 91 170, 108 176 Z" />
        <path d="M 107 174 C 91 180, 92 198, 108 202 Z" />
        <path d="M 95 204 C 86 189, 71 193, 75 210 Z" />
        <path d="M 76 212 C 66 200, 54 205, 60 220 Z" />
      </g>

      {/* Back right leg (darker sage for depth) */}
      <path
        d="M 172 246 L 206 246 L 210 274 C 212 282, 204 286, 192 286 L 182 286 C 175 286, 172 281, 172 274 Z"
        fill={backLimbColor}
      />

      {/* Waving right arm (animated gentle wave!) */}
      <motion.g
        animate={animateWave ? { rotate: [0, -8, 5, -5, 0] } : undefined}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
        style={{ originX: '205px', originY: '172px' }}
      >
        <path
          d="
            M 201 164
            C 218 157, 232 146, 240 137
            C 244 132, 250 135, 248 141
            C 254 134, 261 137, 257 145
            C 264 141, 269 147, 262 153
            C 267 153, 269 160, 261 163
            C 247 174, 228 184, 206 186 Z
          "
          fill={backLimbColor}
        />
      </motion.g>

      {/* Main Crocodile Body + Head + Snout + Tail + Left Leg */}
      <path
        d="
          M 124 88
          C 122 65, 148 56, 162 69
          C 174 54, 202 60, 204 84
          C 205 90, 208 93, 215 94
          C 228 96, 244 102, 244 117
          C 244 134, 224 148, 207 151
          C 214 166, 222 188, 220 214
          C 218 242, 198 260, 165 260
          L 155 260
          L 155 274
          C 155 282, 148 286, 138 286
          L 128 286
          C 120 286, 117 281, 117 273
          L 117 256
          C 86 252, 57 236, 48 219
          C 44 211, 52 204, 62 209
          C 76 216, 92 214, 106 202
          C 108 170, 112 124, 124 88 Z
        "
        fill={bodyColor}
      />

      {/* Pale mint lower jaw */}
      <path
        d="M 134 131 C 134 118, 152 117, 178 122 C 204 127, 232 124, 241 119 C 238 140, 214 152, 180 152 C 150 152, 134 143, 134 131 Z"
        fill={jawColor}
      />

      {/* Oval pale mint belly with 4 crisp horizontal stripes */}
      <ellipse cx="180" cy="206" rx="34" ry="47" fill={bellyColor} />
      <g stroke={bellyStripe} strokeWidth="4.2" strokeLinecap="round">
        <line x1="154" y1="181" x2="206" y2="181" />
        <line x1="149" y1="198" x2="211" y2="198" />
        <line x1="149" y1="215" x2="211" y2="215" />
        <line x1="156" y1="232" x2="204" y2="232" />
      </g>

      {/* Resting left arm */}
      <path
        d="
          M 122 158
          C 106 164, 100 185, 103 206
          C 103 213, 109 216, 112 210
          C 113 218, 120 219, 122 212
          C 125 218, 132 216, 131 208
          C 136 210, 140 205, 136 198
          C 138 182, 136 164, 122 158 Z
        "
        fill={backLimbColor}
      />

      {/* Fairy light garland for surfboard variant */}
      {variant === 'surfboard' && (
        <g>
          <path d="M 122 162 Q 168 186 212 166" fill="none" stroke="#334155" strokeWidth="2" />
          <circle cx="136" cy="171" r="4" fill="#FF595E" />
          <circle cx="154" cy="176" r="4" fill="#FFCA3A" />
          <circle cx="174" cy="177" r="4" fill="#8AC926" />
          <circle cx="194" cy="173" r="4" fill="#1982C4" />
        </g>
      )}

      {/* Facial Features */}
      {variant === 'dizzy' ? (
        // Dizzy spiral eyes for dehydrated card
        <g stroke="#3A2C26" strokeWidth="2.8" fill="none" strokeLinecap="round">
          <path d="M 150 96 C 150 91, 158 91, 158 97 C 158 103, 146 103, 146 95" />
          <path d="M 186 93 C 186 88, 194 88, 194 94 C 194 100, 182 100, 182 92" />
          <path d="M 164 128 Q 186 121 212 128" strokeWidth="3.2" />
        </g>
      ) : (
        <g>
          {/* Glossy dark eyes (with blink) */}
          {blinking ? (
            <g stroke="#3A2C26" strokeWidth="3.5" strokeLinecap="round" fill="none">
              <path d="M 145 96 Q 152 91 159 96" />
              <path d="M 181 93 Q 188 88 195 93" />
            </g>
          ) : (
            <g>
              <circle cx="152" cy="96" r="7.5" fill="#3B2B24" />
              <circle cx="150" cy="93.5" r="2.6" fill="#FFFFFF" />
              <circle cx="188" cy="92" r="7.5" fill="#3B2B24" />
              <circle cx="186" cy="89.5" r="2.6" fill="#FFFFFF" />
            </g>
          )}

          {/* Rosy coral cheek blushes */}
          <ellipse cx="140" cy="110" rx="8.5" ry="4.6" fill="#F47B6A" />
          <ellipse cx="199" cy="103" rx="6.8" ry="3.8" fill="#F47B6A" />

          {/* Nostrils */}
          <ellipse cx="218" cy="109" rx="3.4" ry="4.4" fill="#2E4A3B" />
          <ellipse cx="231" cy="108" rx="3.2" ry="4.2" fill="#2E4A3B" />

          {/* Two cute tiny white teeth */}
          <path d="M 164 125 C 164 132, 173 132, 173 125 Z" fill="#FFFFFF" />
          <path d="M 203 127 C 203 134, 212 134, 212 127 Z" fill="#FFFFFF" />

          {/* Signature cheerful wide smile + dimple */}
          <path
            d="M 155 117 C 166 130, 218 133, 238 119"
            fill="none"
            stroke="#2D4A3B"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <path
            d="M 151 121 C 155 120, 158 117, 158 113"
            fill="none"
            stroke="#2D4A3B"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Variant Accessories */}
      {variant === 'sunglasses' && (
        <g>
          <rect x="136" y="83" width="32" height="21" rx="9" fill="#1E293B" stroke="#FF7A59" strokeWidth="3.5" />
          <rect x="174" y="80" width="32" height="21" rx="9" fill="#1E293B" stroke="#FF7A59" strokeWidth="3.5" />
          <line x1="168" y1="92" x2="174" y2="91" stroke="#FF7A59" strokeWidth="3.5" />
          <path d="M 143 89 L 154 89" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
          <path d="M 181 86 L 192 86" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
        </g>
      )}

      {variant === 'party' && (
        <g transform="translate(154, 18) rotate(-10)">
          <polygon points="18,0 0,46 38,44" fill="#FF6B9D" />
          <path d="M 6 32 L 32 30" stroke="#FFD166" strokeWidth="5" />
          <path d="M 11 19 L 26 18" stroke="#4CC9F0" strokeWidth="4" />
          <circle cx="18" cy="0" r="6" fill="#FFD166" />
        </g>
      )}

      {variant === 'astronaut' && (
        <g>
          <circle cx="182" cy="108" r="64" fill="#BAE6FD" fillOpacity="0.22" stroke="#FFFFFF" strokeWidth="4" />
          <path d="M 140 72 A 48 48 0 0 1 174 58" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
        </g>
      )}

      {variant === 'zen' && (
        <g transform="translate(152, 42)">
          <path d="M 20 20 C 12 4, 34 0, 34 18 C 30 22, 24 22, 20 20 Z" fill="#84CC16" />
          <path d="M 20 20 C 26 8, 42 10, 38 22 Z" fill="#65A30D" />
        </g>
      )}

      {variant === 'straw' && (
        <g>
          {/* Cute curly straw into a mini cyan bottle */}
          <path
            d="M 218 128 C 232 135, 250 150, 236 168 C 224 182, 246 196, 256 218"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <rect x="242" y="218" width="36" height="54" rx="12" fill="#7DD3FC" />
          <rect x="242" y="238" width="36" height="34" rx="10" fill="#00B8E6" />
          <rect x="252" y="210" width="16" height="10" rx="4" fill="#0284C7" />
        </g>
      )}

      {/* Floating signature sky-blue water droplet */}
      {showDroplet && (
        <motion.g
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        >
          <path
            d="M 264 82 C 264 82, 280 103, 280 113 C 280 122, 273 129, 264 129 C 255 129, 248 122, 248 113 C 248 103, 264 82, 264 82 Z"
            fill="#78C8F5"
          />
          <path
            d="M 271 112 C 271 117, 268 121, 264 122"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </motion.g>
      )}
    </svg>
  );
};

/**
 * Compact super-cute Crocodile head icon used in notification pills, app icon badges, and radial loader
 */
export const CrocodileFaceIcon: React.FC<{ className?: string; bg?: string }> = ({
  className = 'w-12 h-12',
  bg = '#D8F5E5',
}) => (
  <svg viewBox="0 0 80 80" className={className}>
    <rect x="0" y="0" width="80" height="80" rx="22" fill={bg} />
    {/* Cute simplified croc head */}
    <path
      d="M 16 44 C 16 26, 26 20, 34 25 C 40 18, 52 20, 54 30 C 62 31, 68 37, 67 45 C 66 56, 54 62, 39 62 C 24 62, 16 55, 16 44 Z"
      fill="#5DB986"
    />
    <path
      d="M 22 48 C 26 57, 56 59, 64 47 C 60 59, 48 63, 38 63 C 26 63, 21 56, 22 48 Z"
      fill="#C9F0D6"
    />
    {/* Eyes */}
    <circle cx="31" cy="34" r="3.8" fill="#3B2B24" />
    <circle cx="30" cy="32.8" r="1.3" fill="#FFFFFF" />
    <circle cx="46" cy="33" r="3.8" fill="#3B2B24" />
    <circle cx="45" cy="31.8" r="1.3" fill="#FFFFFF" />
    {/* Blush */}
    <ellipse cx="25" cy="42" rx="4" ry="2.2" fill="#F47B6A" />
    <ellipse cx="52" cy="40" rx="3.4" ry="2" fill="#F47B6A" />
    {/* Nostrils */}
    <circle cx="57" cy="40" r="1.5" fill="#2E4A3B" />
    <circle cx="62" cy="40" r="1.4" fill="#2E4A3B" />
    {/* Smile */}
    <path d="M 30 46 Q 45 53 60 46" fill="none" stroke="#2D4A3B" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);
