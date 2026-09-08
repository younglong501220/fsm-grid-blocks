import React from 'react';
import { ArrowLeft, ArrowRight, ArrowDown, RotateCw, ChevronsDown, RotateCcw, Pause, Play } from 'lucide-react';
import { PlayerAction } from '../types';

interface Props {
  onAction: (action: PlayerAction) => void;
  onTogglePause: () => void;
  isPaused: boolean;
  isGameOver: boolean;
}

export const TouchControls: React.FC<Props> = ({
  onAction,
  onTogglePause,
  isPaused,
  isGameOver
}) => {
  const trigger = (action: PlayerAction, e?: React.TouchEvent | React.MouseEvent) => {
    if (e) {
      e.preventDefault();
    }
    onAction(action);
  };

  return (
    <div className="w-full max-w-sm mx-auto flex flex-col gap-2 select-none touch-manipulation pt-2">
      <div className="flex items-center justify-between gap-2">
        {/* 左側：旋轉與暫停 */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onAction('ROTATE')}
            className="flex flex-col items-center justify-center w-14 h-14 rounded-xl bg-[#343444] active:bg-[#4a4a5e] border border-[#4d4d62] text-white shadow-md active:scale-95 transition-transform"
            title="旋轉 (ArrowUp)"
          >
            <RotateCw className="w-5 h-5 text-blue-400" />
            <span className="text-[10px] text-gray-300 font-mono mt-0.5">旋轉</span>
          </button>

          <button
            type="button"
            onClick={onTogglePause}
            className="flex flex-col items-center justify-center w-12 h-14 rounded-xl bg-[#282836] active:bg-[#38384a] border border-[#3e3e50] text-gray-300 shadow-md active:scale-95 transition-transform"
            title="暫停 / 繼續"
          >
            {isPaused ? <Play className="w-4 h-4 text-emerald-400" /> : <Pause className="w-4 h-4 text-amber-400" />}
            <span className="text-[9px] text-gray-400 font-mono mt-0.5">
              {isPaused ? '繼續' : '暫停'}
            </span>
          </button>
        </div>

        {/* 右側：硬降 (直落) */}
        <div className="flex items-center gap-2">
          {isGameOver ? (
            <button
              type="button"
              onClick={() => onAction('RESTART')}
              className="flex items-center justify-center gap-1.5 px-4 h-14 rounded-xl bg-rose-600 active:bg-rose-700 text-white font-bold shadow-lg shadow-rose-900/40 active:scale-95 transition-transform"
            >
              <RotateCcw className="w-5 h-5 animate-spin-reverse" />
              <span>重新開始</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onAction('HARD_DROP')}
              className="flex flex-col items-center justify-center px-4 h-14 rounded-xl bg-gradient-to-b from-amber-600 to-amber-700 active:from-amber-700 active:to-amber-800 text-white font-bold shadow-md active:scale-95 transition-transform border border-amber-500/50"
              title="硬降 / 直接墜落 (Space)"
            >
              <ChevronsDown className="w-5 h-5 text-amber-200" />
              <span className="text-[10px] text-amber-100 font-mono">硬降 (Space)</span>
            </button>
          )}
        </div>
      </div>

      {/* 下排十字位移鍵 */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => onAction('LEFT')}
          className="flex flex-col items-center justify-center h-13 rounded-xl bg-[#343444] active:bg-[#4a4a5e] border border-[#4d4d62] text-white shadow-md active:scale-95 transition-transform"
          title="向左 (ArrowLeft)"
        >
          <ArrowLeft className="w-5 h-5 text-cyan-400" />
          <span className="text-[9px] text-gray-300 font-mono">左移</span>
        </button>

        <button
          type="button"
          onClick={() => onAction('SOFT_DROP')}
          className="flex flex-col items-center justify-center h-13 rounded-xl bg-[#343444] active:bg-[#4a4a5e] border border-[#4d4d62] text-white shadow-md active:scale-95 transition-transform"
          title="軟降 (ArrowDown)"
        >
          <ArrowDown className="w-5 h-5 text-indigo-400" />
          <span className="text-[9px] text-gray-300 font-mono">軟降</span>
        </button>

        <button
          type="button"
          onClick={() => onAction('RIGHT')}
          className="flex flex-col items-center justify-center h-13 rounded-xl bg-[#343444] active:bg-[#4a4a5e] border border-[#4d4d62] text-white shadow-md active:scale-95 transition-transform"
          title="向右 (ArrowRight)"
        >
          <ArrowRight className="w-5 h-5 text-cyan-400" />
          <span className="text-[9px] text-gray-300 font-mono">右移</span>
        </button>
      </div>
    </div>
  );
};
