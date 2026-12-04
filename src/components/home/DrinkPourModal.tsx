import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Delete, Grid3X3, X } from 'lucide-react';
import { DrinkType, Language, Unit } from '../../types';
import { formatVolume } from '../../utils/hydration';
import { sound } from '../../utils/sound';
import { InteractiveDrinkGlass } from '../graphics/DrinkGlass';

interface DrinkPourModalProps {
  drink: DrinkType;
  unit: Unit;
  lang: Language;
  initialMl?: number;
  showPresetsAndKeypad?: boolean;
  onClose: () => void;
  onConfirm: (volumeMl: number) => void;
}

const PRESETS_ML = [150, 200, 250, 330, 500];

export const DrinkPourModal: React.FC<DrinkPourModalProps> = ({
  drink,
  unit,
  lang,
  initialMl,
  showPresetsAndKeypad = true,
  onClose,
  onConfirm,
}) => {
  const [volumeMl, setVolumeMl] = useState(initialMl ?? drink.defaultMl);
  const [keypadOpen, setKeypadOpen] = useState(false);
  const [customDigits, setCustomDigits] = useState('');

  const drinkName = lang === 'zh' ? drink.nameZh : drink.nameEn;

  const handleVolumeDrag = (ml: number) => {
    if (ml !== volumeMl) {
      setVolumeMl(ml);
    }
  };

  const handleConfirm = () => {
    sound.playPour();
    onConfirm(volumeMl);
  };

  const handleKeypadPress = (key: string) => {
    sound.playTap();
    if (key === 'del') {
      setCustomDigits((prev) => prev.slice(0, -1));
      return;
    }
    if (customDigits.length >= 4) return;
    setCustomDigits((prev) => (prev === '0' ? key : prev + key));
  };

  const handleKeypadConfirm = () => {
    const parsed = parseInt(customDigits, 10);
    if (!Number.isNaN(parsed) && parsed > 0) {
      const mlVal = unit === 'oz' ? Math.round(parsed * 29.5735) : parsed;
      const clamped = Math.max(10, Math.min(3000, mlVal));
      sound.playPour();
      setKeypadOpen(false);
      onConfirm(clamped);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 36 }}
      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
      className="absolute inset-0 z-50 bg-white flex flex-col justify-between px-6 pt-12 pb-8 select-none"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <div className="px-3 py-1 rounded-full bg-slate-100 text-[12px] font-semibold text-slate-500">
          {lang === 'zh'
            ? `补水率 ${Math.round(drink.hydrationFactor * 100)}%`
            : `${Math.round(drink.hydrationFactor * 100)}% Hydration`}
        </div>
        <button
          onClick={() => {
            sound.playTap();
            onClose();
          }}
          aria-label="Close"
          className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 active:scale-95 flex items-center justify-center text-slate-700 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Center Interactive Draggable Glass */}
      <div className="flex-1 flex flex-col items-center justify-center gap-4">
        <InteractiveDrinkGlass
          drink={drink}
          volumeMl={Math.min(500, Math.max(50, volumeMl))}
          onChangeVolume={handleVolumeDrag}
        />

        {/* Drag hint + animated live volume readout */}
        <div className="text-center mt-2">
          <motion.div
            key={volumeMl}
            initial={{ scale: 0.94 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.12 }}
            className="text-[36px] font-extrabold tracking-tight text-slate-900 tabular-nums"
          >
            {formatVolume(volumeMl, unit)}
          </motion.div>
          <p className="text-[12px] text-slate-400 font-medium mt-0.5">
            {lang === 'zh' ? '上下拖动杯中水面调节容量' : 'Drag vertically on glass to adjust'}
          </p>
        </div>

        {/* Quick presets row matching 02:15 */}
        {showPresetsAndKeypad && (
          <div className="flex items-center justify-center gap-1.5 mt-1 flex-wrap max-w-full">
            {PRESETS_ML.map((preset) => {
              const active = volumeMl === preset;
              return (
                <button
                  key={preset}
                  onClick={() => {
                    sound.playTap();
                    setVolumeMl(preset);
                  }}
                  className={`px-2.5 py-1.5 rounded-full text-[12px] font-bold tabular-nums transition cursor-pointer ${
                    active
                      ? 'text-white shadow-sm'
                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                  }`}
                  style={active ? { backgroundColor: drink.color } : undefined}
                >
                  {formatVolume(preset, unit)}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Action Row matching 00:10 & 02:15 */}
      <div className="flex items-center justify-center gap-5 pt-2">
        {showPresetsAndKeypad && (
          <button
            onClick={() => {
              sound.playTap();
              setVolumeMl(500);
            }}
            title={lang === 'zh' ? '500ml 大水瓶' : '500ml Bottle'}
            className="w-12 h-12 rounded-2xl bg-slate-100 hover:bg-slate-200 active:scale-95 flex items-center justify-center transition cursor-pointer"
          >
            <svg viewBox="0 0 32 36" className="w-6 h-7">
              <rect x="11" y="2" width="10" height="5" rx="2" fill={drink.color} opacity={0.6} />
              <rect x="7" y="8" width="18" height="24" rx="5" fill={drink.color} opacity={0.35} />
            </svg>
          </button>
        )}

        <motion.button
          whileTap={{ scale: 0.94 }}
          onClick={handleConfirm}
          className="px-9 py-3.5 rounded-full text-white font-bold text-[17px] shadow-md cursor-pointer flex items-center gap-1.5"
          style={{ backgroundColor: drink.color }}
        >
          <span>+</span>
          <span>{drinkName}</span>
        </motion.button>

        {showPresetsAndKeypad && (
          <button
            onClick={() => {
              sound.playTap();
              setCustomDigits('');
              setKeypadOpen(true);
            }}
            aria-label="Custom Amount"
            className="w-12 h-12 rounded-full bg-cyan-50 hover:bg-cyan-100 active:scale-95 flex items-center justify-center text-cyan-600 transition cursor-pointer"
          >
            <Grid3X3 className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Custom Volume Numeric Keypad Sheet (02:39 - 02:44) */}
      <AnimatePresence>
        {keypadOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setKeypadOpen(false)}
              className="absolute inset-0 bg-slate-900/35 z-40"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 340, damping: 32 }}
              className="absolute left-0 right-0 bottom-0 z-50 bg-white rounded-t-[30px] pt-5 pb-6 px-5 shadow-2xl"
            >
              <div className="flex justify-end mb-2">
                <button
                  onClick={() => setKeypadOpen(false)}
                  className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="text-center mb-4">
                <div className="text-[36px] font-extrabold text-slate-900 tabular-nums min-h-[46px] flex items-center justify-center gap-1">
                  <span>{customDigits || '0'}</span>
                  <span className="text-slate-400 text-[26px] font-bold">{unit}</span>
                </div>
                <p className="text-[13px] text-slate-400 font-medium">
                  {lang === 'zh' ? '自定义量' : 'Custom amount'}
                </p>
              </div>

              <div className="flex justify-center mb-5">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  disabled={!customDigits || parseInt(customDigits, 10) <= 0}
                  onClick={handleKeypadConfirm}
                  className="px-8 py-3 rounded-full text-white font-bold text-[16px] shadow-md disabled:opacity-45 cursor-pointer"
                  style={{ backgroundColor: drink.color }}
                >
                  + {lang === 'zh' ? '自定义量' : 'Add Custom'}
                </motion.button>
              </div>

              {/* iOS-style clean numeric keypad */}
              <div className="grid grid-cols-3 gap-2.5 bg-slate-100/90 p-2.5 rounded-2xl">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map((key, idx) =>
                  key === '' ? (
                    <div key={idx} />
                  ) : (
                    <button
                      key={key}
                      onClick={() => handleKeypadPress(key)}
                      className="h-12 rounded-xl bg-white active:bg-slate-200 font-semibold text-[20px] text-slate-800 shadow-2xs flex items-center justify-center cursor-pointer"
                    >
                      {key === 'del' ? <Delete className="w-5 h-5 text-slate-600" /> : key}
                    </button>
                  )
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
