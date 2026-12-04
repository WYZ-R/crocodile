import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Award,
  Check,
  CloudSun,
  Droplets,
  Info,
  Scale,
  Snowflake,
  Sparkles,
  Sun,
  User,
  X,
} from 'lucide-react';
import { DRINKS } from '../../data/catalog';
import {
  ActivityLevel,
  Gender,
  Language,
  OnboardingStep,
  Unit,
  UserProfile,
  WeatherType,
} from '../../types';
import {
  calculateRecommendedGoalMl,
  formatVolume,
  kgToLb,
  lbToKg,
} from '../../utils/hydration';
import { sound } from '../../utils/sound';
import { CrocodileCharacter, LiquidCrocodile } from '../graphics/CrocodileArt';
import { DrinkMiniIcon } from '../graphics/DrinkGlass';
import {
  HighFiveHands,
  RadialDotWaveLoader,
  SmartReminderScene,
  UnderwaterBackdrop,
  WelcomeParade,
} from '../graphics/OnboardingGraphics';
import { DrinkPourModal } from '../home/DrinkPourModal';

interface OnboardingFlowProps {
  step: OnboardingStep;
  setStep: (step: OnboardingStep) => void;
  lang: Language;
  setLang: (lang: Language) => void;
  unit: Unit;
  setUnit: (unit: Unit) => void;
  profile: UserProfile;
  setProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  firstDrinkMl: number;
  onLogFirstDrink: (ml: number) => void;
  onComplete: () => void;
}

/**
 * Smooth animated odometer number for the Goal Calculator screen (00:56 - 00:57)
 */
