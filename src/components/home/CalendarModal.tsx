import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { DRINKS } from '../../data/catalog';
import { DrinkLog, Language, Unit } from '../../types';
import { formatVolume } from '../../utils/hydration';
import { sound } from '../../utils/sound';
import { LiquidCrocodile, LiquidLayer } from '../graphics/CrocodileArt';
import { DrinkMiniIcon } from '../graphics/DrinkGlass';

interface CalendarModalProps {
  logs: DrinkLog[];
  totalEffectiveMl: number;
  dailyGoalMl: number;
  layers: LiquidLayer[];
  streakDays: number;
  unit: Unit;
  lang: Language;
  onDeleteLog: (id: string) => void;
  onQuickAdd: () => void;
  onClose: () => void;
}

export const CalendarModal: React.FC<CalendarModalProps> = ({
  logs,
  totalEffectiveMl,
  dailyGoalMl,
  layers,
  streakDays,
  unit,
  lang,
  onDeleteLog,
  onQuickAdd,
  onClose,
}) => {
  const [badgeFlipped, setBadgeFlipped] = useState(false);
  const [editMode, setEditMode] = useState(false);

  const pct = Math.min(999, Math.round((totalEffectiveMl / Math.max(1, dailyGoalMl)) * 100));
  const weekdays = lang === 'zh' ? ['日', '一', '二', '三', '四', '五', '六'] : ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const today = 4; // Matches Dec 4, 2026 in the recording
  const days = Array.from({ length: 31 }, (_, i) => i + 1);
  // Dec 1, 2026 is Tuesday -> 2 leading empty cells
  const leadingEmpty = 2;

  return (
    <motion.div
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={{ type: 'spring', stiffness: 320, damping: 30 }}
      className="absolute inset-0 z-50 bg-white flex flex-col overflow-y-auto no-scrollbar"
    >
      {/* Top close button */}
      <div className="sticky top-0 z-20 flex justify-end px-5 pt-11 bg-white/90 backdrop-blur-sm">
        <button
          onClick={() => {
            sound.playTap();
            onClose();
          }}
          className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-6 pb-10">
        {/* Interactive Flippable Cyan Droplet Badge (01:53 -> 01:55) */}
        <div className="flex justify-center pt-2 mb-5">
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={() => {
              sound.playDrop();
              setBadgeFlipped((f) => !f);
            }}
            animate={{ rotateY: badgeFlipped ? 180 : 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className="relative w-24 h-24 rounded-full bg-[#00BCEB] text-white shadow-lg flex flex-col items-center justify-center cursor-pointer"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Little top water droplet tip */}
            <div className="w-5 h-5 bg-[#00BCEB] rotate-45 -mt-3 mb-0.5 rounded-xs absolute -top-0.5" />
            <div
              className="flex flex-col items-center justify-center"
              style={{ transform: badgeFlipped ? 'rotateY(180deg)' : 'none' }}
            >
              <span className="text-[28px] font-black leading-none tabular-nums">
                {badgeFlipped ? `${pct}%` : streakDays}
              </span>
              <span className="text-[10px] font-bold opacity-90 mt-1">
                {badgeFlipped
                  ? lang === 'zh'
                    ? '今天的饮水量'
                    : "Today's intake"
                  : lang === 'zh'
                  ? '天连续签到'
                  : 'day streak'}
              </span>
            </div>
          </motion.button>
        </div>

        {/* Month Title */}
        <h3 className="text-[17px] font-extrabold text-center text-slate-900 mb-4">
          {lang === 'zh' ? '2026年12月4日' : 'December 4, 2026'}
        </h3>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-y-2.5 text-center text-[13px] mb-6">
          {weekdays.map((d) => (
            <div key={d} className="font-bold text-[#00BCEB]">
              {d}
            </div>
          ))}
          {Array.from({ length: leadingEmpty }).map((_, i) => (
            <div key={`empty-${i}`} />
          ))}
          {days.map((day) => {
            const isToday = day === today;
            const isPast = day < today;
            return (
              <div key={day} className="flex items-center justify-center">
                {isToday ? (
                  <span className="w-8 h-8 rounded-full bg-[#1E293B] text-white font-extrabold flex items-center justify-center shadow-xs">
                    {day}
                  </span>
                ) : isPast ? (
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-200 inline-block" />
                ) : (
                  <span className="text-slate-400 font-semibold tabular-nums">{day}</span>
                )}
              </div>
            );
          })}
        </div>

        {/* Mini Liquid Crocodile Summary */}
        <div className="flex flex-col items-center py-2">
          <LiquidCrocodile
            percentage={pct}
            layers={layers}
            revealOnFull={false}
            className="w-24 h-24"
          />
          <div className="text-[22px] font-extrabold text-[#00B8E6] tabular-nums mt-1">
            {formatVolume(totalEffectiveMl, unit)}
          </div>
          <div className="text-[12px] text-slate-400 font-semibold">
            {lang === 'zh' ? `进水量 · ${pct}% 的目标` : `Intake · ${pct}% of goal`}
          </div>

          {/* Action Pills: Edit & Add Missed */}
          <div className="flex items-center gap-3 mt-4">
            <button
              onClick={() => {
                sound.playTap();
                setEditMode((e) => !e);
              }}
              className={`px-4 py-2 rounded-full text-[13px] font-bold flex items-center gap-1.5 transition cursor-pointer ${
                editMode
                  ? 'bg-[#1E293B] text-white'
                  : 'bg-cyan-50 text-[#00A8D8] hover:bg-cyan-100'
              }`}
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>{editMode ? (lang === 'zh' ? '完成编辑' : 'Done') : lang === 'zh' ? '编辑记录' : 'Edit logs'}</span>
            </button>
            <button
              onClick={() => {
                sound.playTap();
                onQuickAdd();
              }}
              className="px-4 py-2 rounded-full bg-cyan-50 hover:bg-cyan-100 text-[#00A8D8] text-[13px] font-bold flex items-center gap-1.5 transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{lang === 'zh' ? '补上遗漏' : 'Add missed'}</span>
            </button>
          </div>
        </div>

        {/* Chronological Log List */}
        <div className="mt-5 space-y-2.5">
          {logs.length === 0 ? (
            <div className="text-center py-6 text-slate-400 text-[13px] font-medium">
              {lang === 'zh' ? '今天还没有饮水记录，快喝一杯吧！' : 'No drinks logged today yet!'}
            </div>
          ) : (
            [...logs].reverse().map((entry) => {
              const drink = DRINKS.find((d) => d.id === entry.drinkId) ?? DRINKS[0];
              const date = new Date(entry.timestamp);
              const hh = String(date.getHours()).padStart(2, '0');
              const mm = String(date.getMinutes()).padStart(2, '0');
              return (
                <div
                  key={entry.id}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-slate-50"
                >
                  <div className="flex items-center gap-3">
                    <DrinkMiniIcon drink={drink} className="w-8 h-9" />
                    <div>
                      <div className="text-[14px] font-bold" style={{ color: drink.color }}>
                        {lang === 'zh' ? drink.nameZh : drink.nameEn}
                      </div>
                      <div className="text-[12px] font-bold text-slate-700 tabular-nums">
                        {formatVolume(entry.volumeMl, unit)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="text-[12px] font-semibold text-slate-400 tabular-nums">
                      {hh}:{mm}
                    </span>
                    {editMode && (
                      <button
                        onClick={() => {
                          sound.playTap();
                          onDeleteLog(entry.id);
                        }}
                        className="w-8 h-8 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </motion.div>
  );
};
