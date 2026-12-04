import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Plus, RotateCcw, Sparkles, Waves } from 'lucide-react';
import { CHALLENGES, CROC_VARIANTS, DRINKS, HYDRATION_TIPS } from '../../data/catalog';
import {
  CrocVariantId,
  DrinkLog,
  DrinkType,
  Language,
  Unit,
  UserProfile,
} from '../../types';
import { formatVolume } from '../../utils/hydration';
import { sound } from '../../utils/sound';
import { CrocodileCharacter, CrocodileFaceIcon, LiquidCrocodile, LiquidLayer } from '../graphics/CrocodileArt';
import { DrinkMiniIcon } from '../graphics/DrinkGlass';
import { ChallengeAnimalArt, TipCardArt } from '../graphics/OnboardingGraphics';
import { CalendarModal } from './CalendarModal';
import { CelebrationOverlay } from './CelebrationOverlay';
import { CharacterGalleryModal } from './CharacterGalleryModal';
import { DrinkPourModal } from './DrinkPourModal';
import { SettingsModal } from './SettingsModal';

interface MainHomeScreenProps {
  logs: DrinkLog[];
  onAddDrink: (drink: DrinkType, volumeMl: number) => void;
  onDeleteLog: (id: string) => void;
  onUndoLast: () => void;
  profile: UserProfile;
  setProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  unit: Unit;
  setUnit: (unit: Unit) => void;
  lang: Language;
  setLang: (lang: Language) => void;
  activeVariant: CrocVariantId;
  setActiveVariant: (id: CrocVariantId) => void;
  soundEnabled: boolean;
  setSoundEnabled: (v: boolean) => void;
  onReplayOnboarding: () => void;
  onOpenGoalCalculator: () => void;
  onOpenShowcase: () => void;
}

