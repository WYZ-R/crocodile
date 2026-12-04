import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, Pause, Play } from 'lucide-react';
import { Language } from '../../types';
import { sound } from '../../utils/sound';
import {
  CrocodileJumpAnimation,
  CrocodileSittingSipAnimation,
  CrocodileSwimAnimation,
} from '../graphics/PrecisionAnimations';

interface AnimationShowcaseProps {
  lang: Language;
  onBack: () => void;
}

export const AnimationShowcase: React.FC<AnimationShowcaseProps> = ({ lang, onBack }) => {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 1 | 1.5>(1);

  const cards = [
    {
      id: 'sip',
      badge: '01',
      title: lang === 'zh' ? '鳄鱼坐着，从一杯水中啜饮' : 'Crocodile Sitting & Sipping',
      subtitle:
        lang === 'zh'
          ? '弯管吸吮水滴上行 · 杯内液面晃动 · 眯眼举手欢呼星芒'
          : 'Curved straw droplets · Sloshing cup · Cheerful paw sparkles',
      aspect: 'aspect-[320/290]',
      render: () => <CrocodileSittingSipAnimation playing={playing} speed={speed} />,
    },
    {
      id: 'jump',
      badge: '02 · 参考 00:23',
      title: lang === 'zh' ? '鳄鱼跳跃（严格复刻 00:23 动作）' : 'Crocodile Bush Leap (Ref 00:23)',
      subtitle:
        lang === 'zh'
          ? '草丛起跳 -> 腾空大字四肢张开滞空定格 -> 落回草丛踢起绿叶'
          : 'Spring out of bushes -> Mid-air starfish apex -> Plunge back with leaves',
      aspect: 'aspect-[320/290]',
      render: () => <CrocodileJumpAnimation playing={playing} speed={speed} />,
    },
    {
      id: 'swim',
      badge: '03 · 手绘 7 帧 · 参考 00:29',
      title: lang === 'zh' ? '鳄鱼左→右、右→左往返游泳' : 'Crocodile L→R & R→L Swim (Ref 00:29)',
      subtitle:
        lang === 'zh'
          ? '手绘逐帧关键帧序列 + 透明去底 + 展臂划水滑行与左右无缝折返'
          : 'Hand-illustrated 7-frame sprite sheet · Alpha cutout · Seamless turnaround',
      aspect: 'aspect-[320/190]',
      render: () => <CrocodileSwimAnimation playing={playing} speed={speed} />,
    },
  ];

  return (
    <div className="w-full h-full bg-[#F5F8FB] flex flex-col overflow-hidden">
      {/* Top sticky header */}
      <div className="flex items-center justify-between px-4 pt-11 pb-3 bg-white/90 backdrop-blur-md border-b border-slate-100 z-20">
        <button
          onClick={() => {
            sound.playTap();
            onBack();
          }}
          className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="text-center">
          <div className="text-[15px] font-extrabold text-slate-900">
            {lang === 'zh' ? '专属动画演示' : 'Motion Showcase'}
          </div>
          <div className="text-[11px] font-semibold text-slate-400">
            100% Code · 60fps SVG
          </div>
        </div>

        <button
          onClick={() => {
            sound.playTap();
            setPlaying((p) => !p);
          }}
          aria-label="Toggle Playback"
          className="w-9 h-9 rounded-full bg-[#00BCEB] text-white flex items-center justify-center shadow-xs cursor-pointer"
        >
          {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </button>
      </div>

      {/* Speed control bar */}
      <div className="px-4 py-2.5 bg-white/70 flex items-center justify-center gap-2 border-b border-slate-100">
        <span className="text-[11.5px] font-bold text-slate-400 mr-1">
          {lang === 'zh' ? '倍速核对' : 'Speed'}
        </span>
        {([0.5, 1, 1.5] as const).map((s) => (
          <button
            key={s}
            onClick={() => {
              sound.playTap();
              setSpeed(s);
            }}
            className={`px-3 py-1 rounded-full text-[12px] font-extrabold transition cursor-pointer ${
              speed === s
                ? 'bg-[#1E293B] text-white'
                : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
            }`}
          >
            {s}×
          </button>
        ))}
      </div>

      {/* Scrollable 3-Animation Cards */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 space-y-4 pb-10">
        {cards.map((card, i) => (
          <motion.div
            key={card.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="bg-white rounded-[26px] p-3.5 shadow-sm border border-slate-100"
          >
            <div className="flex items-center justify-between mb-2 px-1">
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-50 text-[#00A8D8] text-[11px] font-extrabold">
                {card.badge}
              </span>
              <span className="text-[11px] font-bold text-emerald-600">
                {playing ? (lang === 'zh' ? '● 播放中' : '● Playing') : lang === 'zh' ? '已暂停' : 'Paused'}
              </span>
            </div>

            <div className={`w-full ${card.aspect} rounded-[20px] overflow-hidden bg-slate-50`}>
              {card.render()}
            </div>

            <div className="mt-2.5 px-1">
              <h3 className="text-[15px] font-extrabold text-slate-900">{card.title}</h3>
              <p className="text-[11.5px] text-slate-500 font-medium mt-0.5 leading-snug">
                {card.subtitle}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
