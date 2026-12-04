import React from 'react';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Globe,
  RotateCcw,
  Ruler,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Language, Unit, UserProfile } from '../../types';
import { formatVolume } from '../../utils/hydration';
import { sound } from '../../utils/sound';
import { CrocodileCharacter, CrocodileFaceIcon } from '../graphics/CrocodileArt';
import { AlarmClockArt } from '../graphics/OnboardingGraphics';

interface SettingsModalProps {
  profile: UserProfile;
  setProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  unit: Unit;
  setUnit: (unit: Unit) => void;
  lang: Language;
  setLang: (lang: Language) => void;
  soundEnabled: boolean;
  setSoundEnabled: (v: boolean) => void;
  onOpenCharacters: () => void;
  onReplayOnboarding: () => void;
  onOpenGoalEdit: () => void;
  onOpenShowcase: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  profile,
  setProfile,
  unit,
  setUnit,
  lang,
  setLang,
  soundEnabled,
  setSoundEnabled,
  onOpenCharacters,
  onReplayOnboarding,
  onOpenGoalEdit,
  onOpenShowcase,
  onClose,
}) => {
  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', stiffness: 320, damping: 32 }}
      className="absolute inset-0 z-50 bg-[#F7F8FA] flex flex-col overflow-y-auto no-scrollbar"
    >
      {/* Sticky Header (01:58) */}
      <div className="sticky top-0 z-20 flex items-center justify-between px-5 pt-11 pb-3 bg-[#F7F8FA]/90 backdrop-blur-md">
        <button
          onClick={() => {
            sound.playTap();
            onClose();
          }}
          className="w-10 h-10 rounded-full bg-white shadow-xs flex items-center justify-center text-slate-700 cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <span className="px-4 py-1.5 rounded-full bg-white text-[13px] font-bold text-slate-700 shadow-xs">
          {lang === 'zh' ? 'Crocodile 设置' : 'Crocodile Settings'}
        </span>
      </div>

      <div className="px-5 pb-12 space-y-4">
        {/* Reminders Card (01:58) */}
        <div className="relative rounded-[26px] bg-gradient-to-br from-[#DDF9FE] to-[#C8F3FC] p-5 overflow-hidden">
          <div className="max-w-[66%] relative z-10">
            <h3 className="text-[20px] font-extrabold text-cyan-700">
              {lang === 'zh' ? '提醒' : 'Reminders'}
            </h3>
            <p className="text-[12.5px] text-cyan-800/80 font-medium mt-1 leading-relaxed">
              {profile.remindersEnabled
                ? lang === 'zh'
                  ? '已开启智能喝水提醒，每 2 小时温和提醒你喝水。'
                  : 'Smart reminders are active every 2 hours.'
                : lang === 'zh'
                ? '开启智能通知，再也不会忘记给小鳄鱼补水啦。'
                : 'Enable smart notifications so you never miss a sip.'}
            </p>
            <button
              onClick={() => {
                sound.playTap();
                setProfile((p) => ({ ...p, remindersEnabled: !p.remindersEnabled }));
              }}
              className={`mt-3.5 px-5 py-2 rounded-full text-[13px] font-bold text-white shadow-xs cursor-pointer transition ${
                profile.remindersEnabled ? 'bg-emerald-500' : 'bg-rose-500'
              }`}
            >
              {profile.remindersEnabled
                ? lang === 'zh'
                  ? '已开启提醒 ✓'
                  : 'Reminders On ✓'
                : lang === 'zh'
                ? '开启提醒'
                : 'Enable Reminders'}
            </button>
          </div>
          <div className="absolute right-2 bottom-2 pointer-events-none">
            <AlarmClockArt />
          </div>
        </div>

        {/* Daily Goal Card (01:58) */}
        <button
          onClick={() => {
            sound.playTap();
            onOpenGoalEdit();
          }}
          className="relative w-full text-left rounded-[26px] bg-gradient-to-r from-[#00BCEB] to-[#00A8DA] p-5 text-white overflow-hidden shadow-sm cursor-pointer active:scale-[0.98] transition"
        >
          <div className="relative z-10 flex items-center justify-between">
            <div>
              <div className="text-[32px] font-black leading-none tabular-nums">
                {formatVolume(profile.dailyGoalMl, unit)}
              </div>
              <div className="text-[14px] font-bold mt-1.5 opacity-95">
                {lang === 'zh' ? '推荐目标' : 'Recommended goal'}
              </div>
              <div className="text-[12px] opacity-80 mt-0.5">
                {lang === 'zh' ? '更改体重、日常活动或天气' : 'Adjust weight, activity or weather'}
              </div>
            </div>
            <ChevronRight className="w-5 h-5 opacity-80" />
          </div>
          <div className="absolute right-4 -bottom-3 w-28 h-16 opacity-30 pointer-events-none">
            <CrocodileCharacter variant="swimming" className="w-full h-full" />
          </div>
        </button>

        {/* Grouped Interactive Settings */}
        <div className="bg-white rounded-[24px] divide-y divide-slate-100 shadow-2xs overflow-hidden">
          <button
            onClick={() => {
              sound.playTap();
              onOpenCharacters();
            }}
            className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <CrocodileFaceIcon className="w-9 h-9 rounded-xl" />
              <span className="font-bold text-[15px] text-slate-800">
                {lang === 'zh' ? '鳄鱼角色图鉴' : 'Crocodile Characters'}
              </span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>

          <button
            onClick={() => {
              sound.playTap();
              setUnit(unit === 'ml' ? 'oz' : 'ml');
            }}
            className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center">
                <Ruler className="w-5 h-5" />
              </div>
              <span className="font-bold text-[15px] text-slate-800">
                {lang === 'zh' ? '测量单位' : 'Measurement Unit'}
              </span>
            </div>
            <span className="text-[14px] font-bold text-[#00B8E6]">{unit}</span>
          </button>

          <button
            onClick={() => {
              const next = !soundEnabled;
              setSoundEnabled(next);
              sound.enabled = next;
              if (next) sound.playDrop();
            }}
            className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-500 flex items-center justify-center">
                {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
              </div>
              <span className="font-bold text-[15px] text-slate-800">
                {lang === 'zh' ? '水声与动效反馈' : 'Water Sounds & Motion'}
              </span>
            </div>
            <span className="text-[13px] font-bold text-slate-500">
              {soundEnabled ? (lang === 'zh' ? '开' : 'On') : lang === 'zh' ? '关' : 'Off'}
            </span>
          </button>

          <button
            onClick={() => {
              sound.playTap();
              setLang(lang === 'zh' ? 'en' : 'zh');
            }}
            className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center">
                <Globe className="w-5 h-5" />
              </div>
              <span className="font-bold text-[15px] text-slate-800">
                {lang === 'zh' ? '语言' : 'Language'}
              </span>
            </div>
            <span className="text-[13px] font-bold text-slate-500">
              {lang === 'zh' ? '简体中文' : 'English'}
            </span>
          </button>

          <button
            onClick={() => {
              sound.playDrop();
              onOpenShowcase();
            }}
            className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <span className="font-bold text-[15px] text-slate-800">
                {lang === 'zh' ? '3 个专属动画演示' : '3 Motion Showcase'}
              </span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>

          <button
            onClick={() => {
              sound.playTap();
              onReplayOnboarding();
            }}
            className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <RotateCcw className="w-5 h-5" />
              </div>
              <span className="font-bold text-[15px] text-slate-800">
                {lang === 'zh' ? '重新体验完整引导页' : 'Replay Onboarding Flow'}
              </span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>
        </div>

        {/* Our Apps Horizontal Showcase (02:05 - 02:10) */}
        <div className="pt-2">
          <h4 className="text-[18px] font-extrabold text-slate-900 mb-3">
            {lang === 'zh' ? 'Crocodile 家族应用' : 'Crocodile Family'}
          </h4>
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
            {[
              {
                name: lang === 'zh' ? '卡路里鳄鱼' : 'Calorie Croc',
                desc: lang === 'zh' ? '拍照记录每日营养与轻食习惯' : 'Snap meals to track nutrition',
                bg: 'from-emerald-100 to-emerald-50',
                btn: 'bg-emerald-600',
                badge: '🥗',
              },
              {
                name: lang === 'zh' ? '正念鳄鱼' : 'Mindful Croc',
                desc: lang === 'zh' ? '专注睡眠、冥想与深呼吸调节' : 'Calm breathing & sleep focus',
                bg: 'from-sky-100 to-cyan-50',
                btn: 'bg-sky-500',
                badge: '🫧',
              },
            ].map((app) => (
              <div
                key={app.name}
                className={`w-52 flex-shrink-0 rounded-[24px] bg-gradient-to-b ${app.bg} p-4 text-center`}
              >
                <div className="w-14 h-14 mx-auto rounded-2xl bg-white shadow-xs flex items-center justify-center mb-2">
                  <CrocodileFaceIcon className="w-12 h-12" />
                </div>
                <div className="font-extrabold text-[15px] text-slate-900">{app.name}</div>
                <p className="text-[11.5px] text-slate-600 mt-1 leading-snug">{app.desc}</p>
                <span
                  className={`inline-flex items-center gap-1 mt-3 px-4 py-1.5 rounded-full text-white text-[12px] font-bold ${app.btn}`}
                >
                  <Sparkles className="w-3 h-3" />
                  {lang === 'zh' ? '即将推出' : 'Coming soon'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center text-[11px] text-slate-400 pt-2">
          Crocodile · v1.0.0 · 100% Code-Driven Motion
        </div>
      </div>
    </motion.div>
  );
};