export const MainHomeScreen: React.FC<MainHomeScreenProps> = ({
  logs,
  onAddDrink,
  onDeleteLog,
  onUndoLast,
  profile,
  setProfile,
  unit,
  setUnit,
  lang,
  setLang,
  activeVariant,
  setActiveVariant,
  soundEnabled,
  setSoundEnabled,
  onReplayOnboarding,
  onOpenGoalCalculator,
  onOpenShowcase,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const tipsRef = useRef<HTMLDivElement>(null);

  const [pouringDrink, setPouringDrink] = useState<DrinkType | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [celebrationOpen, setCelebrationOpen] = useState(false);
  const [hasCelebrated100, setHasCelebrated100] = useState(false);

  const [streakExpanded, setStreakExpanded] = useState(false);
  const [sloshTick, setSloshTick] = useState(0);
  const [flyingDropColor, setFlyingDropColor] = useState<string | null>(null);
  const [activeTipIdx, setActiveTipIdx] = useState(0);
  const [readTips, setReadTips] = useState<string[]>([]);
  const [joinedChallenges, setJoinedChallenges] = useState<string[]>([]);
  const [expandedTipId, setExpandedTipId] = useState<string | null>(null);

  // Calculate total effective hydration & stacked multi-beverage color layers
  const totalEffectiveMl = useMemo(
    () => logs.reduce((acc, item) => acc + item.effectiveMl, 0),
    [logs]
  );

  const percentage = Math.round((totalEffectiveMl / Math.max(1, profile.dailyGoalMl)) * 100);

  const layers: LiquidLayer[] = useMemo(() => {
    if (logs.length === 0) {
      return [{ color: '#00B8E6', waveLight: '#5CE1FF', fraction: 1 }];
    }
    return logs.map((entry) => {
      const drink = DRINKS.find((d) => d.id === entry.drinkId) ?? DRINKS[0];
      return {
        color: drink.color,
        waveLight: drink.waveLight,
        fraction: Math.max(0.01, entry.effectiveMl / Math.max(1, totalEffectiveMl)),
      };
    });
  }, [logs, totalEffectiveMl]);

  // Smoothly animate displayed intake ml number
  const [displayedMl, setDisplayedMl] = useState(totalEffectiveMl);
  useEffect(() => {
    const start = displayedMl;
    const diff = totalEffectiveMl - start;
    if (diff === 0) return;
    const t0 = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / 480);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplayedMl(Math.round(start + diff * eased));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [totalEffectiveMl]);

  // Trigger joyful celebration once when hitting 100% goal!
  useEffect(() => {
    if (percentage >= 100 && !hasCelebrated100) {
      setHasCelebrated100(true);
      const t = window.setTimeout(() => {
        sound.playCelebrate();
        setCelebrationOpen(true);
      }, 950);
      return () => window.clearTimeout(t);
    }
  }, [percentage, hasCelebrated100]);

  const handleConfirmPour = (drink: DrinkType, volumeMl: number) => {
    setPouringDrink(null);
    setFlyingDropColor(drink.color);
    window.setTimeout(() => {
      onAddDrink(drink, volumeMl);
      setSloshTick((n) => n + 1);
      setFlyingDropColor(null);
    }, 320);
  };

  const handleStreakClick = () => {
    sound.playTap();
    setStreakExpanded(true);
    window.setTimeout(() => {
      setCalendarOpen(true);
      setStreakExpanded(false);
    }, 240);
  };

  const toggleChallenge = (id: string) => {
    sound.playDrop();
    setJoinedChallenges((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const currentVariantMeta =
    CROC_VARIANTS.find((v) => v.id === activeVariant) ?? CROC_VARIANTS[0];

  return (
    <div className="relative w-full h-full bg-white overflow-hidden">
      {/* Main Vertical Scroll Container */}
      <div
        ref={scrollRef}
        className="w-full h-full overflow-y-auto no-scrollbar scroll-smooth"
      >
        {/* ======================== FIRST FOLD HERO (01:20 - 01:38) ======================== */}
        <div className="min-h-full flex flex-col justify-between pt-11 pb-6">
          {/* Top Floating Bar: Left Streak Pill & Right Wavy Settings Button */}
          <div className="sticky top-0 z-20 flex items-center justify-between px-5 py-2 pointer-events-none">
            <motion.button
              layout
              whileTap={{ scale: 0.92 }}
              onClick={handleStreakClick}
              className="pointer-events-auto h-10 px-3 rounded-full bg-[#00BCEB] text-white font-black text-[15px] shadow-md flex items-center justify-center gap-1 cursor-pointer min-w-[40px]"
            >
              <span className="tabular-nums">1</span>
              {streakExpanded && (
                <motion.span
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  className="text-[13px] font-bold whitespace-nowrap"
                >
                  {lang === 'zh' ? '天' : 'day'}
                </motion.span>
              )}
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                sound.playTap();
                setSettingsOpen(true);
              }}
              aria-label="Settings"
              className="pointer-events-auto w-10 h-10 rounded-full bg-slate-100/90 backdrop-blur-sm hover:bg-slate-200 text-slate-700 flex items-center justify-center shadow-2xs cursor-pointer"
            >
              <Waves className="w-5 h-5" />
            </motion.button>
          </div>

          {/* Live Intake Header */}
          <div className="text-center px-6 -mt-2">
            <div
              className={`text-[44px] font-black tracking-tight leading-none tabular-nums transition-colors ${
                percentage >= 100 ? 'text-emerald-500' : 'text-[#00B8E6]'
              }`}
            >
              {formatVolume(displayedMl, unit)}
            </div>
            <div className="text-[13.5px] font-semibold text-slate-400 mt-1.5 flex items-center justify-center gap-1.5">
              <span>
                {lang === 'zh'
                  ? `进水量 · ${percentage}% 的目标`
                  : `Intake · ${percentage}% of goal`}
              </span>
              {percentage >= 100 && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-600 text-[11px] font-extrabold">
                  {lang === 'zh' ? '已达成 🎉' : 'Goal Met 🎉'}
                </span>
              )}
            </div>
          </div>

          {/* Centerpiece Liquid-Filled Crocodile Mascot */}
          <div className="relative flex-1 flex items-center justify-center py-2">
            <LiquidCrocodile
              percentage={percentage}
              layers={layers}
              sloshTrigger={sloshTick}
              variant={activeVariant}
              revealOnFull
              onClick={() => {
                sound.playDrop();
                setSloshTick((t) => t + 1);
              }}
              className="w-[290px] h-[290px]"
            />

            {/* Flying Colored Water Droplet Animation on Log (00:16 & 02:18) */}
            <AnimatePresence>
              {flyingDropColor && (
                <motion.div
                  initial={{ y: 155, scale: 1.3, opacity: 1 }}
                  animate={{ y: 10, scale: 0.4, opacity: 0 }}
                  transition={{ duration: 0.34, ease: 'easeIn' }}
                  style={{ backgroundColor: flyingDropColor }}
                  className="absolute bottom-6 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full shadow-sm pointer-events-none"
                />
              )}
            </AnimatePresence>
          </div>

          {/* Horizontal Drink Picker Carousel (01:24 - 01:38) */}
          <div className="px-2 pb-3">
            <div className="flex items-end gap-4 overflow-x-auto no-scrollbar px-4 py-2">
              {/* Primary Water Drink */}
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  sound.playTap();
                  setPouringDrink(DRINKS[0]);
                }}
                className="flex flex-col items-center flex-shrink-0 w-16 cursor-pointer"
              >
                <DrinkMiniIcon drink={DRINKS[0]} showPlus className="w-12 h-14" />
                <span className="text-[12px] font-bold text-[#00B8E6] mt-1">
                  {lang === 'zh' ? DRINKS[0].nameZh : DRINKS[0].nameEn}
                </span>
              </motion.button>

              {/* Character Switcher Shortcut Pill (matching 01:25 llama/character icon in bar) */}
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  sound.playTap();
                  setGalleryOpen(true);
                }}
                className="flex flex-col items-center flex-shrink-0 w-16 cursor-pointer"
              >
                <div className="w-12 h-12 rounded-full border-2 border-dashed border-emerald-300 bg-emerald-50 flex items-center justify-center overflow-hidden mb-1">
                  <CrocodileFaceIcon className="w-10 h-10" bg="transparent" />
                </div>
                <span className="text-[11px] font-bold text-slate-500 truncate w-full text-center">
                  {lang === 'zh' ? '鳄鱼图鉴' : 'Crocs'}
                </span>
              </motion.button>

              {/* Remaining Beverages (All fully interactive!) */}
              {DRINKS.slice(1).map((drink) => (
                <motion.button
                  key={drink.id}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    sound.playTap();
                    setPouringDrink(drink);
                  }}
                  className="flex flex-col items-center flex-shrink-0 w-16 cursor-pointer"
                >
                  <DrinkMiniIcon drink={drink} className="w-11 h-13" />
                  <span className="text-[11.5px] font-bold text-slate-600 mt-1 truncate w-full text-center">
                    {lang === 'zh' ? drink.nameZh : drink.nameEn}
                  </span>
                </motion.button>
              ))}

              {/* Custom Add Circle Button (01:38) */}
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  sound.playTap();
                  setPouringDrink(DRINKS[0]);
                }}
                className="flex flex-col items-center flex-shrink-0 w-16 cursor-pointer"
              >
                <div className="w-11 h-11 rounded-full bg-[#35CCF3] text-white flex items-center justify-center shadow-sm mb-1.5">
                  <Plus className="w-6 h-6 stroke-[2.8]" />
                </div>
                <span className="text-[11px] font-bold text-slate-500">
                  {lang === 'zh' ? '添加或编辑' : 'Add'}
                </span>
              </motion.button>
            </div>
          </div>

          {/* Docked Pastel Pink Bottom Bar (01:20 & 02:18) */}
          <div className="px-4">
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                sound.playTap();
                if (logs.length >= 2) {
                  setCelebrationOpen(true);
                } else {
                  tipsRef.current?.scrollIntoView({ behavior: 'smooth' });
                }
              }}
              className="w-full px-4 py-3 rounded-[22px] bg-[#FFE6F1] flex items-center justify-between shadow-2xs cursor-pointer"
            >
              <span className="px-2.5 py-0.5 rounded-full bg-white/80 text-rose-500 text-[12px] font-extrabold tabular-nums">
                {readTips.length}/{HYDRATION_TIPS.length}
              </span>
              <span className="font-extrabold text-[15px] text-rose-600">
                {logs.length >= 2
                  ? lang === 'zh'
                    ? '解锁冲浪鳄鱼 ✨'
                    : 'Unlock Surfer Croc ✨'
                  : lang === 'zh'
                  ? '今日小贴士'
                  : 'Daily Hydration Tips'}
              </span>
              <div className="flex items-center -space-x-1.5">
                <CrocodileFaceIcon className="w-7 h-7 rounded-full border-2 border-white" />
                <span className="w-7 h-7 rounded-full bg-cyan-400 border-2 border-white flex items-center justify-center text-white text-[11px]">
                  <Sparkles className="w-3.5 h-3.5" />
                </span>
              </div>
            </motion.button>
          </div>
        </div>

        {/* ======================== BELOW THE FOLD DASHBOARD (01:39 - 01:49) ======================== */}
        <div ref={tipsRef} className="px-5 pt-4 pb-12 space-y-7 bg-white">
          {/* 1. Daily Hydration Tip Card Deck (01:39 - 01:41) */}
          <div>
            <div className="relative">
              {(() => {
                const tip = HYDRATION_TIPS[activeTipIdx];
                const isExpanded = expandedTipId === tip.id;
                const isRead = readTips.includes(tip.id);
                return (
                  <motion.div
                    key={tip.id}
                    layout
                    onClick={() => {
                      sound.playTap();
                      setExpandedTipId(isExpanded ? null : tip.id);
                      if (!isRead) setReadTips((r) => [...r, tip.id]);
                    }}
                    style={{ backgroundColor: tip.bgColor }}
                    className="rounded-[28px] p-5 cursor-pointer shadow-xs transition"
                  >
                    <TipCardArt artType={tip.artType} />
                    <div className="flex items-center justify-between mt-1">
                      <h3
                        className="text-[22px] font-extrabold tracking-tight"
                        style={{ color: tip.accentColor }}
                      >
                        {lang === 'zh' ? tip.titleZh : tip.titleEn}
                      </h3>
                      {isRead && (
                        <span className="w-6 h-6 rounded-full bg-white text-emerald-500 flex items-center justify-center shadow-2xs">
                          <Check className="w-4 h-4 stroke-[3]" />
                        </span>
                      )}
                    </div>
                    <p className="text-[13px] font-semibold text-slate-700/85 mt-2 leading-relaxed">
                      {lang === 'zh' ? tip.bodyZh : tip.bodyEn}
                    </p>
                  </motion.div>
                );
              })()}
            </div>

            {/* Tip Switcher Pills */}
            <div className="flex items-center justify-center gap-3 mt-3.5">
              <span className="px-3 py-1 rounded-full bg-[#00BCEB] text-white text-[12px] font-extrabold tabular-nums">
                ✓ {readTips.length}/{HYDRATION_TIPS.length}
              </span>
              <div className="text-left">
                <div className="text-[14px] font-extrabold text-slate-900">
                  {lang === 'zh' ? '今日小贴士' : 'Daily Tips'}
                </div>
                <div className="flex gap-2 mt-0.5">
                  {HYDRATION_TIPS.map((t, i) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        sound.playTap();
                        setActiveTipIdx(i);
                      }}
                      className={`text-[11px] font-bold cursor-pointer ${
                        activeTipIdx === i ? 'text-[#00B8E6]' : 'text-slate-400'
                      }`}
                    >
                      #{i + 1}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 2. 10-Day Healthy Habit Challenges (01:41 - 01:48) */}
          <div>
            <div className="text-center text-[13px] font-bold text-slate-400 mb-3.5">
              {lang === 'zh'
                ? `养成健康的日常习惯 ${joinedChallenges.length}/${CHALLENGES.length}`
                : `Build healthy habits ${joinedChallenges.length}/${CHALLENGES.length}`}
            </div>

            <div className="space-y-3">
              {CHALLENGES.map((ch) => {
                const joined = joinedChallenges.includes(ch.id);
                return (
                  <motion.button
                    key={ch.id}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => toggleChallenge(ch.id)}
                    style={{ backgroundColor: ch.bgColor }}
                    className="relative w-full h-[112px] rounded-[24px] px-5 py-4 text-left text-white overflow-hidden shadow-sm flex items-center justify-between cursor-pointer"
                  >
                    <div className="max-w-[62%] relative z-10">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold opacity-75">
                          {lang === 'zh' ? `${ch.days} 天挑战` : `${ch.days}-Day Challenge`}
                        </span>
                        {joined && (
                          <span className="px-2 py-0.5 rounded-full bg-white/25 text-white text-[10px] font-extrabold">
                            {lang === 'zh' ? '进行中 ✓' : 'Active ✓'}
                          </span>
                        )}
                      </div>
                      <div className="text-[18px] font-extrabold leading-snug mt-1">
                        {lang === 'zh' ? ch.titleZh : ch.titleEn}
                      </div>
                    </div>

                    <div className="absolute right-1 -bottom-2 pointer-events-none">
                      <ChallengeAnimalArt type={ch.animalType} />
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* 3. Shake / Tap to Undo Utility Card (01:48) */}
          <div className="rounded-[26px] bg-[#FAF6EC] p-5 text-center">
            <div className="w-10 h-10 mx-auto rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mb-2.5">
              <RotateCcw className="w-5 h-5" />
            </div>
            <h4 className="text-[16px] font-extrabold text-amber-700">
              {lang === 'zh' ? '摇动或轻点以撤销' : 'Shake or tap to undo'}
            </h4>
            <p className="text-[12px] text-amber-800/70 font-medium mt-1 leading-relaxed">
              {lang === 'zh'
                ? '误添了饮水记录？随时一键撤销上一杯，或打开左上角日历编辑。'
                : 'Added a drink by mistake? Undo the last sip anytime or edit from the calendar.'}
            </p>
            <button
              disabled={logs.length === 0}
              onClick={() => {
                sound.playTap();
                onUndoLast();
                setSloshTick((t) => t + 1);
                scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="mt-3.5 px-5 py-2 rounded-full bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white text-[13px] font-bold shadow-xs cursor-pointer transition"
            >
              {lang === 'zh' ? '撤销上一杯' : 'Undo Last Drink'}
            </button>
          </div>
        </div>
      </div>

      {/* ======================== OVERLAY MODALS ======================== */}
      <AnimatePresence>
        {pouringDrink && (
          <DrinkPourModal
            drink={pouringDrink}
            unit={unit}
            lang={lang}
            onClose={() => setPouringDrink(null)}
            onConfirm={(ml) => handleConfirmPour(pouringDrink, ml)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {calendarOpen && (
          <CalendarModal
            logs={logs}
            totalEffectiveMl={totalEffectiveMl}
            dailyGoalMl={profile.dailyGoalMl}
            layers={layers}
            streakDays={1}
            unit={unit}
            lang={lang}
            onDeleteLog={onDeleteLog}
            onQuickAdd={() => {
              setCalendarOpen(false);
              setPouringDrink(DRINKS[0]);
            }}
            onClose={() => setCalendarOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {settingsOpen && (
          <SettingsModal
            profile={profile}
            setProfile={setProfile}
            unit={unit}
            setUnit={setUnit}
            lang={lang}
            setLang={setLang}
            soundEnabled={soundEnabled}
            setSoundEnabled={setSoundEnabled}
            onOpenCharacters={() => {
              setSettingsOpen(false);
              setGalleryOpen(true);
            }}
            onReplayOnboarding={() => {
              setSettingsOpen(false);
              onReplayOnboarding();
            }}
            onOpenGoalEdit={() => {
              setSettingsOpen(false);
              onOpenGoalCalculator();
            }}
            onOpenShowcase={() => {
              setSettingsOpen(false);
              onOpenShowcase();
            }}
            onClose={() => setSettingsOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {galleryOpen && (
          <CharacterGalleryModal
            activeVariant={activeVariant}
            onSelect={(id) => {
              setActiveVariant(id);
              setGalleryOpen(false);
              setSloshTick((t) => t + 1);
            }}
            lang={lang}
            onClose={() => setGalleryOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {celebrationOpen && (
          <CelebrationOverlay lang={lang} onClose={() => setCelebrationOpen(false)} />
        )}
      </AnimatePresence>
    </div>
  );
};
