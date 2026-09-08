import React, { useEffect, useRef, useState, useCallback } from 'react';
import { TetrisGame } from './engine/tetrisModel';
import { FSMTransitionLog, GameStats, PlayerAction, States, TetrisStateType } from './types';
import { GameCanvas } from './components/GameCanvas';
import { NextPiecePreview } from './components/NextPiecePreview';
import { FSMDiagram } from './components/FSMDiagram';
import { FSMInspector } from './components/FSMInspector';
import { TouchControls } from './components/TouchControls';
import { ArchitectureInfoModal } from './components/ArchitectureInfoModal';
import { sounds } from './engine/audio';
import { Volume2, VolumeX, Eye, EyeOff, RotateCcw, BookOpen, Pause, Play, Trophy, Flame } from 'lucide-react';

export default function App() {
  const [currentState, setCurrentState] = useState<TetrisStateType>(States.SPAWN);
  const [stats, setStats] = useState<GameStats>({
    score: 0,
    lines: 0,
    level: 1,
    highScore: 0,
    dropInterval: 800
  });
  const [nextPieceType, setNextPieceType] = useState<number>(1);
  const [logs, setLogs] = useState<FSMTransitionLog[]>([]);
  const [clearingRows, setClearingRows] = useState<number[]>([]);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [showGhost, setShowGhost] = useState<boolean>(true);
  const [isArchModalOpen, setIsArchModalOpen] = useState<boolean>(false);

  const gameRef = useRef<TetrisGame | null>(null);

  // 初始化遊戲核心
  useEffect(() => {
    const game = new TetrisGame({
      onStateChange: (state) => {
        setCurrentState(state);
      },
      onStatsChange: (newStats) => {
        setStats({ ...newStats });
      },
      onLog: (log) => {
        setLogs((prev) => [log, ...prev.slice(0, 40)]);
      },
      onNextPieceChange: (type) => {
        setNextPieceType(type);
      },
      onLineClearAnim: (rows) => {
        setClearingRows([...rows]);
        setTimeout(() => setClearingRows([]), 200);
      }
    });

    gameRef.current = game;
    setCurrentState(game.state);
    setNextPieceType(game.nextPieceType);
    setStats({
      score: game.score,
      lines: game.lines,
      level: game.level,
      highScore: game.highScore,
      dropInterval: game.dropInterval
    });

    // 主心跳迴圈
    let lastTime = performance.now();
    let animId: number;

    const loop = (currentTime: number) => {
      const dt = currentTime - lastTime;
      lastTime = currentTime;

      game.update(dt);
      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animId);
    };
  }, []);

  // 鍵盤操控
  const handleAction = useCallback((action: PlayerAction) => {
    if (!gameRef.current) return;
    gameRef.current.handleInput(action);
  }, []);

  const handleTogglePause = useCallback(() => {
    if (!gameRef.current) return;
    const paused = gameRef.current.togglePause();
    setIsPaused(paused);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // 避免在某些按鍵時觸發視窗滾動
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }

      switch (e.code) {
        case 'ArrowLeft':
          handleAction('LEFT');
          break;
        case 'ArrowRight':
          handleAction('RIGHT');
          break;
        case 'ArrowUp':
          handleAction('ROTATE');
          break;
        case 'ArrowDown':
          handleAction('SOFT_DROP');
          break;
        case 'Space':
          handleAction('HARD_DROP');
          break;
        case 'KeyR':
          handleAction('RESTART');
          break;
        case 'KeyP':
        case 'Escape':
          handleTogglePause();
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleAction, handleTogglePause]);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    sounds.enabled = next;
  };

  // 狀態徽章顏色映射
  const stateBadgeStyles: Record<TetrisStateType, { bg: string; text: string; ring: string }> = {
    SPAWN: { bg: 'bg-cyan-900/60 text-cyan-300', ring: 'ring-1 ring-cyan-500/50', text: 'text-cyan-400' },
    FALLING: { bg: 'bg-blue-900/60 text-blue-300', ring: 'ring-1 ring-blue-500/50', text: 'text-blue-400' },
    LOCKING: { bg: 'bg-amber-900/60 text-amber-300', ring: 'ring-1 ring-amber-500/50', text: 'text-amber-400' },
    LINE_CLEAR: { bg: 'bg-emerald-900/60 text-emerald-300', ring: 'ring-1 ring-emerald-500/50', text: 'text-emerald-400' },
    GAME_OVER: { bg: 'bg-rose-900/60 text-rose-300', ring: 'ring-1 ring-rose-500/50', text: 'text-rose-400' }
  };

  return (
    <div className="min-h-screen bg-[#191922] text-gray-100 flex flex-col font-sans selection:bg-blue-500 selection:text-white">
      {/* 頂部導航列 */}
      <header className="border-b border-[#2d2d3c] bg-[#20202c]/80 backdrop-blur-md sticky top-0 z-40 px-4 py-2.5">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center font-bold text-white shadow-md shadow-blue-500/30">
              F
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold text-white tracking-tight">
                  FSM Grid Tetris
                </h1>
                <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
                  純有限狀態機 + 網格模型
                </span>
              </div>
              <p className="text-[11px] text-gray-400 hidden sm:block">
                網格資料層 (Grid Model) × 有限狀態機 (FSM) × 渲染控制器 (Canvas)
              </p>
            </div>
          </div>

          {/* 控制選單 */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsArchModalOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#2b2b3a] hover:bg-[#39394c] border border-[#3e3e52] text-xs text-gray-200 transition-colors shadow-sm"
              title="查看架構解析"
            >
              <BookOpen className="w-3.5 h-3.5 text-blue-400" />
              <span className="hidden sm:inline">架構解析</span>
            </button>

            <button
              onClick={() => setShowGhost(!showGhost)}
              className={`p-1.5 rounded-lg border text-xs transition-colors ${
                showGhost
                  ? 'bg-indigo-950/80 border-indigo-700 text-indigo-300'
                  : 'bg-[#2b2b3a] border-[#3e3e52] text-gray-400'
              }`}
              title="落點影子預測開關"
            >
              {showGhost ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>

            <button
              onClick={toggleSound}
              className={`p-1.5 rounded-lg border text-xs transition-colors ${
                soundEnabled
                  ? 'bg-blue-950/80 border-blue-700 text-blue-300'
                  : 'bg-[#2b2b3a] border-[#3e3e52] text-gray-400'
              }`}
              title="音效開關"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              onClick={() => handleAction('RESTART')}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-950/80 hover:bg-rose-900 border border-rose-800/80 text-rose-200 text-xs font-medium transition-colors"
              title="重新開始 (R)"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">重啟</span>
            </button>
          </div>
        </div>
      </header>

      {/* 主遊戲視窗 */}
      <main className="max-w-6xl mx-auto w-full p-3 sm:p-5 flex-1 flex flex-col gap-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* 左側與中間：Canvas 畫布 & 移動控制 */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center gap-3">
            {gameRef.current && (
              <GameCanvas
                game={gameRef.current}
                currentState={currentState}
                clearingRows={clearingRows}
                isPaused={isPaused}
                showGhost={showGhost}
              />
            )}

            {/* 觸控與點擊操控板 */}
            <TouchControls
              onAction={handleAction}
              onTogglePause={handleTogglePause}
              isPaused={isPaused}
              isGameOver={currentState === States.GAME_OVER}
            />
          </div>

          {/* 右側資訊面板 */}
          <div className="lg:col-span-5 flex flex-col gap-3.5">
            {/* 核心狀態機顯示卡 */}
            <div className="p-4 rounded-xl bg-[#232330] border border-[#3b3b4d] shadow-md flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-gray-400 tracking-wider uppercase block mb-1">
                  目前狀態機 (FSM)
                </span>
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-block px-3 py-1 rounded-md text-sm font-mono font-bold ${
                      stateBadgeStyles[currentState]?.bg || 'bg-blue-600'
                    } ${stateBadgeStyles[currentState]?.ring || ''}`}
                  >
                    {currentState}
                  </span>
                  <span className="text-xs text-gray-400 font-mono">
                    {currentState === 'SPAWN' && '方塊生成中'}
                    {currentState === 'FALLING' && '玩家操控/重力下落'}
                    {currentState === 'LOCKING' && '固化至網格'}
                    {currentState === 'LINE_CLEAR' && '滿行檢測與消除'}
                    {currentState === 'GAME_OVER' && '頂部阻斷結束'}
                  </span>
                </div>
              </div>

              {/* 狀態切換即時提示 */}
              <button
                onClick={handleTogglePause}
                className="p-2 rounded-lg bg-[#2f2f40] hover:bg-[#3c3c52] text-gray-300 transition-colors"
                title="暫停遊戲"
              >
                {isPaused ? <Play className="w-4 h-4 text-emerald-400" /> : <Pause className="w-4 h-4 text-amber-400" />}
              </button>
            </div>

            {/* 下一個方塊 & 分數統計 */}
            <div className="grid grid-cols-2 gap-3">
              <NextPiecePreview pieceType={nextPieceType} />

              <div className="flex flex-col justify-between p-3.5 rounded-xl bg-[#232330] border border-[#3b3b4d] shadow-md">
                <div>
                  <span className="text-[11px] font-semibold text-gray-400 tracking-wider uppercase block">
                    目前分數 (SCORE)
                  </span>
                  <p className="text-2xl font-bold font-mono text-cyan-400 mt-0.5">
                    {stats.score.toLocaleString()}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#343444] flex items-center justify-between text-xs text-gray-400">
                  <span className="flex items-center gap-1">
                    <Trophy className="w-3.5 h-3.5 text-amber-400" />
                    最高分
                  </span>
                  <span className="font-mono text-amber-300 font-semibold">
                    {stats.highScore.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* 等級與消行數 */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-[#232330] border border-[#3b3b4d] shadow-md">
                <span className="text-[11px] font-semibold text-gray-400 tracking-wider uppercase block">
                  消除行數 (LINES)
                </span>
                <p className="text-2xl font-bold font-mono text-emerald-400 mt-0.5">
                  {stats.lines}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#232330] border border-[#3b3b4d] shadow-md">
                <span className="text-[11px] font-semibold text-gray-400 tracking-wider uppercase block flex items-center gap-1">
                  <Flame className="w-3 h-3 text-orange-400" />
                  難度等級 (LEVEL)
                </span>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <p className="text-2xl font-bold font-mono text-orange-400">
                    {stats.level}
                  </p>
                  <span className="text-[10px] text-gray-400 font-mono">
                    ({stats.dropInterval}ms/格)
                  </span>
                </div>
              </div>
            </div>

            {/* 鍵盤操作說明 */}
            <div className="p-3 rounded-xl bg-[#1d1d28] border border-[#323244] text-[11px] text-gray-300 space-y-1.5">
              <div className="font-bold text-gray-400 text-[10px] uppercase tracking-wider mb-1">
                鍵盤按鍵對應 (CONTROLS)
              </div>
              <div className="grid grid-cols-2 gap-x-2 gap-y-1 font-mono text-[11px]">
                <div><kbd className="px-1.5 py-0.5 rounded bg-[#2b2b3a] text-gray-200 border border-[#444]">← / →</kbd> : 左右移動</div>
                <div><kbd className="px-1.5 py-0.5 rounded bg-[#2b2b3a] text-gray-200 border border-[#444]">↑</kbd> : 旋轉方塊</div>
                <div><kbd className="px-1.5 py-0.5 rounded bg-[#2b2b3a] text-gray-200 border border-[#444]">↓</kbd> : 軟降 (Soft Drop)</div>
                <div><kbd className="px-1.5 py-0.5 rounded bg-[#2b2b3a] text-gray-200 border border-[#444]">Space</kbd> : 硬降 (Hard Drop)</div>
                <div><kbd className="px-1.5 py-0.5 rounded bg-[#2b2b3a] text-gray-200 border border-[#444]">P</kbd> : 暫停 / 繼續</div>
                <div><kbd className="px-1.5 py-0.5 rounded bg-[#2b2b3a] text-gray-200 border border-[#444]">R</kbd> : 重新開始</div>
              </div>
            </div>

            {/* 即時 FSM 執行歷程 */}
            <FSMInspector
              logs={logs}
              currentState={currentState}
              onClearLogs={() => setLogs([])}
            />
          </div>
        </div>

        {/* 底部：狀態機動態流轉圖 */}
        <div className="w-full mt-2">
          <FSMDiagram currentState={currentState} />
        </div>
      </main>

      {/* 核心架構說明彈窗 */}
      <ArchitectureInfoModal
        isOpen={isArchModalOpen}
        onClose={() => setIsArchModalOpen(false)}
      />
    </div>
  );
}
