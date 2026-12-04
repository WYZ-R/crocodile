import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChallengeItem, Language } from '../../types';
import { CrocodileCharacter, CrocodileFaceIcon } from './CrocodileArt';

/**
 * 00:00 — Animated waving/high-five cyan hands with sparkle rays
 */
export const HighFiveHands: React.FC = () => (
  <svg viewBox="0 0 96 64" className="w-20 h-14 mx-auto overflow-visible">
    {/* Sparkle rays pulsing above */}
    <motion.g
      stroke="#55CEF2"
      strokeWidth="3.2"
      strokeLinecap="round"
      animate={{ opacity: [0.35, 1, 0.35], y: [2, -2, 2] }}
      transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
    >
      <line x1="48" y1="4" x2="48" y2="12" />
      <line x1="33" y1="8" x2="37" y2="15" />
      <line x1="63" y1="8" x2="59" y2="15" />
    </motion.g>

    {/* Left waving hand */}
    <motion.g
      animate={{ rotate: [-6, 4, -6] }}
      transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
      style={{ originX: '34px', originY: '54px' }}
    >
      <path
        d="M 22 44 L 22 25 C 22 22, 26 22, 26 25 L 26 34 L 28 20 C 28 17, 32 17, 32 20 L 32 33 L 34 19 C 34 16, 38 16, 38 19 L 38 34 L 40 24 C 40 21, 44 21, 44 24 L 44 43 C 44 52, 38 56, 32 56 C 25 56, 22 50, 22 44 Z"
        fill="#22B6E6"
      />
      <rect x="23" y="47" width="20" height="5" rx="2.5" fill="#1E293B" />
    </motion.g>

    {/* Right waving hand */}
    <motion.g
      animate={{ rotate: [6, -4, 6] }}
      transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
      style={{ originX: '62px', originY: '54px' }}
    >
      <path
        d="M 74 44 L 74 25 C 74 22, 70 22, 70 25 L 70 34 L 68 20 C 68 17, 64 17, 64 20 L 64 33 L 62 19 C 62 16, 58 16, 58 19 L 58 34 L 56 24 C 56 21, 52 21, 52 24 L 52 43 C 52 52, 58 56, 64 56 C 71 56, 74 50, 74 44 Z"
        fill="#22B6E6"
      />
      <rect x="53" y="47" width="20" height="5" rx="2.5" fill="#1E293B" />
    </motion.g>
  </svg>
);

/**
 * 00:00 - 00:04 — Smooth horizontal character parade marquee featuring Crocodiles & companions
 */
