import React, { useEffect, useState } from 'react';

/**
 * Shared requestAnimationFrame clock supporting pause & slow-motion speed control
 * so every single motion curve is buttery 60fps and frame-accurate.
 */
function useAnimationTime(playing: boolean, speed: number): number {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!playing) return;
    let rafId = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setElapsed((prev) => prev + dt * speed);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [playing, speed]);

  return elapsed;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export interface PrecisionAnimProps {
  playing?: boolean;
  speed?: number;
  className?: string;
  showBackground?: boolean;
}

/* ============================================================================
 * ANIMATION 1: 鳄鱼坐着，从一杯水中啜饮
 * - Curved translucent straw locked to the crocodile's mouth & cup water.
 * - Sucked water stream & droplets travel 100% strictly INSIDE the exact same
 *   straw centerline path from the cup water straight up into the mouth!
 * ============================================================================ */
export const CrocodileSittingSipAnimation: React.FC<PrecisionAnimProps> = ({
  playing = true,
  speed = 1,
  className = 'w-full h-full',
  showBackground = true,
}) => {
  const t = useAnimationTime(playing, speed);

  // 2.6-second seamless loop: sip (0..0.58) -> delighted pause & sparkle cheer (0.50..0.88)
  const cycle = (t % 2.6) / 2.6;
  const sipIntensity = cycle < 0.58 ? Math.sin((cycle / 0.58) * Math.PI) : 0;
  const cheerIntensity =
    cycle >= 0.45 && cycle <= 0.88
      ? Math.sin(((cycle - 0.45) / 0.43) * Math.PI)
      : 0;

  // Head subtle tilt & gentle breathing bob
  const headTilt = Math.sin(t * 2.4) * 3.2 + sipIntensity * 2.0;
  const bodyBob = Math.sin(t * 2.4) * 2.0 - sipIntensity * 1.6;
  const cheekScale = 1 + sipIntensity * 0.14;
  const pawLift = -cheerIntensity * 14 + Math.sin(t * 3.2) * 3;
  const pawRotate = -cheerIntensity * 14 + Math.sin(t * 3.2) * 4;
  const tailWag = Math.sin(t * 3.1) * 6;

  // Compute exact transformed world position of the crocodile's mouth (192, 138)
  // after head rotation around (148, 130) and bodyBob translation:
  const rad = (headTilt * Math.PI) / 180;
  const dx = 192 - 148;
  const dy = 138 - 130;
  const mouthX = 148 + dx * Math.cos(rad) - dy * Math.sin(rad);
  const mouthY = 130 + dx * Math.sin(rad) + dy * Math.cos(rad) + bodyBob;

  // Cup liquid dips gently during sip and waves continuously
  const cupWaterY = 205 + sipIntensity * 11;
  const wavePhase = t * (4.2 + sipIntensity * 3.5);

  const buildCupWave = (yBase: number, amp: number, offset: number) => {
    let d = `M 192 268 L 192 ${yBase}`;
    for (let x = 192; x <= 264; x += 8) {
      const y = yBase + Math.sin(x * 0.08 + wavePhase + offset) * amp;
      d += ` L ${x} ${y.toFixed(1)}`;
    }
    d += ' L 264 268 Z';
    return d;
  };

  // EXACT straw centerline geometry:
  // Segment A (straight inside cup): (226, 232) -> (226, 192)
  // Segment B (smooth quadratic bend above cup to mouth): P0=(226,192), P1=(226,154), P2=(mouthX, mouthY)
  const strawPath = `M 226 232 L 226 192 Q 226 154 ${mouthX.toFixed(1)} ${mouthY.toFixed(1)}`;

  // Exact parametric point along the straw centerline (0 = submerged in cup, 1 = enters mouth)
  const sampleStraw = (s: number) => {
    const split = 0.36; // 36% straight vertical inside cup, 64% curved upper straw
    if (s <= split) {
      const f = s / split;
      return { x: 226, y: lerp(232, 192, f) };
    }
    const f = (s - split) / (1 - split);
    const inv = 1 - f;
    return {
      x: inv * inv * 226 + 2 * inv * f * 226 + f * f * mouthX,
      y: inv * inv * 192 + 2 * inv * f * 154 + f * f * mouthY,
    };
  };

  // Water droplets/slugs sucked strictly INSIDE the straw lumen from cup -> mouth
  const strawDroplets = [0, 0.25, 0.5, 0.75].map((off) => {
    const p = (t * 1.35 + off) % 1;
    const pt = sampleStraw(p);
    // Fade in gently near bottom of straw and vanish right as it enters the mouth
    const edgeFade = smoothstep(0.05, 0.18, p) * (1 - smoothstep(0.88, 1.0, p));
    const opacity = sipIntensity > 0.05 ? edgeFade * (0.55 + sipIntensity * 0.45) : 0;
    return { x: pt.x, y: pt.y, opacity };
  });

  // Animated continuous suction flow dash offset inside the straw tube
  const dashOffset = -(t * 78);

  return (
    <svg viewBox="0 0 320 290" preserveAspectRatio="xMidYMid slice" className={`overflow-hidden ${className}`}>
      <defs>
        <clipPath id="sip-cup-clip">
          <path d="M 198 186 L 256 186 L 250 258 C 249 263, 245 266, 240 266 L 214 266 C 209 266, 205 263, 204 258 Z" />
        </clipPath>
      </defs>

      {showBackground && (
        <g>
          <rect x="0" y="0" width="320" height="290" fill="#D5F4FE" />
          <g fill="#FFFFFF" opacity={0.35}>
            <polygon points="180,0 228,0 130,260 82,260" />
            <polygon points="246,0 274,0 176,260 148,260" />
          </g>
          <path d="M 0 238 Q 85 212 175 234 Q 250 214 320 230 L 320 290 L 0 290 Z" fill="#82E699" />
          <path d="M 0 256 Q 110 242 220 258 Q 275 248 320 256 L 320 290 L 0 290 Z" fill="#46D276" />
        </g>
      )}

      {/* Ground shadows */}
      <ellipse cx="144" cy="264" rx="76" ry="10" fill="#239652" opacity={showBackground ? 0.25 : 0.14} />
      <ellipse cx="227" cy="266" rx="28" ry="6" fill="#239652" opacity={showBackground ? 0.25 : 0.14} />

      {/* Animated Sitting Crocodile */}
      <g transform={`translate(0, ${bodyBob.toFixed(2)})`}>
        {/* Wagging curved tail */}
        <g transform={`rotate(${tailWag.toFixed(2)} 105 235)`}>
          <path
            d="M 108 214 C 76 218, 52 212, 34 198 C 28 193, 22 200, 28 210 C 44 236, 76 254, 114 252 Z"
            fill="#5DB986"
          />
          <path d="M 48 206 C 46 193, 58 191, 64 205 Z" fill="#2E6F4E" />
          <path d="M 70 214 C 71 200, 84 199, 88 214 Z" fill="#2E6F4E" />
        </g>

        {/* Dorsal rounded scales */}
        <g fill="#2E6F4E">
          <path d="M 98 112 C 83 114, 81 132, 96 136 Z" />
          <path d="M 94 138 C 78 142, 77 160, 93 164 Z" />
          <path d="M 92 166 C 76 172, 77 190, 94 194 Z" />
          <path d="M 94 194 C 80 202, 83 218, 99 220 Z" />
        </g>

        {/* Seated chubby torso */}
        <path
          d="M 98 118 C 90 156, 88 204, 102 238 C 112 258, 174 260, 192 238 C 204 218, 200 176, 186 144 Z"
          fill="#5DB986"
        />

        {/* Pale mint striped oval belly */}
        <ellipse cx="150" cy="204" rx="34" ry="42" fill="#D9F3E1" />
        <g stroke="#AEE2BF" strokeWidth="3.8" strokeLinecap="round">
          <line x1="124" y1="184" x2="176" y2="184" />
          <line x1="120" y1="200" x2="180" y2="200" />
          <line x1="122" y1="216" x2="178" y2="216" />
          <line x1="129" y1="231" x2="171" y2="231" />
        </g>

        {/* Seated hind feet */}
        <g>
          <ellipse cx="176" cy="252" rx="22" ry="13" fill="#54846B" />
          <ellipse cx="187" cy="252" rx="10" ry="8" fill="#89C9A5" />
          <ellipse cx="118" cy="254" rx="24" ry="14" fill="#5DB986" />
          <ellipse cx="131" cy="254" rx="11" ry="8.5" fill="#A9E2BE" />
        </g>

        {/* Right arm resting near cup */}
        <path
          d="M 180 176 C 194 182, 204 192, 206 204 C 207 212, 198 216, 192 210 C 185 204, 178 196, 174 188 Z"
          fill="#54846B"
        />

        {/* Raised cheering left paw + 3 white sparkle ticks */}
        <g transform={`translate(0, ${pawLift.toFixed(1)}) rotate(${pawRotate.toFixed(1)} 104 176)`}>
          <path
            d="M 102 184 C 84 172, 74 152, 74 134 C 74 126, 81 124, 84 130 C 86 121, 93 121, 94 129 C 98 122, 105 125, 103 134 C 107 132, 111 138, 106 146 C 106 160, 110 172, 114 180 Z"
            fill="#54846B"
          />
          {cheerIntensity > 0.15 && (
            <g stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity={cheerIntensity}>
              <line x1="60" y1="122" x2="50" y2="116" />
              <line x1="78" y1="106" x2="76" y2="95" />
              <line x1="100" y1="112" x2="108" y2="103" />
            </g>
          )}
        </g>

        {/* Expressive Tilting Head */}
        <g transform={`rotate(${headTilt.toFixed(2)} 148 130)`}>
          <path
            d="M 102 98 C 102 74, 128 66, 142 78 C 155 64, 182 70, 184 94 C 186 98, 194 102, 206 105 C 222 109, 224 126, 214 138 C 202 152, 174 156, 146 154 C 116 152, 98 134, 102 98 Z"
            fill="#5DB986"
          />
          <path
            d="M 118 134 C 128 148, 186 152, 212 136 C 204 152, 172 158, 144 156 C 122 154, 115 144, 118 134 Z"
            fill="#BCE9CA"
          />

          {/* Blissful closed happy squinting eyes (^ ^) */}
          <g stroke="#3A2C26" strokeWidth="3.8" strokeLinecap="round" fill="none">
            <path d="M 126 104 Q 134 95 142 104" />
            <path d="M 162 101 Q 170 92 178 101" />
          </g>

          {/* Coral rosy cheeks */}
          <ellipse cx="119" cy="118" rx={8.5 * cheekScale} ry={4.6 * cheekScale} fill="#F47B6A" />
          <ellipse cx="181" cy="113" rx={7.2 * cheekScale} ry={4.0 * cheekScale} fill="#F47B6A" />

          {/* Nostrils */}
          <circle cx="201" cy="115" r="2.8" fill="#2D4A3B" />
          <circle cx="211" cy="116" r="2.5" fill="#2D4A3B" />

          {/* Pursed sipping mouth */}
          <path
            d="M 152 131 Q 172 138 192 138"
            fill="none"
            stroke="#2D4A3B"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <circle cx="192" cy="138" r={4 + sipIntensity * 1.1} fill="#2D4A3B" />
        </g>
      </g>

      {/* Translucent Straw Tube + Strictly Internal Sucked Water Stream & Droplets */}
      <g>
        {/* Outer straw wall */}
        <path
          d={strawPath}
          fill="none"
          stroke="#93DCF9"
          strokeWidth="9.5"
          strokeLinecap="round"
          opacity={0.7}
        />
        {/* Inner hollow straw channel */}
        <path
          d={strawPath}
          fill="none"
          stroke="#E0F7FE"
          strokeWidth="5.8"
          strokeLinecap="round"
        />
        {/* Flowing sucked liquid slugs travelling UP strictly inside the straw */}
        {sipIntensity > 0.04 && (
          <path
            d={strawPath}
            fill="none"
            stroke="#00BCEB"
            strokeWidth="4.6"
            strokeLinecap="round"
            strokeDasharray="11 16"
            strokeDashoffset={dashOffset}
            opacity={0.45 + sipIntensity * 0.55}
          />
        )}
        {/* Bright internal water droplets strictly centered on sampleStraw(p) */}
        {strawDroplets.map((b, i) => (
          <circle key={i} cx={b.x} cy={b.y} r="2.2" fill="#0095D9" opacity={b.opacity} />
        ))}
        {/* Gloss highlight along straw edge */}
        <path
          d={strawPath}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity={0.65}
        />
      </g>

      {/* Cute Sloshing Cup of Water */}
      <g>
        <path
          d="M 198 186 L 256 186 L 250 258 C 249 263, 245 266, 240 266 L 214 266 C 209 266, 205 263, 204 258 Z"
          fill="#FFFFFF"
          fillOpacity={0.72}
          stroke="#BAE6FD"
          strokeWidth="2.5"
        />
        <g clipPath="url(#sip-cup-clip)">
          <path d={buildCupWave(cupWaterY - 2, 2.5 + sipIntensity * 2, 2)} fill="#67E8F9" opacity={0.8} />
          <path d={buildCupWave(cupWaterY, 2.8 + sipIntensity * 2.4, 0)} fill="#00BCEB" />
          <circle cx="215" cy={246 - ((t * 28) % 34)} r="2.2" fill="#FFFFFF" opacity={0.6} />
          <circle cx="238" cy={252 - ((t * 22 + 16) % 34)} r="1.8" fill="#FFFFFF" opacity={0.55} />
        </g>
        <line x1="208" y1="196" x2="211" y2="252" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity={0.65} />
      </g>
    </svg>
  );
};