const AnimatedNumber: React.FC<{ value: number; unit: Unit }> = ({ value, unit }) => {
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const start = shown;
    const diff = value - start;
    if (diff === 0) return;
    const startTime = performance.now();
    const duration = 520;
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(Math.round(start + diff * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return <span className="tabular-nums">{formatVolume(shown, unit)}</span>;
};

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  step,
  setStep,
  lang,
  setLang,
  unit,
  setUnit,
  profile,
  setProfile,
  firstDrinkMl,
  onLogFirstDrink,
  onComplete,
}) => {
  // Step 2: Unit picker + first drink glass + flying droplet
  const [unitSheetOpen, setUnitSheetOpen] = useState(true);
  const [pourOpen, setPourOpen] = useState(false);
  const [flyingDrop, setFlyingDrop] = useState(false);
  const [sloshTick, setSloshTick] = useState(0);

  // Step 3: iOS Reminder Permission Alert
  const [notifDialogOpen, setNotifDialogOpen] = useState(false);

  // Step 4: Goal calculator bottom sheets
  const [goalSheet, setGoalSheet] = useState<'gender' | 'weight' | 'activity' | 'weather' | 'custom' | null>(null);
  const [weightChosen, setWeightChosen] = useState(profile.weightKg !== 65);
  const [hasEditedGoal, setHasEditedGoal] = useState(Boolean(profile.gender) && profile.weightKg !== 65);
  const [customGoalInput, setCustomGoalInput] = useState(String(profile.dailyGoalMl));

  // Step 6: Personalizing 3-stage loader
  const [barProgress, setBarProgress] = useState<[number, number, number]>([0, 0, 0]);
  const [loaderPhase, setLoaderPhase] = useState<0 | 1 | 2>(0);

  // Step 7: Pro showcase state
  const [selectedPlan, setSelectedPlan] = useState<'lifetime' | 'yearly'>('lifetime');
  const [heroSlide, setHeroSlide] = useState(0);

  useEffect(() => {
    if (step === 'first-drink') {
      setUnitSheetOpen(firstDrinkMl === 0);
    }
  }, [step]);

  // Step 6 sequential 3-bar kinetic loading animation (01:03 - 01:10)
  useEffect(() => {
    if (step !== 'personalizing') return;
    setBarProgress([0, 0, 0]);
    setLoaderPhase(0);

    let active = true;
    const animateBar = (barIndex: 0 | 1 | 2, duration: number) =>
      new Promise<void>((resolve) => {
        setLoaderPhase(barIndex);
        const start = performance.now();
        const frame = (now: number) => {
          if (!active) return;
          const t = Math.min(1, (now - start) / duration);
          const pct = Math.round(t * 100);
          setBarProgress((prev) => {
            const next: [number, number, number] = [...prev];
            next[barIndex] = pct;
            return next;
          });
          if (t < 1) {
            requestAnimationFrame(frame);
          } else {
            sound.playDrop();
            window.setTimeout(resolve, 260);
          }
        };
        requestAnimationFrame(frame);
      });

    (async () => {
      await animateBar(0, 1250);
      if (!active) return;
      await animateBar(1, 1200);
      if (!active) return;
      await animateBar(2, 1200);
      if (!active) return;
      window.setTimeout(() => {
        if (active) setStep('pro-offer');
      }, 450);
    })();

    return () => {
      active = false;
    };
  }, [step, setStep]);

  // Step 7 rotating hero banner
  useEffect(() => {
    if (step !== 'pro-offer') return;
    const id = window.setInterval(() => setHeroSlide((s) => (s + 1) % 2), 2800);
    return () => window.clearInterval(id);
  }, [step]);

  const recalcGoal = (next: Partial<UserProfile>) => {
    setProfile((prev) => {
      const merged = { ...prev, ...next };
      const goal = merged.customGoalMl ?? calculateRecommendedGoalMl({
        gender: merged.gender,
        weightKg: merged.weightKg,
        activity: merged.activity,
        weather: merged.weather,
      });
      return { ...merged, dailyGoalMl: goal };
    });
    setHasEditedGoal(true);
  };

  const handleFirstDrinkConfirm = (ml: number) => {
    setPourOpen(false);
    setFlyingDrop(true);
    window.setTimeout(() => {
      onLogFirstDrink(ml);
      setSloshTick((t) => t + 1);
      setFlyingDrop(false);
    }, 340);
    window.setTimeout(() => {
      setStep('reminders');
    }, 1850);
  };

  const genderLabel = () => {
    const map: Record<Gender, [string, string]> = {
      male: ['男性', 'Male'],
      female: ['女性', 'Female'],
      pregnant: ['怀孕', 'Pregnant'],
      breastfeeding: ['母乳喂养', 'Breastfeeding'],
      unspecified: ['不愿透露', 'Prefer not to say'],
    };
    if (!profile.gender) return lang === 'zh' ? '性别' : 'Gender';
    return lang === 'zh' ? map[profile.gender][0] : map[profile.gender][1];
  };

  const activityLabel = () => {
    const map: Record<ActivityLevel, [string, string]> = {
      low: ['低强度活动', 'Low activity'],
      medium: ['中等强度活动', 'Moderate activity'],
      high: ['高强度活动', 'High activity'],
    };
    return lang === 'zh' ? map[profile.activity][0] : map[profile.activity][1];
  };

  const weatherLabel = () => {
    const map: Record<WeatherType, [string, string]> = {
      hot: ['炎热', 'Hot'],
      warm: ['温热', 'Warm'],
      mild: ['温和舒适', 'Temperate'],
      cool: ['寒冷', 'Cool'],
    };
    return lang === 'zh' ? map[profile.weather][0] : map[profile.weather][1];
  };

  const weightDisplay =
    profile.weightUnit === 'kg'
      ? `${profile.weightKg} ${lang === 'zh' ? '千克' : 'kg'}`
      : `${kgToLb(profile.weightKg)} ${lang === 'zh' ? '磅' : 'lb'}`;

  return (
    <div className="relative w-full h-full overflow-hidden bg-white">
      <AnimatePresence mode="wait">
        {/* ======================== 1. WELCOME (00:00 - 00:04) ======================== */}
        {step === 'welcome' && (
          <motion.div
            key="welcome"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.35 }}
            className="w-full h-full flex flex-col justify-between pt-14 pb-9 bg-white"
          >
            <div className="text-center px-6">
              <HighFiveHands />
              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12 }}
                className="text-[28px] font-extrabold text-slate-900 tracking-tight mt-3"
              >
                {lang === 'zh' ? '跟踪你的饮水量' : 'Track your hydration'}
              </motion.h1>
              <p className="text-[13px] font-semibold text-emerald-600/90 mt-1">
                Crocodile · {lang === 'zh' ? '喝水鳄鱼' : 'Your cute hydration buddy'}
              </p>
            </div>

            <WelcomeParade />

            <div className="px-6 flex items-center justify-between gap-3">
              <button
                onClick={() => {
                  sound.playTap();
                  setLang(lang === 'zh' ? 'en' : 'zh');
                }}
                className="flex items-center gap-1.5 text-[13px] font-semibold text-slate-500 hover:text-slate-700 cursor-pointer"
              >
                <span className="w-6 h-6 rounded-full bg-amber-400 text-white text-[12px] font-bold flex items-center justify-center">
                  {lang === 'zh' ? '简' : 'EN'}
                </span>
                <span>{lang === 'zh' ? '简体中文' : 'English'}</span>
              </button>

              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  sound.playTap();
                  setStep('first-drink');
                }}
                className="px-10 py-4 rounded-full bg-[#1E293B] text-white font-bold text-[17px] shadow-lg cursor-pointer"
              >
                {lang === 'zh' ? '开始使用' : 'Get Started'}
              </motion.button>

              <div className="w-12" />
            </div>
          </motion.div>
        )}

        {/* ======================== 2. FIRST DRINK + UNIT PICKER (00:05 - 00:17) ======================== */}
        {step === 'first-drink' && (
          <motion.div
            key="first-drink"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.35 }}
            className="relative w-full h-full flex flex-col justify-between pt-12 pb-9 px-6 bg-white"
          >
            {/* Top-right Skip */}
            <div className="flex justify-end">
              <button
                onClick={() => {
                  sound.playTap();
                  setStep('reminders');
                }}
                className="text-[14px] font-semibold text-slate-400 hover:text-slate-600 cursor-pointer px-2 py-1"
              >
                {lang === 'zh' ? '跳过' : 'Skip'}
              </button>
            </div>

            {/* Dynamic Title -> Cyan 200ml */}
            <div className="text-center mt-2 min-h-[54px] flex items-center justify-center">
              <AnimatePresence mode="wait">
                {firstDrinkMl > 0 ? (
                  <motion.div
                    key="logged"
                    initial={{ scale: 0.7, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-[38px] font-extrabold text-[#00B8E6] tabular-nums"
                  >
                    {formatVolume(firstDrinkMl, unit)}
                  </motion.div>
                ) : (
                  <motion.h2
                    key="prompt"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="text-[26px] font-extrabold text-slate-900"
                  >
                    {lang === 'zh' ? '添加你的第一次饮水' : 'Add your first drink'}
                  </motion.h2>
                )}
              </AnimatePresence>
            </div>

            {/* Liquid-Filled Crocodile Silhouette */}
            <div className="flex-1 flex items-center justify-center relative">
              <LiquidCrocodile
                percentage={firstDrinkMl > 0 ? Math.min(100, (firstDrinkMl / profile.dailyGoalMl) * 100 + 8) : 3.2}
                layers={[{ color: '#00B8E6', waveLight: '#5CE1FF', fraction: 1 }]}
                sloshTrigger={sloshTick}
                revealOnFull={false}
                className="w-72 h-72"
              />

              {/* Flying water droplet arc shooting into the crocodile (00:16) */}
              <AnimatePresence>
                {flyingDrop && (
                  <motion.div
                    initial={{ y: 150, scale: 1.2, opacity: 1 }}
                    animate={{ y: 20, scale: 0.5, opacity: 0 }}
                    transition={{ duration: 0.36, ease: 'easeIn' }}
                    className="absolute bottom-8 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-[#00B8E6]"
                  />
                )}
              </AnimatePresence>
            </div>

            {/* Bottom Pulsing Water Cup Trigger */}
            <div className="flex flex-col items-center justify-center relative pb-2">
              <button
                onClick={() => {
                  sound.playTap();
                  setPourOpen(true);
                }}
                className="relative flex flex-col items-center group cursor-pointer"
              >
                <span className="absolute -inset-4 rounded-full bg-cyan-200/50 animate-pulse-ring pointer-events-none" />
                <motion.div whileTap={{ scale: 0.9 }} className="relative z-10">
                  <DrinkMiniIcon drink={DRINKS[0]} showPlus className="w-12 h-14" />
                </motion.div>
                <span className="text-[13px] font-bold text-[#00B8E6] mt-1">
                  {lang === 'zh' ? '水' : 'Water'}
                </span>
              </button>
            </div>

            {/* Unit Picker Bottom Sheet (00:05 - 00:07) */}
            <AnimatePresence>
              {unitSheetOpen && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-slate-900/40 z-30"
                  />
                  <motion.div
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    exit={{ y: '100%' }}
                    transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                    className="absolute left-0 right-0 bottom-0 z-40 bg-white rounded-t-[32px] px-7 pt-7 pb-9 text-center shadow-2xl"
                  >
                    <h3 className="text-[22px] font-extrabold text-slate-900 mb-6">
                      {lang === 'zh' ? '你使用什么单位' : 'Which unit do you use?'}
                    </h3>
                    <div className="flex flex-col items-center gap-3.5">
                      <motion.button
                        whileTap={{ scale: 0.96 }}
                        onClick={() => {
                          sound.playTap();
                          setUnit('oz');
                          setUnitSheetOpen(false);
                        }}
                        className="w-56 py-3.5 rounded-full bg-[#00BCEB] text-white font-bold text-[17px] shadow-md cursor-pointer"
                      >
                        {lang === 'zh' ? '盎司' : 'oz (Ounces)'}
                      </motion.button>
                      <motion.button
                        whileTap={{ scale: 0.96 }}
                        onClick={() => {
                          sound.playTap();
                          setUnit('ml');
                          setUnitSheetOpen(false);
                        }}
                        className="w-56 py-3.5 rounded-full bg-[#00BCEB] text-white font-bold text-[17px] shadow-md cursor-pointer"
                      >
                        {lang === 'zh' ? 'ml (毫升)' : 'ml (Milliliters)'}
                      </motion.button>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>

            {/* Full-screen interactive pour glass modal */}
            <AnimatePresence>
              {pourOpen && (
                <DrinkPourModal
                  drink={DRINKS[0]}
                  unit={unit}
                  lang={lang}
                  initialMl={250}
                  showPresetsAndKeypad={false}
                  onClose={() => setPourOpen(false)}
                  onConfirm={handleFirstDrinkConfirm}
                />
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* ======================== 3. SMART REMINDERS (00:18 - 00:27) ======================== */}
        {step === 'reminders' && (
          <motion.div
            key="reminders"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.35 }}
            className="relative w-full h-full flex flex-col justify-between pt-12 pb-9 px-6 bg-white"
          >
            <div className="flex justify-end">
              <button
                onClick={() => {
                  sound.playTap();
                  setStep('goal');
                }}
                className="text-[14px] font-semibold text-slate-400 hover:text-slate-600 cursor-pointer px-2 py-1"
              >
                {lang === 'zh' ? '跳过' : 'Skip'}
              </button>
            </div>

            <div className="text-center">
              <h2 className="text-[28px] font-extrabold text-slate-900">
                {lang === 'zh' ? '智能提醒' : 'Smart Reminders'}
              </h2>
              <p className="text-[14px] text-slate-400 font-medium mt-1.5">
                {lang === 'zh'
                  ? '当你忘记喝水时的健康提醒'
                  : 'Gentle healthy nudges when you forget to sip'}
              </p>
            </div>

            <div className="my-auto py-2">
              <SmartReminderScene lang={lang} />
            </div>

            <div className="flex justify-center">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  sound.playTap();
                  setNotifDialogOpen(true);
                }}
                className="px-11 py-4 rounded-full bg-[#1E293B] text-white font-bold text-[17px] shadow-lg cursor-pointer"
              >
                {lang === 'zh' ? '提醒我喝水' : 'Remind me to drink'}
              </motion.button>
            </div>

            {/* Simulated iOS Notification Permission Modal (00:26 - 00:27) */}
            <AnimatePresence>
              {notifDialogOpen && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-slate-900/45 z-50 flex items-center justify-center px-7"
                >
                  <motion.div
                    initial={{ scale: 0.88, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.92, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className="w-full max-w-[300px] rounded-[24px] bg-white/95 backdrop-blur-xl p-5 shadow-2xl text-center"
                  >
                    <h4 className="text-[17px] font-bold text-slate-900 leading-snug">
                      {lang === 'zh'
                        ? '“Crocodile”想给你发送通知'
                        : '“Crocodile” Would Like to Send You Notifications'}
                    </h4>
                    <p className="text-[13px] text-slate-600 mt-2 leading-relaxed">
                      {lang === 'zh'
                        ? '通知可能包括提醒、声音和图标标记。可在“设置”中配置相关功能。'
                        : 'Notifications may include alerts, sounds, and icon badges. These can be configured in Settings.'}
                    </p>
                    <div className="grid grid-cols-2 gap-2.5 mt-5">
                      <button
                        onClick={() => {
                          sound.playTap();
                          setProfile((p) => ({ ...p, remindersEnabled: false }));
                          setNotifDialogOpen(false);
                          setStep('goal');
                        }}
                        className="py-2.5 rounded-full bg-slate-200/80 text-slate-800 font-semibold text-[15px] cursor-pointer"
                      >
                        {lang === 'zh' ? '不允许' : "Don't Allow"}
                      </button>
                      <button
                        onClick={() => {
                          sound.playDrop();
                          setProfile((p) => ({ ...p, remindersEnabled: true }));
                          setNotifDialogOpen(false);
                          setStep('goal');
                        }}
                        className="py-2.5 rounded-full bg-[#00BCEB] text-white font-bold text-[15px] cursor-pointer"
                      >
                        {lang === 'zh' ? '允许' : 'Allow'}
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* ======================== 4. GOAL CALCULATOR (00:28 - 00:58) ======================== */}
        {step === 'goal' && (
          <motion.div
            key="goal"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.4 }}
            className="relative w-full h-full flex flex-col justify-between pt-12 pb-8 px-6 bg-gradient-to-b from-[#00C0EE] via-[#00B8E6] to-[#00AEDD] text-white overflow-hidden"
          >
            <UnderwaterBackdrop />

            {/* Top Bar: Skip or dark pill Done (00:57) */}
            <div className="relative z-10 flex justify-end">
              {hasEditedGoal ? (
                <motion.button
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => {
                    sound.playDrop();
                    setStep('benefits');
                  }}
                  className="px-5 py-2 rounded-full bg-[#1E293B] text-white font-bold text-[14px] shadow-md cursor-pointer"
                >
                  {lang === 'zh' ? '完成' : 'Done'}
                </motion.button>
              ) : (
                <button
                  onClick={() => {
                    sound.playTap();
                    setStep('benefits');
                  }}
                  className="text-[14px] font-semibold text-white/80 hover:text-white cursor-pointer px-2 py-1"
                >
                  {lang === 'zh' ? '跳过' : 'Skip'}
                </button>
              )}
            </div>

            {/* Center Giant Goal Readout (below swimming crocodile lane) */}
            <div className="relative z-10 text-center mt-20">
              <div className="inline-flex items-center gap-1 text-[13px] font-semibold text-white/80">
                <span>
                  {hasEditedGoal
                    ? lang === 'zh'
                      ? '推荐目标'
                      : 'Recommended goal'
                    : lang === 'zh'
                    ? '常见目标'
                    : 'Common goal'}
                </span>
                <Info className="w-3.5 h-3.5 opacity-75" />
              </div>
              <div className="text-[52px] font-black tracking-tight leading-none mt-1">
                <AnimatedNumber value={profile.dailyGoalMl} unit={unit} />
              </div>
              <p className="text-[19px] font-bold text-white/95 mt-1.5">
                {hasEditedGoal
                  ? lang === 'zh'
                    ? '你的饮水目标'
                    : 'Your hydration goal'
                  : lang === 'zh'
                  ? '计算你的目标'
                  : 'Calculate your goal'}
              </p>
            </div>

            {/* 4 Interactive Parameter Rows (unselected required rows vibrate periodically matching 00:33!) */}
            <div className="relative z-10 space-y-3 my-auto w-full max-w-[300px] mx-auto">
              {[
                {
                  key: 'gender' as const,
                  label: genderLabel(),
                  filled: Boolean(profile.gender),
                  icon: <User className="w-5 h-5" />,
                },
                {
                  key: 'weight' as const,
                  label: weightChosen ? weightDisplay : lang === 'zh' ? '体重' : 'Weight',
                  filled: weightChosen,
                  icon: <Scale className="w-5 h-5" />,
                },
                {
                  key: 'activity' as const,
                  label: activityLabel(),
                  filled: true,
                  icon: <Activity className="w-5 h-5" />,
                },
                {
                  key: 'weather' as const,
                  label: weatherLabel(),
                  filled: true,
                  icon:
                    profile.weather === 'cool' ? (
                      <Snowflake className="w-5 h-5" />
                    ) : profile.weather === 'hot' ? (
                      <Sun className="w-5 h-5" />
                    ) : (
                      <CloudSun className="w-5 h-5" />
                    ),
                },
              ].map((row, idx) => (
                <motion.button
                  key={row.key}
                  animate={
                    !row.filled && !goalSheet
                      ? {
                          x: [0, -5, 5, -4, 4, -2, 2, 0],
                          rotate: [0, -0.9, 0.9, -0.6, 0.6, 0, 0, 0],
                          scale: [1, 1.016, 1.016, 1.01, 1.01, 1, 1, 1],
                        }
                      : { x: 0, rotate: 0, scale: 1 }
                  }
                  transition={
                    !row.filled && !goalSheet
                      ? {
                          duration: 0.56,
                          delay: 0.8 + idx * 0.22,
                          repeat: Infinity,
                          repeatDelay: 2.0,
                          ease: 'easeInOut',
                        }
                      : { duration: 0.2 }
                  }
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    sound.playTap();
                    setGoalSheet(row.key);
                  }}
                  className={`w-full px-5 py-3.5 rounded-full flex items-center justify-between transition-colors cursor-pointer ${
                    row.filled
                      ? 'bg-[#00D0FA]/90 text-white shadow-sm'
                      : 'bg-[#0099C2]/60 text-white/85 ring-1 ring-white/15'
                  }`}
                >
                  <span className="font-bold text-[15px]">{row.label}</span>
                  <span className="opacity-90">{row.icon}</span>
                </motion.button>
              ))}
            </div>

            {/* Bottom Custom Goal + Next */}
            <div className="relative z-10 flex flex-col items-center gap-3">
              <button
                onClick={() => {
                  sound.playTap();
                  setCustomGoalInput(String(profile.dailyGoalMl));
                  setGoalSheet('custom');
                }}
                className="text-[13px] font-semibold text-white/85 hover:text-white cursor-pointer"
              >
                {lang === 'zh' ? '自定义目标' : 'Custom goal'}
              </button>
              {!hasEditedGoal && (
                <button
                  onClick={() => {
                    sound.playTap();
                    setStep('benefits');
                  }}
                  className="px-8 py-2.5 rounded-full bg-white/20 hover:bg-white/30 text-white font-bold text-[14px] cursor-pointer"
                >
                  {lang === 'zh' ? '使用当前目标继续' : 'Continue with goal'}
                </button>
              )}
            </div>

            {/* Bottom Sheets for Gender / Weight / Activity / Weather / Custom Goal */}
            <AnimatePresence>
              {goalSheet && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setGoalSheet(null)}
                    className="absolute inset-0 bg-slate-900/40 z-30"
                  />
                  <motion.div
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    exit={{ y: '100%' }}
                    transition={{ type: 'spring', stiffness: 330, damping: 30 }}
                    className="absolute left-0 right-0 bottom-0 z-40 bg-white text-slate-900 rounded-t-[30px] px-5 pt-4 pb-7 shadow-2xl max-h-[75%] overflow-y-auto"
                  >
                    <div className="flex justify-end mb-1">
                      <button
                        onClick={() => setGoalSheet(null)}
                        className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {goalSheet === 'gender' && (
                      <div className="space-y-2.5">
                        {(
                          [
                            ['male', '男性', 'Male', '🧔'],
                            ['female', '女性', 'Female', '👩'],
                            ['pregnant', '怀孕', 'Pregnant', '🤰'],
                            ['breastfeeding', '母乳喂养', 'Breastfeeding', '🍼'],
                            ['unspecified', '不愿透露', 'Prefer not to say', '🙈'],
                          ] as const
                        ).map(([id, zh, en, emoji]) => (
                          <button
                            key={id}
                            onClick={() => {
                              sound.playTap();
                              recalcGoal({ gender: id, customGoalMl: null });
                              setGoalSheet(null);
                            }}
                            className={`w-full px-4 py-3.5 rounded-2xl flex items-center justify-between font-bold text-[15px] transition cursor-pointer ${
                              profile.gender === id
                                ? 'bg-cyan-50 text-cyan-700 ring-2 ring-cyan-400'
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-800'
                            }`}
                          >
                            <span>{lang === 'zh' ? zh : en}</span>
                            <span className="text-xl">{emoji}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {goalSheet === 'weight' && (
                      <div className="text-center">
                        <h4 className="text-[20px] font-extrabold mb-4">
                          {lang === 'zh' ? '体重' : 'Weight'}
                        </h4>
                        <div className="flex items-center justify-center gap-6 py-3">
                          <div className="flex flex-col items-center">
                            <input
                              type="range"
                              min={profile.weightUnit === 'kg' ? 35 : 80}
                              max={profile.weightUnit === 'kg' ? 150 : 330}
                              value={
                                profile.weightUnit === 'kg'
                                  ? profile.weightKg
                                  : kgToLb(profile.weightKg)
                              }
                              onChange={(e) => {
                                const val = Number(e.target.value);
                                const kg = profile.weightUnit === 'kg' ? val : lbToKg(val);
                                setWeightChosen(true);
                                recalcGoal({ weightKg: kg, customGoalMl: null });
                              }}
                              className="w-44 accent-[#00BCEB] cursor-pointer"
                            />
                            <div className="text-[32px] font-black text-[#00B8E6] tabular-nums mt-2">
                              {weightDisplay}
                            </div>
                          </div>
                          <div className="flex flex-col gap-1.5 bg-slate-100 p-1 rounded-2xl">
                            {(['kg', 'lb'] as const).map((u) => (
                              <button
                                key={u}
                                onClick={() => {
                                  sound.playTap();
                                  setProfile((p) => ({ ...p, weightUnit: u }));
                                }}
                                className={`px-3.5 py-1.5 rounded-xl text-[13px] font-bold cursor-pointer transition ${
                                  profile.weightUnit === u
                                    ? 'bg-white text-[#00B8E6] shadow-xs'
                                    : 'text-slate-500'
                                }`}
                              >
                                {u === 'kg' ? (lang === 'zh' ? '千克' : 'kg') : lang === 'zh' ? '磅' : 'lb'}
                              </button>
                            ))}
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            sound.playTap();
                            setWeightChosen(true);
                            recalcGoal({ weightKg: profile.weightKg, customGoalMl: null });
                            setGoalSheet(null);
                          }}
                          className="mt-4 px-10 py-3 rounded-full bg-[#1E293B] text-white font-bold text-[15px] cursor-pointer"
                        >
                          {lang === 'zh' ? '完成' : 'Done'}
                        </button>
                      </div>
                    )}

                    {goalSheet === 'activity' && (
                      <div className="space-y-2.5">
                        <h4 className="text-[20px] font-extrabold text-center mb-3">
                          {lang === 'zh' ? '每日活动' : 'Daily Activity'}
                        </h4>
                        {(
                          [
                            ['low', '低强度活动', '大多久坐不动的生活方式', 'Low activity', 'Mostly sedentary lifestyle', '🪑'],
                            ['medium', '中等强度活动', '每周偶尔锻炼或长距离散步', 'Moderate activity', 'Occasional workouts or walks', '👟'],
                            ['high', '高强度活动', '每周锻炼几次', 'High activity', 'Regular intense workouts', '🏋️'],
                          ] as const
                        ).map(([id, zh, zhSub, en, enSub, emoji]) => (
                          <button
                            key={id}
                            onClick={() => {
                              sound.playTap();
                              recalcGoal({ activity: id, customGoalMl: null });
                              setGoalSheet(null);
                            }}
                            className={`w-full px-4 py-3.5 rounded-2xl flex items-center justify-between text-left transition cursor-pointer ${
                              profile.activity === id
                                ? 'bg-cyan-50 ring-2 ring-cyan-400'
                                : 'bg-slate-50 hover:bg-slate-100'
                            }`}
                          >
                            <div>
                              <div className="font-bold text-[15px] text-slate-900">
                                {lang === 'zh' ? zh : en}
                              </div>
                              <div className="text-[12px] text-slate-400 mt-0.5">
                                {lang === 'zh' ? zhSub : enSub}
                              </div>
                            </div>
                            <span className="text-xl">{emoji}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {goalSheet === 'weather' && (
                      <div className="space-y-2.5">
                        <h4 className="text-[20px] font-extrabold text-center mb-3">
                          {lang === 'zh' ? '天气' : 'Weather'}
                        </h4>
                        {(
                          [
                            ['hot', '热', '感觉燥热、出汗较多', 'Hot', 'Dry heat or lots of sweating', '🌵'],
                            ['warm', '温热', '天气温暖，但不酷热', 'Warm', 'Pleasantly warm weather', '☀️'],
                            ['mild', '温', '体感舒适、温度适宜', 'Temperate', 'Comfortable mild weather', '⛅'],
                            ['cool', '凉', '感觉寒冷，需要多穿衣物保暖', 'Cool', 'Cold weather requiring layers', '❄️'],
                          ] as const
                        ).map(([id, zh, zhSub, en, enSub, emoji]) => (
                          <button
                            key={id}
                            onClick={() => {
                              sound.playTap();
                              recalcGoal({ weather: id, customGoalMl: null });
                              setGoalSheet(null);
                            }}
                            className={`w-full px-4 py-3.5 rounded-2xl flex items-center justify-between text-left transition cursor-pointer ${
                              profile.weather === id
                                ? 'bg-cyan-50 ring-2 ring-cyan-400'
                                : 'bg-slate-50 hover:bg-slate-100'
                            }`}
                          >
                            <div>
                              <div className="font-bold text-[15px] text-slate-900">
                                {lang === 'zh' ? zh : en}
                              </div>
                              <div className="text-[12px] text-slate-400 mt-0.5">
                                {lang === 'zh' ? zhSub : enSub}
                              </div>
                            </div>
                            <span className="text-xl">{emoji}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {goalSheet === 'custom' && (
                      <div className="text-center">
                        <h4 className="text-[20px] font-extrabold mb-3">
                          {lang === 'zh' ? '自定义每日目标 (ml)' : 'Custom Daily Goal (ml)'}
                        </h4>
                        <input
                          type="number"
                          min={500}
                          max={6000}
                          step={50}
                          value={customGoalInput}
                          onChange={(e) => setCustomGoalInput(e.target.value)}
                          className="w-44 text-center text-[28px] font-black text-[#00B8E6] border-b-2 border-cyan-400 focus:outline-none py-1 tabular-nums"
                        />
                        <div className="mt-5">
                          <button
                            onClick={() => {
                              const parsed = parseInt(customGoalInput, 10);
                              if (!Number.isNaN(parsed) && parsed >= 500) {
                                sound.playTap();
                                recalcGoal({ customGoalMl: Math.min(6000, parsed) });
                                setGoalSheet(null);
                              }
                            }}
                            className="px-10 py-3 rounded-full bg-[#1E293B] text-white font-bold text-[15px] cursor-pointer"
                          >
                            {lang === 'zh' ? '保存目标' : 'Save Goal'}
                          </button>
                        </div>
                      </div>
                    )}

                    <p className="text-center text-[11px] text-slate-400 mt-4">
                      {lang === 'zh'
                        ? '不会收集或共享你的个人信息'
                        : 'Your personal info is never collected or shared'}
                    </p>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* ======================== 5. BENEFITS COMPARISON (00:59 - 01:02) ======================== */}
        {step === 'benefits' && (
          <motion.div
            key="benefits"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.35 }}
            className="w-full h-full flex flex-col justify-between pt-12 pb-9 px-4 bg-white"
          >
            <h2 className="text-[26px] font-extrabold text-center text-slate-900 px-2">
              {lang === 'zh' ? '每天都保持最佳状态' : 'Feel your best every day'}
            </h2>

            {/* Two side-by-side cards with central floating → arrow */}
            <div className="relative grid grid-cols-2 gap-3 my-auto py-3">
              {/* Left Card: Dehydrated */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="rounded-[26px] bg-[#E5E1F8] p-4 flex flex-col justify-between min-h-[390px] overflow-hidden"
              >
                <div>
                  <h3 className="text-[17px] font-extrabold text-slate-900 mb-3">
                    {lang === 'zh' ? '身体缺水时' : 'Dehydrated'}
                  </h3>
                  <ul className="space-y-2.5 text-[12.5px] font-semibold text-slate-700 leading-snug">
                    {(lang === 'zh'
                      ? ['白天持续感到疲惫', '对压力更敏感', '脑雾和头痛']
                      : ['Tired all day', 'More sensitive to stress', 'Brain fog & headaches']
                    ).map((txt) => (
                      <li key={txt} className="flex items-start gap-1.5">
                        <span className="text-slate-400 font-bold">×</span>
                        <span>{txt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="relative flex justify-center -mb-5 mt-3">
                  <motion.div
                    animate={{ rotate: [-3, 3, -3] }}
                    transition={{ duration: 2.6, repeat: Infinity }}
                    className="w-40 h-40"
                  >
                    <CrocodileCharacter variant="dizzy" animateWave={false} className="w-full h-full" />
                  </motion.div>
                </div>
              </motion.div>

              {/* Right Card: Well Hydrated */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="rounded-[26px] bg-gradient-to-b from-[#66E3F8] to-[#3CD4F2] p-4 flex flex-col justify-between min-h-[390px] overflow-hidden relative"
              >
                {/* Rainbow wave accent */}
                <div className="absolute -right-8 bottom-0 w-28 h-28 rounded-full border-[8px] border-amber-300/80 pointer-events-none" />
                <div className="absolute -right-4 bottom-0 w-20 h-20 rounded-full border-[8px] border-rose-400/80 pointer-events-none" />

                <div className="relative z-10">
                  <h3 className="text-[17px] font-extrabold text-slate-900 mb-3">
                    {lang === 'zh' ? '多喝水时' : 'Hydrated'}
                  </h3>
                  <ul className="space-y-2.5 text-[12.5px] font-semibold text-slate-800 leading-snug">
                    {(lang === 'zh'
                      ? ['醒来时神清气爽', '更加平静，更有掌控感', '更专注，完成更多事情']
                      : ['Wake up refreshed', 'Calmer & more in control', 'Sharper focus all day']
                    ).map((txt) => (
                      <li key={txt} className="flex items-start gap-1.5">
                        <span className="w-4 h-4 rounded-full bg-[#00A8E8] text-white flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5 stroke-[3.5]" />
                        </span>
                        <span>{txt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="relative z-10 flex justify-center -mb-5 mt-3">
                  <motion.div
                    animate={{ y: [0, -7, 0] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                    className="w-40 h-40"
                  >
                    <CrocodileCharacter variant="sunglasses" showDroplet className="w-full h-full" />
                  </motion.div>
                </div>
              </motion.div>

              {/* Center floating → arrow badge */}
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center text-slate-700 font-bold text-lg z-20">
                →
              </div>
            </div>

            <div className="flex justify-center">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  sound.playTap();
                  setStep('personalizing');
                }}
                className="px-11 py-4 rounded-full bg-[#1E293B] text-white font-bold text-[17px] shadow-lg cursor-pointer"
              >
                {lang === 'zh' ? '感觉超棒！' : 'Sounds great!'}
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* ======================== 6. PERSONALIZING LOADER (01:03 - 01:10) ======================== */}
        {step === 'personalizing' && (
          <motion.div
            key="personalizing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full h-full flex flex-col items-center justify-center px-8 bg-white"
          >
            <RadialDotWaveLoader activePhase={loaderPhase} />

            <div className="w-full max-w-[290px] space-y-5 mt-10">
              {[
                {
                  label: lang === 'zh' ? '正在分析你的数据' : 'Analyzing your data',
                  color: '#00BCEB',
                  track: '#E0F7FE',
                  pct: barProgress[0],
                },
                {
                  label: lang === 'zh' ? '正在个性化目标' : 'Personalizing your goal',
                  color: '#2563EB',
                  track: '#DBEAFE',
                  pct: barProgress[1],
                },
                {
                  label: lang === 'zh' ? '正在与鳄鱼互动' : 'Waking up your Crocodile',
                  color: '#EC4899',
                  track: '#FCE7F3',
                  pct: barProgress[2],
                },
              ].map((item) => (
                <div key={item.label}>
                  <div className="text-[14px] font-bold mb-1.5" style={{ color: item.color }}>
                    {item.label}
                  </div>
                  <div className="flex items-center gap-3">
                    <div
                      className="flex-1 h-2.5 rounded-full overflow-hidden"
                      style={{ backgroundColor: item.track }}
                    >
                      <div
                        className="h-full rounded-full transition-[width] duration-75"
                        style={{ width: `${item.pct}%`, backgroundColor: item.color }}
                      />
                    </div>
                    <div className="w-9 flex justify-end">
                      {item.pct >= 100 ? (
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                          className="w-6 h-6 rounded-full text-white flex items-center justify-center"
                          style={{ backgroundColor: item.color }}
                        >
                          <Check className="w-3.5 h-3.5 stroke-[3.2]" />
                        </motion.span>
                      ) : (
                        <span
                          className="text-[12px] font-bold tabular-nums"
                          style={{ color: item.color }}
                        >
                          {item.pct}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* ======================== 7. PRO SHOWCASE / WELCOME OFFER (01:11 - 01:19) ======================== */}
        {step === 'pro-offer' && (
          <motion.div
            key="pro-offer"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="w-full h-full flex flex-col bg-white overflow-y-auto no-scrollbar"
          >
            {/* Sticky close button */}
            <div className="sticky top-0 z-20 flex justify-end px-5 pt-11 pb-1 bg-white/85 backdrop-blur-sm">
              <button
                onClick={() => {
                  sound.playTap();
                  onComplete();
                }}
                aria-label="Enter App"
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-6 pb-10">
              {/* Cycling animated hero illustration */}
              <div className="h-32 flex flex-col items-center justify-center">
                <AnimatePresence mode="wait">
                  {heroSlide === 0 ? (
                    <motion.div
                      key="drinks"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="flex flex-col items-center"
                    >
                      <div className="flex items-end gap-2">
                        <DrinkMiniIcon drink={DRINKS[0]} className="w-10 h-12" />
                        <DrinkMiniIcon drink={DRINKS[3]} className="w-12 h-14 -translate-y-1" />
                        <DrinkMiniIcon drink={DRINKS[1]} className="w-10 h-12" />
                      </div>
                      <span className="text-[13px] font-bold text-emerald-600 mt-1.5">
                        ✓ {lang === 'zh' ? '跟踪 150 多种饮料' : 'Track 150+ beverages'}
                      </span>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="crocs"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="flex flex-col items-center"
                    >
                      <div className="flex items-center -space-x-4">
                        <CrocodileCharacter variant="classic" className="w-20 h-20" />
                        <CrocodileCharacter variant="surfboard" className="w-24 h-24 z-10" />
                        <CrocodileCharacter variant="party" className="w-20 h-20" />
                      </div>
                      <span className="text-[13px] font-bold text-amber-600">
                        ✓ {lang === 'zh' ? '9 个有趣的健康挑战' : '9 fun healthy challenges'}
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <h2 className="text-[24px] font-extrabold text-center text-slate-900 mt-1">
                {lang === 'zh' ? '成为饮水达人！' : 'Become a Hydration Pro!'}
              </h2>

              {/* Plan Cards */}
              <div className="space-y-3 mt-5">
                <button
                  onClick={() => {
                    sound.playTap();
                    setSelectedPlan('lifetime');
                  }}
                  className={`relative w-full text-left p-4 rounded-2xl transition cursor-pointer ${
                    selectedPlan === 'lifetime'
                      ? 'bg-[#00BCEB] text-white shadow-md'
                      : 'bg-cyan-50 text-slate-800'
                  }`}
                >
                  <span className="absolute -top-2.5 right-3 px-2.5 py-0.5 rounded-full bg-rose-500 text-white text-[11px] font-extrabold">
                    -53% {lang === 'zh' ? '即将结束' : 'Limited'}
                  </span>
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center ${
                        selectedPlan === 'lifetime' ? 'bg-white text-[#00BCEB]' : 'border-2 border-cyan-300'
                      }`}
                    >
                      {selectedPlan === 'lifetime' && <Check className="w-3.5 h-3.5 stroke-[3.5]" />}
                    </span>
                    <div>
                      <div className="font-extrabold text-[16px]">
                        {lang === 'zh' ? '一次付费，终身' : 'One-time, Lifetime'}
                      </div>
                      <div className="text-[12.5px] opacity-90 mt-0.5">
                        <span className="line-through mr-1.5 opacity-75">¥188.00</span>
                        <span className="font-bold">¥88.00</span>{' '}
                        {lang === 'zh' ? '无周期性付款' : 'No recurring billing'}
                      </div>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => {
                    sound.playTap();
                    setSelectedPlan('yearly');
                  }}
                  className={`w-full text-left p-4 rounded-2xl transition cursor-pointer ${
                    selectedPlan === 'yearly'
                      ? 'bg-[#00BCEB] text-white shadow-md'
                      : 'bg-cyan-50 text-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center ${
                        selectedPlan === 'yearly' ? 'bg-white text-[#00BCEB]' : 'border-2 border-cyan-300'
                      }`}
                    >
                      {selectedPlan === 'yearly' && <Check className="w-3.5 h-3.5 stroke-[3.5]" />}
                    </span>
                    <div>
                      <div className="font-extrabold text-[16px]">
                        {lang === 'zh' ? '按年' : 'Yearly'}
                      </div>
                      <div className="text-[12.5px] opacity-85 mt-0.5">
                        {lang === 'zh' ? '3天免费，之后 ¥68.00/年' : '3-day free trial, then ¥68/yr'}
                      </div>
                    </div>
                  </div>
                </button>
              </div>

              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  sound.playCelebrate();
                  onComplete();
                }}
                className="w-full py-4 mt-5 rounded-full bg-[#1E293B] text-white font-bold text-[17px] shadow-lg cursor-pointer"
              >
                {lang === 'zh' ? '继续进入 Crocodile' : 'Continue to Crocodile'}
              </motion.button>

              {/* Golden Laurel Award Badge (01:11) */}
              <div className="flex items-center justify-between mt-7 px-1">
                <div className="text-[10px] font-bold text-slate-400 leading-tight space-y-0.5">
                  <div>Forbes</div>
                  <div>TechCrunch</div>
                  <div>VOGUE</div>
                </div>
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-amber-200 via-yellow-300 to-amber-400 flex flex-col items-center justify-center text-amber-900 shadow-inner p-2 text-center">
                  <Award className="w-5 h-5 mb-0.5" />
                  <span className="text-[10px] font-black leading-tight">
                    {lang === 'zh' ? '年度精选' : 'Design Award'}
                  </span>
                  <span className="text-[9px] font-bold opacity-80">Crocodile</span>
                </div>
                <div className="text-center">
                  <div className="text-[13px] font-extrabold text-amber-500">200,000+</div>
                  <div className="text-[11px] text-amber-400 tracking-tighter">★★★★★</div>
                  <div className="text-[10px] text-slate-400 font-semibold">
                    {lang === 'zh' ? '好评' : 'Ratings'}
                  </div>
                </div>
              </div>

              {/* Feature highlights list (01:17 - 01:19) */}
              <div className="mt-7 space-y-3.5">
                <h3 className="text-[16px] font-extrabold text-center text-slate-900">
                  {lang === 'zh' ? '你将获得的功能' : "What you'll get"}
                </h3>
                {[
                  {
                    icon: <Droplets className="w-5 h-5 text-cyan-500" />,
                    title: lang === 'zh' ? '40+ 种最常见的饮料' : '40+ popular drinks',
                    desc: lang === 'zh' ? '科学换算水、绿茶、咖啡、果汁与牛奶补水系数' : 'Smart hydration ratios for water, tea, coffee & more',
                  },
                  {
                    icon: <Sparkles className="w-5 h-5 text-emerald-500" />,
                    title: lang === 'zh' ? '可爱鳄鱼角色家族' : 'Adorable Crocodile family',
                    desc: lang === 'zh' ? '以全新趣味水位填充动画完成每日目标' : 'Watch your crocodile fill up with every sip',
                  },
                ].map((f) => (
                  <div key={f.title} className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50">
                    <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center shadow-2xs flex-shrink-0">
                      {f.icon}
                    </div>
                    <div>
                      <div className="text-[14px] font-bold text-slate-800">{f.title}</div>
                      <div className="text-[12px] text-slate-500 mt-0.5">{f.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
