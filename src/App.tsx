import React, { useEffect, useState } from 'react';
import { DRINKS } from './data/catalog';
import { CrocVariantId, DrinkLog, DrinkType, Language, OnboardingStep, Unit, UserProfile } from './types';
import { sound } from './utils/sound';
import { OnboardingFlow } from './components/onboarding/OnboardingFlow';
import { MainHomeScreen } from './components/home/MainHomeScreen';
import { AnimationShowcase } from './components/home/AnimationShowcase';

const STORAGE_KEY = 'crocodile_hydration_v1';

interface SavedState {
  step: OnboardingStep;
  lang: Language;
  unit: Unit;
  profile: UserProfile;
  logs: DrinkLog[];
  activeVariant: CrocVariantId;
}

const DEFAULT_PROFILE: UserProfile = {
  gender: null,
  weightKg: 65,
  weightUnit: 'kg',
  activity: 'medium',
  weather: 'mild',
  dailyGoalMl: 2000,
  customGoalMl: null,
  remindersEnabled: false,
};

function loadInitial(): SavedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedState>;
      return {
        step: parsed.step ?? 'welcome',
        lang: parsed.lang ?? 'zh',
        unit: parsed.unit ?? 'ml',
        profile: { ...DEFAULT_PROFILE, ...(parsed.profile ?? {}) },
        logs: Array.isArray(parsed.logs) ? parsed.logs : [],
        activeVariant: parsed.activeVariant ?? 'classic',
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    step: 'welcome',
    lang: 'zh',
    unit: 'ml',
    profile: DEFAULT_PROFILE,
    logs: [],
    activeVariant: 'classic',
  };
}

