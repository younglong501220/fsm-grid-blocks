import React, { useState } from 'react';
import { FSMTransitionLog, TetrisStateType } from '../types';
import { Terminal, ShieldCheck, ChevronDown, ChevronUp, Trash2 } from 'lucide-react';

interface Props {
  logs: FSMTransitionLog[];
  currentState: TetrisStateType;
  onClearLogs?: () => void;
}

export const FSMInspector: React.FC<Props> = ({ logs, currentState, onClearLogs }) => {
  const [collapsed, setCollapsed] = useState(false);

  const stateColors: Record<TetrisStateType, string> = {
    SPAWN: 'text-cyan-400 bg-cyan-950/70 border-cyan-700/60',
    FALLING: 'text-blue-400 bg-blue-950/70 border-blue-700/60',
    LOCKING: 'text-amber-400 bg-amber-950/70 border-amber-700/60',
    LINE_CLEAR: 'text-emerald-400 bg-emerald-950/70 border-emerald-700/60',
    GAME_OVER: 'text-rose-400 bg-rose-950/70 border-rose-700/60'
  };

  return (
    <div className="bg-[#24242e] border border-[#3d3d4e] rounded-xl p-4 shadow-lg text-white">
      <div className="flex items-center justify-between border-b border-[#363646] pb-2 mb-2.5">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-emerald-400" />
          <h3 className="text-xs font-bold tracking-wider text-gray-200 uppercase">
            FSM 狀態機執行歷程 (Inspector)
          </h3>
        </div>
        <div className="flex items-center gap-2">
          {onClearLogs && logs.length > 0 && (
            <button
              onClick={onClearLogs}
              title="清除日誌"
              className="p-1 hover:bg-[#333344] rounded text-gray-400 hover:text-gray-200 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="text-xs text-gray-400 hover:text-white flex items-center gap-1"
          >
            {collapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {!collapsed && (
        <>
          {/* 架構設計優勢標籤 */}
          <div className="mb-2 text-[11px] bg-[#1a1a24] text-gray-300 p-2 rounded border border-[#333342] flex items-start gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
            <span>
              <b>嚴格隔離：</b> 唯有在 <code>FALLING</code> 狀態接收鍵盤與觸控位移，消除與固化期間不可插斷，零滲漏與穿牆風險。
            </span>
          </div>

          {/* 滾動日誌列表 */}
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1 font-mono text-[11px] scrollbar-thin scrollbar-thumb-gray-600">
            {logs.length === 0 ? (
              <div className="text-center py-4 text-gray-500">等待狀態機事件觸發...</div>
            ) : (
              logs.slice(0, 15).map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between p-1.5 rounded bg-[#181820] border border-[#30303e] hover:border-[#444]"
                >
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] text-gray-500">
                      {new Date(log.timestamp).toTimeString().substring(0, 8)}
                    </span>
                    <span className={`px-1.5 py-0.2 rounded border text-[10px] ${stateColors[log.from]}`}>
                      {log.from}
                    </span>
                    <span className="text-gray-500">→</span>
                    <span className={`px-1.5 py-0.2 rounded border text-[10px] font-bold ${stateColors[log.to]}`}>
                      {log.to}
                    </span>
                  </div>
                  <span className="text-gray-400 truncate max-w-[200px] text-[10px] text-right ml-2" title={log.reason}>
                    {log.reason}
                  </span>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
};