/* ============================================================================
 * ANIMATION 2: 鳄鱼跳跃（严格跟随参考视频 00:23 羊驼动作）
 * - Completely concealed behind foreground bushes before & after the leap
 *   (ZERO head peeking out at rest — matching reference 00:22.2 & 00:24.4!).
 * - Bursts straight up out of bushes -> 00:23 joyful 4-limb splayed starfish
 *   apex pose with fluttering green leaves -> plunges completely back behind bushes!
 * ============================================================================ */
export const CrocodileJumpAnimation: React.FC<PrecisionAnimProps> = ({
  playing = true,
  speed = 1,
  className = 'w-full h-full',
  showBackground = true,
}) => {
  const t = useAnimationTime(playing, speed);

  // 2.3s cycle:
  // 0.00 - 0.16: Completely hidden behind bushes (clean meadow!)
  // 0.16 - 0.84: Spring out -> 00:23 starfish apex -> plunge completely back behind bushes
  // 0.84 - 1.00: Completely hidden behind bushes again
  const u = (t % 2.3) / 2.3;

  const isAirborne = u >= 0.16 && u <= 0.84;
  let jumpProgress = 0;
  if (isAirborne) {
    const norm = (u - 0.16) / 0.68; // 0..1
    jumpProgress = Math.pow(Math.sin(norm * Math.PI), 0.72);
  }

  // Deep hidden resting Y (posY = 205 -> head top is at 128 + 205 - 56 = 277, completely below bush ridge ~222!)
  const driftX = isAirborne ? lerp(-16, 18, (u - 0.16) / 0.68) : -16;
  const posY = lerp(205, 6, jumpProgress);

  let bodyTilt = 0;
  if (u >= 0.16 && u < 0.40) {
    bodyTilt = lerp(14, -4, smoothstep(0.16, 0.40, u));
  } else if (u >= 0.40 && u < 0.66) {
    bodyTilt = lerp(-4, -10, smoothstep(0.40, 0.66, u));
  } else if (u >= 0.66 && u <= 0.84) {
    bodyTilt = lerp(-10, 8, smoothstep(0.66, 0.84, u));
  }

  // Exact limb splay factor (tucked on launch -> wide 4-limb starfish split at 00:23 apex)
  const splay = smoothstep(0.24, 0.44, u) * (1 - smoothstep(0.76, 0.85, u));
  const apexFlutter = splay * Math.sin(t * 14) * 5;

  const frontFarLegAngle = lerp(28, -52, splay) + apexFlutter;
  const frontNearLegAngle = lerp(18, -34, splay) - apexFlutter * 0.7;
  const backFarLegAngle = lerp(-20, 56, splay) - apexFlutter;
  const backNearLegAngle = lerp(-12, 40, splay) + apexFlutter * 0.7;
  const tailStretchAngle = lerp(16, -18, splay) + Math.sin(t * 10) * 4;

  // Fluttering green meadow leaves kicked up on takeoff (u~0.20) and landing (u~0.76)
  const leafSeeds = [
    { bx: 118, dx: -44, dy: -58, delay: 0.20, rot: -140 },
    { bx: 152, dx: 12, dy: -68, delay: 0.22, rot: 110 },
    { bx: 192, dx: 48, dy: -50, delay: 0.24, rot: 170 },
    { bx: 135, dx: -32, dy: -42, delay: 0.75, rot: -120 },
    { bx: 185, dx: 36, dy: -45, delay: 0.77, rot: 145 },
  ];

  return (
    <svg viewBox="0 0 320 290" preserveAspectRatio="xMidYMid slice" className={`overflow-hidden ${className}`}>
      <defs>
        {/* Strictly clip leaping crocodile above the foreground bush line so ZERO pixels can ever leak below grass */}
        <clipPath id="croc-jump-bush-clip">
          <path d="M -20 -40 L 340 -40 L 340 242 Q 278 218 228 242 Q 160 210 92 244 Q 35 214 -20 250 Z" />
        </clipPath>
      </defs>

      {showBackground && (
        <g>
          <rect x="-20" y="-40" width="360" height="390" fill="#CEF2FE" />
          <g fill="#FFFFFF" opacity={0.35}>
            <polygon points="184,-20 232,-20 132,260 84,260" />
            <polygon points="248,-20 276,-20 176,260 148,260" />
          </g>
          <g fill="#A8E1F8" opacity={0.72}>
            <rect x="14" y="160" width="22" height="100" rx="3" />
            <rect x="44" y="136" width="12" height="120" rx="2" />
            <circle cx="50" cy="134" r="7" />
            <line x1="50" y1="116" x2="50" y2="130" stroke="#A8E1F8" strokeWidth="3" />
            <rect x="74" y="166" width="28" height="90" rx="3" />
            <rect x="132" y="148" width="26" height="108" rx="3" />
            <rect x="166" y="158" width="32" height="98" rx="3" />
            <rect x="214" y="172" width="24" height="84" rx="3" />
            <rect x="260" y="144" width="28" height="112" rx="3" />
          </g>
          <path d="M -20 232 Q 75 196 158 226 Q 235 194 340 222 L 340 350 L -20 350 Z" fill="#63DF82" />
        </g>
      )}

      {/* ==================== LEAPING CROCODILE (CLIPPED ABOVE BUSHES, 100% HIDDEN AT REST) ==================== */}
      {isAirborne && (
        <g clipPath={showBackground ? 'url(#croc-jump-bush-clip)' : undefined}>
          <g
            transform={`translate(${(160 + driftX).toFixed(1)}, ${(128 + posY).toFixed(1)}) rotate(${bodyTilt.toFixed(1)})`}
          >
          {/* Far back leg */}
          <g transform={`translate(-34, 24) rotate(${backFarLegAngle.toFixed(1)})`}>
            <path d="M -6 -6 L -14 34 C -15 41, -6 45, 0 40 L 10 8 Z" fill="#4C7D63" />
            <ellipse cx="-8" cy="39" rx="9" ry="5" fill="#2E5440" />
          </g>

          {/* Far front leg */}
          <g transform={`translate(34, 20) rotate(${frontFarLegAngle.toFixed(1)})`}>
            <path d="M -6 -6 L 12 34 C 15 41, 6 45, 0 40 L -10 8 Z" fill="#4C7D63" />
            <ellipse cx="7" cy="39" rx="9" ry="5" fill="#2E5440" />
          </g>

          {/* Outstretched wagging tail */}
          <g transform={`translate(-46, 10) rotate(${tailStretchAngle.toFixed(1)})`}>
            <path d="M 6 -12 C -20 -12, -42 -4, -56 8 C -38 18, -14 20, 8 14 Z" fill="#5DB986" />
            <path d="M -36 1 C -33 -10, -22 -10, -19 -2 Z" fill="#2E6F4E" />
            <path d="M -16 -6 C -11 -17, 0 -17, 3 -7 Z" fill="#2E6F4E" />
          </g>

          {/* Main leaping torso */}
          <path
            d="M -48 2 C -46 -22, -16 -30, 18 -26 C 46 -22, 62 -4, 58 18 C 54 38, 22 44, -10 42 C -36 40, -50 24, -48 2 Z"
            fill="#5DB986"
          />
          <path d="M -32 -22 C -26 -35, -14 -35, -10 -24 Z" fill="#2E6F4E" />
          <path d="M -8 -26 C -2 -39, 10 -39, 14 -26 Z" fill="#2E6F4E" />

          {/* Mint striped belly */}
          <path d="M -30 24 C -8 38, 28 38, 46 22 C 36 40, -6 44, -30 24 Z" fill="#D9F3E1" />
          <g stroke="#AEE2BF" strokeWidth="3" strokeLinecap="round">
            <line x1="-12" y1="30" x2="-8" y2="38" />
            <line x1="6" y1="32" x2="8" y2="40" />
            <line x1="24" y1="30" x2="22" y2="38" />
          </g>

          {/* Near back leg */}
          <g transform={`translate(-22, 28) rotate(${backNearLegAngle.toFixed(1)})`}>
            <path d="M -8 -6 L -12 36 C -12 43, -2 46, 3 40 L 10 6 Z" fill="#5DB986" />
            <ellipse cx="-6" cy="40" rx="9" ry="5" fill="#3B6E53" />
          </g>

          {/* Near front leg */}
          <g transform={`translate(22, 26) rotate(${frontNearLegAngle.toFixed(1)})`}>
            <path d="M -8 -6 L 10 36 C 12 43, 2 46, -3 40 L -10 6 Z" fill="#5DB986" />
            <ellipse cx="5" cy="40" rx="9" ry="5" fill="#3B6E53" />
          </g>

          {/* Joyous leaping head */}
          <g transform="translate(26, -34)">
            <path
              d="M -26 10 C -28 -14, -4 -22, 10 -10 C 22 -22, 46 -16, 48 6 C 58 8, 70 15, 68 27 C 66 40, 44 48, 18 48 C -10 48, -26 34, -26 10 Z"
              fill="#5DB986"
            />
            <path
              d="M -12 30 C 4 44, 48 44, 65 29 C 56 44, 30 50, 8 48 C -8 46, -15 38, -12 30 Z"
              fill="#BCE9CA"
            />
            <g stroke="#3A2C26" strokeWidth="3.5" strokeLinecap="round" fill="none">
              <path d="M -4 10 Q 3 2 10 10" />
              <path d="M 24 8 Q 31 0 38 8" />
            </g>
            <ellipse cx="-9" cy="20" rx="6.5" ry="3.6" fill="#F47B6A" />
            <ellipse cx="42" cy="18" rx="5.5" ry="3.2" fill="#F47B6A" />
            <circle cx="53" cy="18" r="2.4" fill="#2D4A3B" />
            <circle cx="61" cy="18" r="2.2" fill="#2D4A3B" />
            <path d="M 8 31 C 8 36, 15 36, 15 31 Z" fill="#FFFFFF" />
            <path d="M 38 32 C 38 37, 45 37, 45 32 Z" fill="#FFFFFF" />
            <path d="M 0 25 C 12 36, 48 36, 64 25" fill="none" stroke="#2D4A3B" strokeWidth="3" strokeLinecap="round" />
          </g>
        </g>
        </g>
      )}

      {/* Fluttering green leaves kicked up from bushes */}
      {leafSeeds.map((leaf, i) => {
        const age = u - leaf.delay;
        if (age < 0 || age > 0.30) return null;
        const p = age / 0.30;
        const lx = leaf.bx + leaf.dx * p;
        const ly = 236 + leaf.dy * Math.sin(p * Math.PI) + p * 18;
        const op = Math.sin(p * Math.PI);
        return (
          <ellipse
            key={i}
            cx={lx}
            cy={ly}
            rx="5.5"
            ry="3"
            fill={i % 2 === 0 ? '#4ADE80' : '#86EFAC'}
            opacity={op}
            transform={`rotate(${(leaf.rot * p).toFixed(1)} ${lx.toFixed(1)} ${ly.toFixed(1)})`}
          />
        );
      })}

      {/* Lush Foreground Bushes extended well past viewBox bottom to seal 100% */}
      {showBackground && (
        <g>
          <path
            d="M -20 248 Q 35 210 92 240 Q 160 206 228 238 Q 278 214 340 238 L 340 350 L -20 350 Z"
            fill="#24C562"
          />
          <path
            d="M -20 266 Q 75 240 160 262 Q 245 242 340 264 L 340 350 L -20 350 Z"
            fill="#16AE52"
          />
        </g>
      )}
    </svg>
  );
};

