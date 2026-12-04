import React from 'react';
import { motion } from 'framer-motion';
import { Check, Shuffle, X } from 'lucide-react';
import { CROC_VARIANTS } from '../../data/catalog';
import { CrocVariantId, Language } from '../../types';
import { sound } from '../../utils/sound';
import { CrocodileCharacter, CrocodileSilhouetteGroup } from '../graphics/CrocodileArt';

interface CharacterGalleryModalProps {
  activeVariant: CrocVariantId;
  onSelect: (id: CrocVariantId) => void;
  lang: Language;
  onClose: () => void;
}

export const CharacterGalleryModal: React.FC<CharacterGalleryModalProps> = ({
  activeVariant,
  onSelect,
  lang,
  onClose,
}) => {
  const handleRandom = () => {
    sound.playDrop();
    const others = CROC_VARIANTS.filter((v) => v.id !== activeVariant);
    const pick = others[Math.floor(Math.random() * others.length)] ?? CROC_VARIANTS[0];
    onSelect(pick.id);
  };

  return (
    <motion.div
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={{ type: 'spring', stiffness: 320, damping: 30 }}
      className="absolute inset-0 z-50 bg-white flex flex-col overflow-y-auto no-scrollbar"
    >
      {/* Top Bar matching 02:31 (Random button left, X right) */}
      <div className="sticky top-0 z-20 flex items-center justify-between px-5 pt-11 pb-3 bg-white/90 backdrop-blur-md">
        <button
          onClick={handleRandom}
          className="px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-[13px] font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
        >
          <Shuffle className="w-3.5 h-3.5" />
          <span>{lang === 'zh' ? '随机' : 'Random'}</span>
        </button>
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

      <div className="px-5 pb-10">
        <div className="flex items-center gap-2 mb-1">
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-white text-[12px] font-extrabold">
            {CROC_VARIANTS.length}/{CROC_VARIANTS.length}
          </span>
          <h3 className="text-[20px] font-extrabold text-slate-900">
            {lang === 'zh' ? '鳄鱼伙伴图鉴' : 'Crocodile Collection'}
          </h3>
        </div>
        <p className="text-[12.5px] text-slate-400 font-medium mb-4">
          {lang === 'zh'
            ? '点击切换你的专属补水小鳄鱼，达成 100% 目标时它会以全彩形态为你欢呼！'
            : 'Pick your favorite Crocodile buddy. Hit 100% daily goal to see them shine!'}
        </p>

        {/* Unlocked Crocodile Variants Grid */}
        <div className="grid grid-cols-2 gap-3 mb-7">
          {CROC_VARIANTS.map((v) => {
            const selected = v.id === activeVariant;
            return (
              <motion.button
                key={v.id}
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  sound.playDrop();
                  onSelect(v.id);
                }}
                style={{ backgroundColor: v.bgTint }}
                className={`relative rounded-[24px] p-3.5 text-center transition cursor-pointer ${
                  selected ? 'ring-3 ring-[#00BCEB] shadow-md' : 'hover:brightness-98'
                }`}
              >
                {selected && (
                  <span className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-[#00BCEB] text-white flex items-center justify-center shadow-xs">
                    <Check className="w-3.5 h-3.5 stroke-[3.5]" />
                  </span>
                )}
                <div className="w-28 h-28 mx-auto">
                  <CrocodileCharacter variant={v.id} showDroplet={v.id === 'classic'} className="w-full h-full" />
                </div>
                <div className="font-extrabold text-[14px] text-slate-900 mt-1">
                  {lang === 'zh' ? v.nameZh : v.nameEn}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                  {lang === 'zh' ? v.descZh : v.descEn}
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Upcoming Challenge Silhouettes (02:32) */}
        <div className="flex items-center gap-2 mb-3">
          <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-white text-[12px] font-extrabold">
            0/6
          </span>
          <h4 className="text-[17px] font-extrabold text-slate-900">
            {lang === 'zh' ? '节假日限定剪影' : 'Seasonal Silhouettes'}
          </h4>
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          {['#FDF2F8', '#ECFEFF', '#FEFCE8', '#F0FDF4', '#EEF2FF', '#FFF7ED'].map((bg, i) => (
            <div
              key={i}
              style={{ backgroundColor: bg }}
              className="aspect-square rounded-2xl flex items-center justify-center p-3 opacity-80"
            >
              <svg viewBox="0 0 320 320" className="w-full h-full">
                <CrocodileSilhouetteGroup fill="none" stroke="#CBD5E1" strokeWidth={6} />
              </svg>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};
