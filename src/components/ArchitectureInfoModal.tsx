import React, { useState } from 'react';
import { BookOpen, X, Copy, Check, Layers, Cpu, Eye, Code } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const ArchitectureInfoModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const copyCode = () => {
    const rawHtml = `<!DOCTYPE html>
<html lang="zh-TW">
<head>
  <meta charset="UTF-8">
  <title>FSM Grid Tetris</title>
  <style>
    body { background: #1e1e24; color: #fff; font-family: 'Consolas', monospace; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; gap: 20px; }
    canvas { border: 3px solid #444; background: #111; box-shadow: 0 0 20px rgba(0,0,0,0.5); }
    .panel { display: flex; flex-direction: column; gap: 15px; min-width: 180px; }
    .box { background: #2b2b36; padding: 15px; border-radius: 8px; border: 1px solid #444; }
    h2 { margin: 0 0 8px 0; font-size: 14px; color: #888; }
    p { margin: 0; font-size: 20px; font-weight: bold; }
    .state-badge { display: inline-block; padding: 4px 8px; border-radius: 4px; background: #007acc; font-size: 14px; }
  </style>
</head>
<body>
  <canvas id="gameCanvas" width="300" height="600"></canvas>
  <div class="panel">
    <div class="box">
      <h2>目前狀態機 (FSM)</h2>
      <p><span id="stateDisplay" class="state-badge">INIT</span></p>
    </div>
    <div class="box">
      <h2>分數 (SCORE)</h2>
      <p id="scoreDisplay">0</p>
    </div>
    <div class="box">
      <h2>消除行數 (LINES)</h2>
      <p id="linesDisplay">0</p>
    </div>
    <div class="box" style="font-size: 12px; color: #aaa;">
      <b>操作控制：</b><br>
      ← / → : 左右移動<br>
      ↑ : 旋轉<br>
      ↓ : 軟降 (Soft Drop)<br>
      空白鍵 : 硬降 (Hard Drop)<br>
      R : 重新開始 (Game Over 時)
    </div>
  </div>
</body>
</html>`;
    navigator.clipboard.writeText(rawHtml);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#1f1f28] border border-[#3f3f50] rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-gray-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#333342] bg-[#252532]">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-blue-400" />
            <h2 className="text-base font-bold text-white">核心架構解析：FSM 與網格模型</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-[#38384a] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm">
          {/* Layer 1 */}
          <div className="bg-[#181822] p-4 rounded-xl border border-[#2e2e3e]">
            <div className="flex items-center gap-2 text-cyan-400 font-bold mb-2">
              <Layers className="w-4 h-4" />
              <span>一、 網格資料層 (Grid Model & Discrete Logic)</span>
            </div>
            <ul className="list-disc list-inside space-y-1.5 text-gray-300 text-xs leading-relaxed">
              <li>標準 <code>10 (寬) x 20 (高)</code> 二維矩陣陣列。<code>0</code> 代表空，<code>1 ~ 7</code> 代表各色 Tetrominoes。</li>
              <li>純離散整數座標 <code>(x, y)</code> 檢測，絕不依賴連續物理引擎或浮點數運算。</li>
              <li><code>isColliding(piece, offsetX, offsetY)</code> 純網格邊界與佔位比對，完全避免穿牆或卡格錯誤。</li>
            </ul>
          </div>

          {/* Layer 2 */}
          <div className="bg-[#181822] p-4 rounded-xl border border-[#2e2e3e]">
            <div className="flex items-center gap-2 text-blue-400 font-bold mb-2">
              <Cpu className="w-4 h-4" />
              <span>二、 有限狀態機 (Finite State Machine - 5 狀態)</span>
            </div>
            <div className="text-xs text-gray-300 space-y-1 leading-relaxed">
              <p>徹底揚棄混亂的 <code>isFalling</code>、<code>isGameOver</code> 多重布林標記，將週期嚴格封裝：</p>
              <div className="font-mono bg-[#111118] p-3 rounded-lg border border-[#282836] text-[11px] text-gray-300 my-2 space-y-1">
                <div>• <b className="text-cyan-400">SPAWN</b>：生成新方塊，檢查初始重疊（若被堵死即轉入 GAME_OVER，否則 FALLING）。</div>
                <div>• <b className="text-blue-400">FALLING</b>：唯有在此狀態才處理左右移動、旋轉與重力下落，觸底轉入 LOCKING。</div>
                <div>• <b className="text-amber-400">LOCKING</b>：方塊寫入二維網格陣列，隨後進入 LINE_CLEAR。</div>
                <div>• <b className="text-emerald-400">LINE_CLEAR</b>：網格行掃描並消除滿行、結算得分，循環回到 SPAWN。</div>
                <div>• <b className="text-rose-400">GAME_OVER</b>：阻斷所有操控，僅允許重新開始。</div>
              </div>
            </div>
          </div>

          {/* Layer 3 */}
          <div className="bg-[#181822] p-4 rounded-xl border border-[#2e2e3e]">
            <div className="flex items-center gap-2 text-purple-400 font-bold mb-2">
              <Eye className="w-4 h-4" />
              <span>三、 渲染控制器 (View & Controller)</span>
            </div>
            <p className="text-xs text-gray-300 leading-relaxed">
              採用單向數據流：由 <code>requestAnimationFrame</code> 驅動 <code>game.update(dt)</code>，再由渲染器根據網格矩陣與目前活動方塊繪製 Canvas 畫面，達成資料層與顯示層的乾淨解耦。
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-[#252532] border-t border-[#333342] flex items-center justify-between">
          <span className="text-xs text-gray-400">
            原生 JavaScript + HTML5 Canvas 無相依架構
          </span>
          <button
            onClick={copyCode}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#38384a] hover:bg-[#46465c] text-xs font-semibold text-white transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Code className="w-3.5 h-3.5 text-blue-400" />}
            <span>{copied ? '已複製 HTML 範例' : '複製單檔 HTML5 範本'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
