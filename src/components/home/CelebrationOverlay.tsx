import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Star } from 'lucide-react';
import { Language } from '../../types';
import { sound } from '../../utils/sound';
import { CrocodileCharacter, CrocodileFaceIcon } from '../graphics/CrocodileArt';
import { CelebrationHeartOrbit } from '../graphics/OnboardingGraphics';

interface CelebrationOverlayProps {
  lang: Language;
  onClose: () => void;
}

/**
 * 02:19 - 02:26 — Iconic Waterllama Cyan -> Purple Radial Burst -> Heart Orbit Celebration
 */
export const CelebrationOverlay: React.FC<CelebrationOverlayProps> = ({ lang, onClose }) => {
  const [stage, setStage] = useState<'unlock' | 'burst'>('unlock');
  const [rating, setRating] = useState(0);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50 overflow-hidden bg-[#00BCEB] flex flex-col justify-between px-6 py-10 text-white"
    >
      {/* Expanding Purple Radial Burst (02:22) */}
      <AnimatePresence>
        {stage === 'burst' && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 4.5 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-14 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full bg-[#9250FF] pointer-events-none"
          />
        )}
      </AnimatePresence>

      {stage === 'unlock' ? (
        <>
          <div className="flex-1 flex flex-col items-center justify-center relative z-10">
            <motion.div
              initial={{ scale: 0.6, y: 40, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              className="w-64 h-64"
            >
              <CrocodileCharacter variant="surfboard" showDroplet className="w-full h-full" />
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.18 }}
              className="text-[14px] font-bold text-white/85 mt-4"
            >
              {lang === 'zh' ? '不错！解锁新角色 · 冲浪鳄鱼拉纳' : 'Awesome! Unlocked Surfer Croc'}
            </motion.p>
            <motion.h3
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.28 }}
              className="text-[22px] font-extrabold text-center leading-snug mt-2 max-w-[280px]"
            >
              {lang === 'zh'
                ? '继续保持每日补水，让小鳄鱼每天元气满满！'
                : 'Keep hydrating daily to keep your Crocodile energized!'}
            </motion.h3>
          </div>

          <div className="relative z-10 flex justify-center">
            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                sound.playCelebrate();
                setStage('burst');
              }}
              className="px-11 py-4 rounded-full bg-[#1E293B] text-white font-bold text-[18px] shadow-xl cursor-pointer flex items-center gap-2"
            >
              <span>🙌</span>
              <span>{lang === 'zh' ? '击掌！' : 'High Five!'}</span>
            </motion.button>
          </div>
        </>
      ) : (
        <div className="relative z-10 flex-1 flex flex-col items-center justify-between pt-4">
          <div className="relative w-full flex flex-col items-center">
            <CelebrationHeartOrbit />

            {/* Floating Rating Card inside Heart Orbit (02:24) */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.35, type: 'spring', stiffness: 300, damping: 24 }}
              className="w-full max-w-[260px] -mt-44 rounded-[26px] bg-white/95 backdrop-blur-md p-5 text-slate-900 text-center shadow-2xl"
            >
              <CrocodileFaceIcon className="w-12 h-12 mx-auto rounded-2xl shadow-xs mb-2.5" />
              <div className="font-extrabold text-[15px]">
                {lang === 'zh' ? '喜欢“Crocodile”吗？' : 'Enjoying Crocodile?'}
              </div>
              <p className="text-[11.5px] text-slate-500 mt-1">
                {lang === 'zh' ? '轻点星形为小鳄鱼打分' : 'Tap a star to rate your buddy'}
              </p>
              <div className="flex items-center justify-center gap-1.5 mt-3">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      sound.playDrop();
                      setRating(s);
                    }}
                    className="cursor-pointer transition-transform active:scale-125"
                  >
                    <Star
                      className={`w-7 h-7 ${
                        s <= rating ? 'fill-amber-400 text-amber-400' : 'text-blue-400'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </motion.div>
          </div>

          <div className="text-center pb-2">
            <button
              onClick={() => {
                sound.playTap();
                onClose();
              }}
              className="px-10 py-3 rounded-full bg-white/20 hover:bg-white/30 text-white font-bold text-[15px] backdrop-blur-sm cursor-pointer"
            >
              {lang === 'zh' ? '完成' : 'Done'}
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
};