export const WelcomeParade: React.FC = () => {
  const items: Array<{ id: string; render: () => React.ReactNode }> = [
    {
      id: 'croc-classic',
      render: () => <CrocodileCharacter variant="classic" showDroplet className="w-60 h-60" />,
    },
    {
      id: 'croc-shades',
      render: () => <CrocodileCharacter variant="sunglasses" className="w-60 h-60" />,
    },
    {
      id: 'croc-surf',
      render: () => <CrocodileCharacter variant="surfboard" className="w-60 h-60" />,
    },
    {
      id: 'croc-party',
      render: () => <CrocodileCharacter variant="party" showDroplet className="w-60 h-60" />,
    },
    {
      id: 'croc-astro',
      render: () => <CrocodileCharacter variant="astronaut" className="w-60 h-60" />,
    },
    {
      id: 'croc-zen',
      render: () => <CrocodileCharacter variant="zen" showDroplet className="w-60 h-60" />,
    },
  ];

  return (
    <div className="w-full overflow-hidden py-2 relative">
      <div className="flex w-max animate-marquee items-center">
        {[...items, ...items].map((item, idx) => (
          <motion.div
            key={`${item.id}-${idx}`}
            animate={{ y: [0, -10, 0] }}
            transition={{
              duration: 2.6,
              delay: (idx % 6) * 0.35,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="w-72 flex-shrink-0 flex items-center justify-center px-3"
          >
            {item.render()}
          </motion.div>
        ))}
      </div>
    </div>
  );
};

/**
 * 00:18 - 00:25 — Smart Reminders animated meadow card with cycling iOS banner & Crocodile animations
 */
export const SmartReminderScene: React.FC<{ lang: Language }> = ({ lang }) => {
  const scenes = [
    {
      time: '14:46',
      textZh: '水可以减轻压力',
      textEn: 'Water helps reduce stress',
      mode: 'leap' as const,
    },
    {
      time: '20:30',
      textZh: '还剩1杯。你可以做到！',
      textEn: 'Just 1 cup left. You got this!',
      mode: 'straw' as const,
    },
    {
      time: '09:15',
      textZh: '该喝水了！',
      textEn: 'Time for a refreshing sip!',
      mode: 'trot' as const,
    },
  ];

  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIdx((prev) => (prev + 1) % scenes.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, []);

  const current = scenes[idx];

  return (
    <div className="relative w-full max-w-[318px] mx-auto">
      <div className="relative h-[300px] rounded-[30px] overflow-hidden bg-gradient-to-b from-[#BCEBFB] via-[#D9F4FE] to-[#A6EBFC] shadow-sm">
        {/* Diagonal crisp sky sunbeams */}
        <svg viewBox="0 0 320 300" className="absolute inset-0 w-full h-full">
          <g fill="#FFFFFF" opacity={0.35}>
            <polygon points="180,0 225,0 130,240 85,240" />
            <polygon points="245,0 272,0 178,240 152,240" />
          </g>

          {/* Soft pastel city skyline silhouette */}
          <g fill="#A3DFF7" opacity={0.7}>
            <rect x="14" y="170" width="22" height="75" rx="3" />
            <rect x="44" y="146" width="12" height="95" rx="2" />
            <circle cx="50" cy="144" r="7" />
            <line x1="50" y1="126" x2="50" y2="140" stroke="#A3DFF7" strokeWidth="3" />
            <rect x="74" y="176" width="28" height="65" rx="3" />
            <rect x="128" y="158" width="26" height="82" rx="3" />
            <rect x="162" y="168" width="32" height="74" rx="3" />
            <rect x="210" y="182" width="24" height="60" rx="3" />
            <rect x="256" y="152" width="28" height="88" rx="3" />
          </g>

          {/* Animated floating little leaves */}
          <motion.ellipse
            cx="110"
            cy="225"
            rx="4"
            ry="2.5"
            fill="#4ADE80"
            animate={{ x: [0, 30, 50], y: [0, -18, 6], rotate: [0, 90, 180] }}
            transition={{ duration: 2.8, repeat: Infinity }}
          />
          <motion.ellipse
            cx="215"
            cy="220"
            rx="4.5"
            ry="2.5"
            fill="#86EFAC"
            animate={{ x: [0, -25, -45], y: [0, -14, 10], rotate: [0, -120, -220] }}
            transition={{ duration: 3.1, repeat: Infinity }}
          />

          {/* Layered lush green hills & bushes */}
          <path d="M 0 245 Q 65 205 140 238 Q 220 202 320 232 L 320 300 L 0 300 Z" fill="#63DE82" />
          <path d="M -10 264 Q 40 228 110 258 Q 185 218 265 248 Q 300 232 330 252 L 330 300 L -10 300 Z" fill="#26C663" />
          <path d="M -10 278 Q 85 256 175 276 Q 250 258 330 280 L 330 300 L -10 300 Z" fill="#18B256" />
        </svg>

        {/* Animated Crocodile character performing each reminder scene */}
        <AnimatePresence mode="wait">
          {current.mode === 'leap' && (
            <motion.div
              key="leap"
              initial={{ x: -160, y: 30, rotate: -14, opacity: 0 }}
              animate={{
                x: [-140, 20, 190],
                y: [30, -26, 35],
                rotate: [-12, 4, 14],
                opacity: [0, 1, 1, 0],
              }}
              transition={{ duration: 2.9, ease: 'easeInOut' }}
              className="absolute bottom-6 left-1/2 -translate-x-1/2 w-44 h-44 pointer-events-none"
            >
              <CrocodileCharacter variant="classic" className="w-full h-full" />
            </motion.div>
          )}

          {current.mode === 'straw' && (
            <motion.div
              key="straw"
              initial={{ x: 120, y: 40, opacity: 0 }}
              animate={{ x: 24, y: 12, opacity: 1 }}
              exit={{ x: 130, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 210, damping: 18 }}
              className="absolute -bottom-6 right-1 w-56 h-56 pointer-events-none"
            >
              <CrocodileCharacter variant="straw" className="w-full h-full" />
            </motion.div>
          )}

          {current.mode === 'trot' && (
            <motion.div
              key="trot"
              initial={{ x: -150, opacity: 0 }}
              animate={{
                x: [-140, 10, 175],
                y: [0, -10, 0, -10, 0],
                opacity: [0, 1, 1, 0],
              }}
              transition={{ duration: 2.9, ease: 'linear' }}
              className="absolute bottom-3 left-1/2 -translate-x-1/2 w-44 h-44 pointer-events-none"
            >
              <CrocodileCharacter variant="sunglasses" className="w-full h-full" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Top Floating Frosted iOS Notification Banner */}
        <div className="absolute top-4 left-3.5 right-3.5 z-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={idx}
              initial={{ y: -24, opacity: 0, scale: 0.94 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: -18, opacity: 0, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 360, damping: 26 }}
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl bg-white/85 backdrop-blur-md shadow-md border border-white/60"
            >
              <CrocodileFaceIcon className="w-10 h-10 flex-shrink-0 shadow-xs rounded-xl" />
              <div className="flex-1 min-w-0">
                <p className="text-[14px] font-semibold text-slate-800 leading-snug truncate">
                  {lang === 'zh' ? current.textZh : current.textEn}
                </p>
              </div>
              <span className="text-[12px] font-medium text-slate-400 tabular-nums flex-shrink-0">
                {current.time}
              </span>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Cute little green downward pointer notch at bottom center */}
      <div className="w-5 h-5 bg-[#18B256] rotate-45 mx-auto -mt-2.5 rounded-xs" />
    </div>
  );
};

/**
 * 00:28 - 00:58 — Goal Calculator Ocean Backdrop: drifting translucent geometric ice cubes + swimming Crocodile
 */
export const UnderwaterBackdrop: React.FC = () => {
  const iceCubes = [
    { left: '-28px', top: '22%', size: 84, dur: 11, rot: 22 },
    { right: '-26px', top: '38%', size: 96, dur: 14, rot: -18 },
    { left: '-16px', top: '58%', size: 68, dur: 13, rot: 35 },
    { right: '-20px', top: '72%', size: 78, dur: 12, rot: -28 },
    { left: '14%', top: '84%', size: 54, dur: 10, rot: 14 },
  ];

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Drifting translucent polygonal ice cubes */}
      {iceCubes.map((cube, i) => (
        <motion.svg
          key={i}
          viewBox="0 0 100 100"
          style={{
            position: 'absolute',
            left: cube.left,
            right: cube.right,
            top: cube.top,
            width: cube.size,
            height: cube.size,
          }}
          animate={{
            y: [0, -24, 0],
            rotate: [cube.rot, cube.rot + 16, cube.rot],
          }}
          transition={{
            duration: cube.dur,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <polygon
            points="50,6 90,26 90,74 50,94 10,74 10,26"
            fill="#FFFFFF"
            fillOpacity={0.14}
            stroke="#FFFFFF"
            strokeOpacity={0.18}
            strokeWidth="2"
          />
          <polyline
            points="10,26 50,48 90,26"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.16}
            strokeWidth="2"
          />
          <line x1="50" y1="48" x2="50" y2="94" stroke="#FFFFFF" strokeOpacity={0.14} strokeWidth="2" />
        </motion.svg>
      ))}

      {/* Subtle tiny rising underwater bubbles */}
      {[12, 34, 66, 84].map((leftPct, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full bg-white/25"
          style={{ left: `${leftPct}%`, bottom: '-12px', width: 6 + (i % 3) * 3, height: 6 + (i % 3) * 3 }}
          animate={{ y: [0, -560], opacity: [0, 0.65, 0] }}
          transition={{ duration: 6 + i * 1.4, delay: i * 1.1, repeat: Infinity, ease: 'linear' }}
        />
      ))}

      {/* Swimming Crocodile cruising gracefully across the top ocean zone */}
      <motion.div
        className="absolute top-[52px] w-36 h-18"
        initial={{ x: -170 }}
        animate={{ x: [-170, 420], y: [0, -6, 3, -5, 0] }}
        transition={{
          x: { duration: 11, repeat: Infinity, ease: 'linear' },
          y: { duration: 3.4, repeat: Infinity, ease: 'easeInOut' },
        }}
      >
        <CrocodileCharacter variant="swimming" className="w-full h-full" />
      </motion.div>
    </div>
  );
};

/**
 * 01:03 - 01:10 — Concentric spiral dot-wave loader rippling around CrocodileFaceIcon
 */
export const RadialDotWaveLoader: React.FC<{ activePhase: 0 | 1 | 2 }> = ({ activePhase }) => {
  const rings = [
    { count: 14, radius: 58, baseSize: 6.5 },
    { count: 18, radius: 82, baseSize: 8 },
    { count: 22, radius: 108, baseSize: 9.5 },
  ];

  const paletteByPhase = [
    ['#00C2EE', '#38BDF8', '#7DD3FC'], // Cyan
    ['#2563EB', '#3B82F6', '#60A5FA'], // Blue
    ['#EC4899', '#A855F7', '#38BDF8'], // Pink-violet
  ];
  const colors = paletteByPhase[activePhase];

  return (
    <div className="relative w-64 h-64 mx-auto flex items-center justify-center">
      <svg viewBox="0 0 260 260" className="w-full h-full overflow-visible">
        {rings.map((ring, rIdx) =>
          Array.from({ length: ring.count }).map((_, i) => {
            const angle = (i / ring.count) * Math.PI * 2 + rIdx * 0.25;
            const cx = 130 + Math.cos(angle) * ring.radius;
            const cy = 130 + Math.sin(angle) * ring.radius;
            const color = colors[(rIdx + (i % 2)) % colors.length];
            const delay = (i / ring.count) * 1.1 + rIdx * 0.2;

            return (
              <motion.circle
                key={`${rIdx}-${i}`}
                cx={cx}
                cy={cy}
                r={ring.baseSize * 0.65}
                fill={color}
                style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                animate={{
                  scale: [0.52, 1.15, 0.52],
                  opacity: [0.28, 1, 0.28],
                }}
                transition={{
                  duration: 1.5,
                  delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            );
          })
        )}
      </svg>

      {/* Cute Crocodile face icon centered inside the wave */}
      <motion.div
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute"
      >
        <CrocodileFaceIcon className="w-16 h-16 rounded-2xl shadow-sm" bg="#E5F8EE" />
      </motion.div>
    </div>
  );
};

/**
 * 02:22 - 02:26 — Heart-shaped orbit of golden stars & cute animal heads with falling confetti
 */
export const CelebrationHeartOrbit: React.FC = () => {
  // Parametric heart coordinates centered at (150, 145)
  const points = Array.from({ length: 18 }).map((_, i) => {
    const t = (i / 18) * Math.PI * 2;
    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    return {
      x: 150 + hx * 7.2,
      y: 142 + hy * 7.2,
      isCroc: i % 3 === 0,
      delay: i * 0.045,
    };
  });

  const confetti = Array.from({ length: 28 }).map((_, i) => ({
    x: 20 + ((i * 37) % 260),
    delay: (i % 9) * 0.22,
    color: ['#FFE156', '#FF6B9D', '#4CC9F0', '#5DB986', '#FB923C'][i % 5],
    size: 6 + (i % 4) * 2,
  }));

  return (
    <div className="relative w-[300px] h-[290px] mx-auto">
      <svg viewBox="0 0 300 290" className="w-full h-full overflow-visible">
        {/* Falling celebratory confetti */}
        {confetti.map((c, i) => (
          <motion.rect
            key={`conf-${i}`}
            x={c.x}
            y={-20}
            width={c.size}
            height={c.size * 0.6}
            rx={1.5}
            fill={c.color}
            animate={{
              y: [-10, 290],
              rotate: [0, 360],
              opacity: [0, 1, 1, 0],
            }}
            transition={{
              duration: 2.6 + (i % 4) * 0.4,
              delay: c.delay,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        ))}

        {/* Heart ring of golden stars & miniature crocodile badges */}
        {points.map((pt, i) => (
          <motion.g
            key={i}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 320, damping: 18, delay: pt.delay }}
          >
            {pt.isCroc ? (
              <g transform={`translate(${pt.x - 14}, ${pt.y - 14})`}>
                <circle cx="14" cy="14" r="14" fill="#D8F5E5" />
                <circle cx="14" cy="15" r="10" fill="#5DB986" />
                <circle cx="10.5" cy="13" r="1.8" fill="#3B2B24" />
                <circle cx="17.5" cy="13" r="1.8" fill="#3B2B24" />
                <ellipse cx="8" cy="16.5" rx="2" ry="1.1" fill="#F47B6A" />
                <ellipse cx="20" cy="16.5" rx="2" ry="1.1" fill="#F47B6A" />
                <path d="M 10 18 Q 14 21 18 18" fill="none" stroke="#2D4A3B" strokeWidth="1.5" strokeLinecap="round" />
              </g>
            ) : (
              <motion.polygon
                points="0,-10 3,-3 10,-3 4.5,2 6.5,9 0,5 -6.5,9 -4.5,2 -10,-3 -3,-3"
                transform={`translate(${pt.x}, ${pt.y})`}
                fill="#FFE156"
                animate={{ scale: [1, 1.22, 1] }}
                transition={{ duration: 1.6, delay: i * 0.1, repeat: Infinity }}
              />
            )}
          </motion.g>
        ))}
      </svg>
    </div>
  );
};

/**
 * 01:41 - 01:48 — Code-drawn cute peeking animals for the 9 Healthy 10-Day Challenge cards
 */
export const ChallengeAnimalArt: React.FC<{ type: ChallengeItem['animalType'] }> = ({ type }) => {
  switch (type) {
    case 'monkey':
      return (
        <svg viewBox="0 0 110 100" className="w-28 h-24">
          <circle cx="32" cy="40" r="13" fill="#B66E2E" />
          <circle cx="80" cy="40" r="13" fill="#B66E2E" />
          <ellipse cx="56" cy="56" rx="30" ry="34" fill="#E89A3C" />
          <ellipse cx="56" cy="48" rx="22" ry="18" fill="#FCE3C2" />
          <circle cx="48" cy="42" r="3.2" fill="#2D221B" />
          <circle cx="64" cy="42" r="3.2" fill="#2D221B" />
          <path d="M 50 53 Q 56 58 62 53" fill="none" stroke="#5C3A21" strokeWidth="2.4" strokeLinecap="round" />
          {/* Little crossed arms */}
          <ellipse cx="42" cy="80" rx="14" ry="8" fill="#D98324" />
          <ellipse cx="70" cy="80" rx="14" ry="8" fill="#D98324" />
        </svg>
      );
    case 'dino':
      return (
        <svg viewBox="0 0 110 100" className="w-28 h-24">
          <path d="M 28 96 C 24 62, 34 32, 58 30 C 82 28, 96 42, 92 64 C 88 80, 78 90, 74 96 Z" fill="#82E352" />
          <path d="M 48 64 C 66 64, 86 62, 90 54 C 86 76, 68 82, 48 76 Z" fill="#C9F7A8" />
          {/* Cute baseball cap */}
          <path d="M 38 35 C 42 16, 74 16, 78 34 Z" fill="#8AD8F8" />
          <path d="M 22 34 L 78 34" stroke="#5BC0EE" strokeWidth="6" strokeLinecap="round" />
          <circle cx="60" cy="45" r="3.4" fill="#1E293B" />
          <path d="M 54 60 Q 70 66 86 58" fill="none" stroke="#2D572C" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'cheetah':
      return (
        <svg viewBox="0 0 110 100" className="w-28 h-24">
          <circle cx="36" cy="30" r="10" fill="#FBBF24" />
          <circle cx="76" cy="30" r="10" fill="#FBBF24" />
          <ellipse cx="56" cy="60" rx="30" ry="34" fill="#FBBF24" />
          {/* Pink visor / headband */}
          <rect x="28" y="34" width="56" height="16" rx="8" fill="#F472B6" />
          <circle cx="46" cy="46" r="3.2" fill="#1E293B" />
          <circle cx="66" cy="46" r="3.2" fill="#1E293B" />
          <ellipse cx="56" cy="56" rx="5" ry="3.5" fill="#7C2D12" />
          {/* Spots */}
          <circle cx="34" cy="64" r="3" fill="#B45309" />
          <circle cx="78" cy="68" r="3" fill="#B45309" />
          <circle cx="40" cy="78" r="2.5" fill="#B45309" />
        </svg>
      );
    case 'sloth':
      return (
        <svg viewBox="0 0 110 100" className="w-28 h-24">
          <ellipse cx="58" cy="60" rx="32" ry="34" fill="#FF8C24" />
          <ellipse cx="56" cy="48" rx="24" ry="18" fill="#FFF3E0" />
          <ellipse cx="44" cy="46" rx="8" ry="5.5" fill="#9A4E12" />
          <ellipse cx="68" cy="46" rx="8" ry="5.5" fill="#9A4E12" />
          <circle cx="44" cy="46" r="2.5" fill="#1E293B" />
          <circle cx="68" cy="46" r="2.5" fill="#1E293B" />
          <path d="M 50 56 Q 56 61 62 56" fill="none" stroke="#5C3A21" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'bear':
      return (
        <svg viewBox="0 0 110 100" className="w-28 h-24">
          <circle cx="34" cy="36" r="10" fill="#E2E8F0" />
          <circle cx="78" cy="36" r="10" fill="#E2E8F0" />
          <ellipse cx="56" cy="64" rx="32" ry="34" fill="#F1F5F9" />
          {/* Cute purple bucket hat */}
          <path d="M 32 38 C 36 16, 76 16, 80 38 Z" fill="#A78BFA" />
          <ellipse cx="56" cy="38" rx="30" ry="6" fill="#C4B5FD" />
          <circle cx="46" cy="52" r="3" fill="#1E293B" />
          <circle cx="66" cy="52" r="3" fill="#1E293B" />
          <ellipse cx="56" cy="60" rx="6" ry="4" fill="#334155" />
        </svg>
      );
    default:
      // Cute Crocodile / Puffin / Companion cameo
      return (
        <svg viewBox="0 0 110 100" className="w-28 h-24">
          <ellipse cx="58" cy="62" rx="30" ry="32" fill="#FFFFFF" opacity={0.92} />
          <circle cx="48" cy="48" r="3.4" fill="#1E293B" />
          <circle cx="68" cy="48" r="3.4" fill="#1E293B" />
          <ellipse cx="39" cy="55" rx="4.5" ry="2.5" fill="#F47B6A" />
          <ellipse cx="77" cy="55" rx="4.5" ry="2.5" fill="#F47B6A" />
          <path d="M 48 61 Q 58 68 68 61" fill="none" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 42 28 C 46 14, 70 14, 74 28 Z" fill="#FACC15" />
        </svg>
      );
  }
};

/**
 * 01:39 — Cute animated Tip Card artwork (water bottle with sunshine, stickers & clouds)
 */
export const TipCardArt: React.FC<{ artType: 'bottle' | 'morning' | 'sport' }> = ({ artType }) => (
  <svg viewBox="0 0 260 190" className="w-full h-44 overflow-visible">
    {/* Smiling sun with rotating rays */}
    <motion.g
      animate={{ rotate: [0, 360] }}
      transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
      style={{ originX: '48px', originY: '48px' }}
      stroke="#FACC15"
      strokeWidth="3"
      strokeLinecap="round"
    >
      <circle cx="48" cy="48" r="16" fill="none" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <line key={deg} x1="48" y1="22" x2="48" y2="14" transform={`rotate(${deg} 48 48)`} />
      ))}
    </motion.g>

    {/* Soft clouds */}
    <path d="M 16 140 Q 40 116 74 134 Q 98 118 122 142" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity={0.8} />
    <path d="M 168 110 Q 194 86 224 106 Q 244 96 254 114" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity={0.8} />

    {/* Tilted cute kids/sport hydration bottle */}
    <motion.g
      animate={{ rotate: [-14, -10, -14], y: [0, -5, 0] }}
      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      style={{ originX: '140px', originY: '105px' }}
    >
      {/* Yellow spout cap */}
      <rect x="116" y="14" width="56" height="32" rx="10" fill={artType === 'morning' ? '#38BDF8' : artType === 'sport' ? '#34D399' : '#FDE047'} />
      <rect x="136" y="4" width="16" height="14" rx="5" fill="#FACC15" />
      {/* Translucent water bottle body */}
      <rect x="108" y="44" width="72" height="128" rx="22" fill="#BAE6FD" fillOpacity={0.85} stroke="#FFFFFF" strokeWidth="3" />
      {/* Inner cyan water */}
      <rect x="114" y="88" width="60" height="78" rx="16" fill="#38BDF8" fillOpacity={0.75} />
      {/* Cute stickers on bottle */}
      <circle cx="134" cy="116" r="10" fill="#F472B6" />
      <circle cx="156" cy="96" r="8" fill="#5DB986" />
      <path d="M 136 142 Q 146 130 156 142" fill="none" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" />
    </motion.g>
  </svg>
);

/**
 * 01:58 — Settings Reminder card cute animated digital alarm clock
 */
export const AlarmClockArt: React.FC = () => (
  <svg viewBox="0 0 110 86" className="w-24 h-20">
    <motion.g
      animate={{ rotate: [-2, 2, -2] }}
      transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
      style={{ originX: '55px', originY: '50px' }}
    >
      <rect x="14" y="22" width="82" height="52" rx="16" fill="#4DD0E1" />
      <rect x="22" y="30" width="66" height="34" rx="10" fill="#1E293B" />
      <text x="55" y="53" textAnchor="middle" fill="#67E8F9" fontSize="17" fontWeight="700" fontFamily="monospace">
        09:00
      </text>
      <rect x="30" y="14" width="18" height="8" rx="4" fill="#F472B6" />
      <rect x="62" y="14" width="18" height="8" rx="4" fill="#FACC15" />
      {/* Tiny croc face sticker on clock corner */}
      <circle cx="88" cy="58" r="11" fill="#5DB986" stroke="#FFFFFF" strokeWidth="2" />
      <circle cx="85" cy="56" r="1.5" fill="#1E293B" />
      <circle cx="91" cy="56" r="1.5" fill="#1E293B" />
      <path d="M 85 61 Q 88 63 91 61" fill="none" stroke="#1E293B" strokeWidth="1.4" strokeLinecap="round" />
    </motion.g>
  </svg>
);
