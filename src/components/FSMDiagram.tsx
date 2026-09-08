import React from 'react';
import { TetrisStateType } from '../types';
import { ArrowDown, ArrowRight, RotateCw, Skull, Sparkles, CheckCircle2, Lock } from 'lucide-react';

interface Props {
  currentState: TetrisStateType;
}

export const FSMDiagram: React.FC<Props> = ({ currentState }) => {
  const statesInfo = [
    {
      id: 'SPAWN',
      title: '1. SPAWN',
      sub: '生成方塊 / 頂部檢測',
      icon: Sparkles,
      color: 'border-cyan-400 text-cyan-400 bg-cyan-950/40 shadow-cyan-500/20'
    },
    {
      id: 'FALLING',
      title: '2. FALLING',
      sub: '操控位移 / 重力推進',
      icon: ArrowDown,
      color: 'border-blue-400 text-blue-400 bg-blue-950/40 shadow-blue-500/20'
    },
    {
      id: 'LOCKING',
      title: '3. LOCKING',
      sub: '固化方塊至網格陣列',
      icon: Lock,
      color: 'border-amber-400 text-amber-400 bg-amber-950/40 shadow-amber-500/20'
    },
    {
      id: 'LINE_CLEAR',
      title: '4. LINE_CLEAR',
      sub: '滿行掃描 / 刪除計分',
      icon: CheckCircle2,
      color: 'border-emerald-400 text-emerald-400 bg-emerald-950/40 shadow-emerald-500/20'
    },
    {
      id: 'GAME_OVER',
      title: '5. GAME_OVER',
      sub: '鎖定輸入 / 等待重啟',
      icon: Skull,
      color: 'border-rose-500 text-rose-400 bg-rose-950/40 shadow-rose-500/20'
    }
  ];

  return (
    <div className="bg-[#24242e] border border-[#3d3d4e] rounded-xl p-4 shadow-lg text-white">
      <div className="flex items-center justify-between mb-3 border-b border-[#363646] pb-2">
        <h3 className="text-xs font-bold tracking-wider text-gray-300 uppercase flex items-center gap-2">
          <RotateCw className="w-3.5 h-3.5 text-blue-400 animate-spin-slow" />
          狀態機即時流轉架構 (FSM Flow)
        </h3>
        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#16161c] text-gray-400 border border-[#333]">
          ACTIVE: <b className="text-white">{currentState}</b>
        </span>
      </div>

      {/* 狀態圖視覺布局 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 relative">
        {/* SPAWN */}
        <div
          className={`p-2.5 rounded-lg border transition-all duration-200 ${
            currentState === 'SPAWN'
              ? 'border-cyan-400 bg-cyan-950/60 shadow-lg shadow-cyan-500/30 scale-[1.03] ring-2 ring-cyan-400/40'
              : 'border-[#383848] bg-[#1a1a22] opacity-75'
          }`}
        >
          <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-300">
            <Sparkles className="w-3.5 h-3.5" />
            <span>SPAWN</span>
            {currentState === 'SPAWN' && (
              <span className="ml-auto w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            )}
          </div>
          <p className="text-[10px] text-gray-400 mt-1 leading-tight">檢測初始碰撞，無空間則 GAME_OVER</p>
        </div>

        {/* FALLING */}
        <div
          className={`p-2.5 rounded-lg border transition-all duration-200 ${
            currentState === 'FALLING'
              ? 'border-blue-400 bg-blue-950/60 shadow-lg shadow-blue-500/30 scale-[1.03] ring-2 ring-blue-400/40'
              : 'border-[#383848] bg-[#1a1a22] opacity-75'
          }`}
        >
          <div className="flex items-center gap-1.5 text-xs font-bold text-blue-300">
            <ArrowDown className="w-3.5 h-3.5" />
            <span>FALLING</span>
            {currentState === 'FALLING' && (
              <span className="ml-auto w-2 h-2 rounded-full bg-blue-400 animate-ping" />
            )}
          </div>
          <p className="text-[10px] text-gray-400 mt-1 leading-tight">響應左右與旋轉，觸底轉入 LOCKING</p>
        </div>

        {/* LOCKING */}
        <div
          className={`p-2.5 rounded-lg border transition-all duration-200 ${
            currentState === 'LOCKING'
              ? 'border-amber-400 bg-amber-950/60 shadow-lg shadow-amber-500/30 scale-[1.03] ring-2 ring-amber-400/40'
              : 'border-[#383848] bg-[#1a1a22] opacity-75'
          }`}
        >
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
            <Lock className="w-3.5 h-3.5" />
            <span>LOCKING</span>
            {currentState === 'LOCKING' && (
              <span className="ml-auto w-2 h-2 rounded-full bg-amber-400 animate-ping" />
            )}
          </div>
          <p className="text-[10px] text-gray-400 mt-1 leading-tight">固化至網格二維陣列，轉入 LINE_CLEAR</p>
        </div>

        {/* LINE_CLEAR */}
        <div
          className={`p-2.5 rounded-lg border transition-all duration-200 ${
            currentState === 'LINE_CLEAR'
              ? 'border-emerald-400 bg-emerald-950/60 shadow-lg shadow-emerald-500/30 scale-[1.03] ring-2 ring-emerald-400/40'
              : 'border-[#383848] bg-[#1a1a22] opacity-75'
          }`}
        >
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>LINE_CLEAR</span>
            {currentState === 'LINE_CLEAR' && (
              <span className="ml-auto w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            )}
          </div>
          <p className="text-[10px] text-gray-400 mt-1 leading-tight">遍歷滿行刪除並加分，回到 SPAWN</p>
        </div>
      </div>

      {/* 分支 GAME OVER 狀態條 */}
      <div className="mt-2.5 flex items-center justify-between text-xs bg-[#171720] px-3 py-1.5 rounded-lg border border-[#333]">
        <div className="flex items-center gap-2">
          <span className="text-gray-400 text-[11px]">分支狀態：</span>
          <div
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded font-mono text-[11px] font-bold ${
              currentState === 'GAME_OVER'
                ? 'bg-rose-600 text-white shadow-md shadow-rose-600/40 ring-1 ring-rose-400'
                : 'bg-rose-950/30 text-rose-300/60 border border-rose-900/30'
            }`}
          >
            <Skull className="w-3 h-3" />
            GAME_OVER
          </div>
          <span className="text-[11px] text-gray-400 hidden sm:inline">
            (頂部堵塞觸發，阻斷操控與重力推進，僅可按 R 重新開始)
          </span>
        </div>
        <div className="flex items-center gap-1 text-[11px] text-gray-400 font-mono">
          <span>SPAWN ↻ LINE_CLEAR</span>
        </div>
      </div>
    </div>
  );
};