export function App() {
  const initial = loadInitial();
  const [step, setStep] = useState<OnboardingStep>(initial.step);
  const [lang, setLang] = useState<Language>(initial.lang);
  const [unit, setUnit] = useState<Unit>(initial.unit);
  const [profile, setProfile] = useState<UserProfile>(initial.profile);
  const [logs, setLogs] = useState<DrinkLog[]>(initial.logs);
  const [activeVariant, setActiveVariant] = useState<CrocVariantId>(initial.activeVariant);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showcaseOpen, setShowcaseOpen] = useState(false);

  useEffect(() => {
    try {
      const payload: SavedState = { step, lang, unit, profile, logs, activeVariant };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [step, lang, unit, profile, logs, activeVariant]);

  const handleAddDrink = (drink: DrinkType, volumeMl: number) => {
    const effectiveMl = Math.round(volumeMl * drink.hydrationFactor);
    const entry: DrinkLog = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      drinkId: drink.id,
      volumeMl,
      effectiveMl,
      timestamp: Date.now(),
    };
    setLogs((prev) => [...prev, entry]);
  };

  const handleLogFirstDrink = (ml: number) => {
    handleAddDrink(DRINKS[0], ml);
  };

  const handleDeleteLog = (id: string) => {
    setLogs((prev) => prev.filter((item) => item.id !== id));
  };

  const handleUndoLast = () => {
    setLogs((prev) => prev.slice(0, -1));
  };

  const firstDrinkMl = logs.length > 0 ? logs[0].volumeMl : 0;

  const quickNavSteps: Array<{ id: OnboardingStep; label: string }> = [
    { id: 'welcome', label: '1. 欢迎页' },
    { id: 'first-drink', label: '2. 首次喝水' },
    { id: 'reminders', label: '3. 智能提醒' },
    { id: 'goal', label: '4. 目标计算' },
    { id: 'benefits', label: '5. 状态对比' },
    { id: 'personalizing', label: '6. 个性化加载' },
    { id: 'pro-offer', label: '7. 达人展示' },
    { id: 'done', label: '8. 主屏幕' },
  ];

  return (
    <div className="min-h-screen w-full bg-[#EEF3F7] sm:py-5 sm:px-4 flex flex-col lg:flex-row items-center justify-center gap-6">
      {/* Desktop-only Quick Flow Switcher Sidebar for effortless previewing of every step */}
      <div className="hidden lg:flex flex-col w-56 bg-white/85 backdrop-blur-md rounded-3xl p-4 shadow-sm border border-slate-200/70">
        <div className="flex items-center gap-2.5 mb-3 pb-3 border-b border-slate-100">
          <div className="w-8 h-8 rounded-xl bg-emerald-100 flex items-center justify-center text-lg">
            🐊
          </div>
          <div>
            <div className="font-extrabold text-[15px] text-slate-900 leading-tight">Crocodile</div>
            <div className="text-[11px] font-semibold text-slate-400">页面流程快捷预览</div>
          </div>
        </div>
        <div className="space-y-1">
          {quickNavSteps.map((item) => {
            const active = step === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  sound.playTap();
                  setShowcaseOpen(false);
                  setStep(item.id);
                }}
                className={`w-full text-left px-3 py-2 rounded-xl text-[13px] font-bold transition cursor-pointer ${
                  !showcaseOpen && active
                    ? 'bg-[#00BCEB] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            onClick={() => {
              sound.playDrop();
              setShowcaseOpen(true);
            }}
            className={`w-full text-left px-3 py-2 rounded-xl text-[13px] font-extrabold transition cursor-pointer mt-2 ${
              showcaseOpen
                ? 'bg-emerald-500 text-white shadow-xs'
                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
            }`}
          >
            ✨ 3个专属动画演示
          </button>
        </div>
        <button
          onClick={() => {
            sound.playTap();
            setLogs([]);
            setProfile(DEFAULT_PROFILE);
            setStep('welcome');
          }}
          className="mt-4 w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-[12px] font-bold cursor-pointer"
        >
          重置演示状态
        </button>
      </div>

      {/* Responsive iPhone-Proportioned App Viewport */}
        <div
          className={`relative w-full h-screen sm:w-[393px] sm:h-[844px] sm:max-h-[94vh] sm:rounded-[48px] sm:shadow-[0_24px_70px_rgba(15,23,42,0.18)] sm:ring-[10px] sm:ring-slate-900 overflow-hidden flex flex-col transition-colors duration-300 ${
            !showcaseOpen && step === 'goal' ? 'bg-[#00C0EE]' : 'bg-white'
          }`}
        >
        {/* Subtle iOS Status Bar / Dynamic Island on desktop preview */}
        <div className="hidden sm:flex items-center justify-between px-7 pt-3 pb-1 text-[12px] font-bold bg-transparent z-50 pointer-events-none absolute top-0 left-0 right-0">
          <span className={!showcaseOpen && step === 'goal' ? 'text-white' : 'text-slate-800'}>21:54</span>
          <div className="w-[104px] h-[28px] rounded-full bg-slate-950" />
          <div className={`flex items-center gap-1 text-[11px] ${!showcaseOpen && step === 'goal' ? 'text-white' : 'text-slate-800'}`}>
            <span>5G</span>
            <span>🔋</span>
          </div>
        </div>

        {/* App Viewport Content (edge-to-edge so backdrops & cyan ocean fill 100%) */}
        <div className="flex-1 w-full h-full relative overflow-hidden">
          {showcaseOpen ? (
            <AnimationShowcase lang={lang} onBack={() => setShowcaseOpen(false)} />
          ) : step !== 'done' ? (
            <OnboardingFlow
              step={step}
              setStep={setStep}
              lang={lang}
              setLang={setLang}
              unit={unit}
              setUnit={setUnit}
              profile={profile}
              setProfile={setProfile}
              firstDrinkMl={firstDrinkMl}
              onLogFirstDrink={handleLogFirstDrink}
              onComplete={() => setStep('done')}
            />
          ) : (
            <MainHomeScreen
              logs={logs}
              onAddDrink={handleAddDrink}
              onDeleteLog={handleDeleteLog}
              onUndoLast={handleUndoLast}
              profile={profile}
              setProfile={setProfile}
              unit={unit}
              setUnit={setUnit}
              lang={lang}
              setLang={setLang}
              activeVariant={activeVariant}
              setActiveVariant={setActiveVariant}
              soundEnabled={soundEnabled}
              setSoundEnabled={setSoundEnabled}
              onReplayOnboarding={() => setStep('welcome')}
              onOpenGoalCalculator={() => setStep('goal')}
              onOpenShowcase={() => setShowcaseOpen(true)}
            />
          )}
        </div>

        {/* Home Indicator Bar */}
        <div className="hidden sm:flex justify-center pb-2 pt-1 bg-transparent pointer-events-none absolute bottom-0 left-0 right-0 z-50">
          <div className={`w-32 h-1 rounded-full ${step === 'goal' ? 'bg-white/40' : 'bg-slate-900/20'}`} />
        </div>
      </div>
    </div>
  );
}

export default App;