/* ============================================================================
 * ANIMATION 3: 鳄鱼从左向右游，然后从右向左游（手绘 7 帧序列图 + 00:29 节奏）
 * Uses our custom hand-illustrated transparent sprite strip (/sprites/croc-swim-strip.png)
 * derived directly from the user's Waterllama-style crocodile with stroke-and-glide
 * surge physics, subtle pitch oscillation, trailing bubbles, and seamless L->R / R->L flip!
 * ============================================================================ */
export const CrocodileSwimAnimation: React.FC<PrecisionAnimProps> = ({
  playing = true,
  speed = 1,
  className = 'w-full h-full',
  showBackground = true,
}) => {
  const t = useAnimationTime(playing, speed);

  const passDuration = 5.4;
  const totalDuration = passDuration * 2;
  const cycleT = t % totalDuration;
  const goingRight = cycleT < passDuration;
  const passTime = goingRight ? cycleT : cycleT - passDuration;
  const passFrac = passTime / passDuration;

  // Hand-drawn 7-frame stroke cycle with brief joyful hold on Frame 2 (wide-open 00:29 spread!)
  const strokePeriod = 1.25;
  const strokePhase = (passTime % strokePeriod) / strokePeriod;
  const strokeCount = Math.floor(passTime / strokePeriod);
  const frameSequence = [0, 1, 2, 2, 3, 4, 5, 6];
  const frameIdx = frameSequence[Math.floor(strokePhase * frameSequence.length) % frameSequence.length];

  // Natural stroke-and-glide forward velocity surge
  const surgeInStroke =
    strokePhase < 0.25
      ? strokePhase * 0.68
      : strokePhase < 0.65
      ? 0.17 + ((strokePhase - 0.25) / 0.4) * 0.56
      : 0.73 + ((strokePhase - 0.65) / 0.35) * 0.27;
  const smoothPass = clamp(
    (strokeCount + surgeInStroke) / (passDuration / strokePeriod),
    0,
    1
  );

  // Percentage coordinates inside the container (0..100%)
  const leftPct = goingRight ? lerp(-28, 128, smoothPass) : lerp(128, -28, smoothPass);
  const topPct = 49 + Math.sin(passFrac * Math.PI) * 7 + Math.sin(strokePhase * Math.PI * 2 - 0.8) * 4.5;
  const bodyPitch = 4.5 + Math.sin(strokePhase * Math.PI * 2 - 1.1) * 4.5;

  const trailBubbles = [0, 0.28, 0.56, 0.82].map((off, idx) => {
    const p = (t * 0.85 + off) % 1;
    const dir = goingRight ? -1 : 1;
    const bx = leftPct + dir * (16 + p * 12);
    const by = topPct + (idx % 2 === 0 ? -4 : 4) - p * 8;
    return { x: bx, y: by, r: 2.2 + (idx % 3) * 1.1, op: Math.sin(p * Math.PI) * 0.72 };
  });

  const cubes = [
    { x: 24, y: 128, s: 0.75, phase: 0 },
    { x: 294, y: 136, s: 0.85, phase: 2.2 },
    { x: 158, y: 162, s: 0.55, phase: 4.1 },
  ];

  return (
    <div className={`relative overflow-hidden select-none ${className}`}>
      {/* Background Cyan Ocean, Floating Ice Cubes & Trailing Water Bubbles */}
      <svg
        viewBox="0 0 320 190"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        {showBackground && (
          <g>
            <rect x="-20" y="-20" width="360" height="230" fill="#00BCEB" />
            {cubes.map((c, i) => {
              const cy = c.y + Math.sin(t * 0.9 + c.phase) * 8;
              const rot = Math.sin(t * 0.6 + c.phase) * 12;
              return (
                <g
                  key={i}
                  transform={`translate(${c.x}, ${cy.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${c.s})`}
                  opacity={0.22}
                >
                  <polygon
                    points="0,-30 26,-15 26,15 0,30 -26,15 -26,-15"
                    fill="#FFFFFF"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <polyline points="-26,-15 0,0 26,-15" fill="none" stroke="#FFFFFF" strokeWidth="1.5" />
                  <line x1="0" y1="0" x2="0" y2="30" stroke="#FFFFFF" strokeWidth="1.5" />
                </g>
              );
            })}
            {[56, 132, 218, 276].map((x, i) => {
              const y = 190 - ((t * 24 + i * 48) % 200);
              return <circle key={i} cx={x} cy={y} r={2 + (i % 2)} fill="#FFFFFF" opacity={0.3} />;
            })}
          </g>
        )}

        {/* Delicate trailing bubbles behind the swimming crocodile */}
        {trailBubbles.map((b, i) => (
          <circle
            key={i}
            cx={(b.x / 100) * 320}
            cy={(b.y / 100) * 190}
            r={b.r}
            fill="#FFFFFF"
            opacity={b.op}
          />
        ))}
      </svg>

      {/* Hand-Illustrated 7-Frame Transparent Crocodile Sprite */}
      <div
        style={{
          position: 'absolute',
          left: `${leftPct.toFixed(2)}%`,
          top: `${topPct.toFixed(2)}%`,
          width: '146px',
          height: '97px',
          transform: `translate(-50%, -50%) scaleX(${goingRight ? 1 : -1}) rotate(${bodyPitch.toFixed(2)}deg)`,
          backgroundImage: 'url(/sprites/croc-swim-strip.png)',
          backgroundRepeat: 'no-repeat',
          backgroundSize: '700% 100%',
          backgroundPosition: `${(frameIdx / 6) * 100}% 0%`,
          willChange: 'transform, left, top, background-position',
        }}
        className="pointer-events-none"
      />
    </div>
  );
};
