import React, { useEffect, useRef } from 'react';
import { BLOCK_SIZE, COLORS, COLS, ROWS, TetrisGame } from '../engine/tetrisModel';
import { States, TetrisStateType } from '../types';

interface Props {
  game: TetrisGame;
  currentState: TetrisStateType;
  clearingRows: number[];
  isPaused: boolean;
  showGhost: boolean;
}

export const GameCanvas: React.FC<Props> = ({
  game,
  currentState,
  clearingRows,
  isPaused,
  showGhost
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const render = () => {
      // 1. 清空畫布
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 畫已固化的背景網格
      for (let r = 0; r < ROWS; r++) {
        const isRowClearing = clearingRows.includes(r);

        for (let c = 0; c < COLS; c++) {
          const cellVal = game.grid.grid[r][c];

          if (isRowClearing) {
            // 消行閃爍亮白效果
            drawBlock(ctx, c, r, '#ffffff', false, true);
          } else if (cellVal !== 0) {
            drawBlock(ctx, c, r, COLORS[cellVal] || '#aaa', false);
          } else {
            // 空空格線
            drawEmptyCell(ctx, c, r);
          }
        }
      }

      // 2. 畫影子方塊 (Ghost Piece) - 僅在 FALLING 且方塊存在時
      if (showGhost && game.currentPiece && currentState === States.FALLING) {
        const ghostY = game.getGhostY();
        const shape = game.currentPiece.shape;

        // 僅當影子位置與當前位置不同時才繪製
        if (ghostY > game.currentPiece.y) {
          for (let r = 0; r < shape.length; r++) {
            for (let c = 0; c < shape[r].length; c++) {
              if (shape[r][c] !== 0) {
                drawGhostBlock(
                  ctx,
                  game.currentPiece.x + c,
                  ghostY + r,
                  COLORS[game.currentPiece.type] || '#fff'
                );
              }
            }
          }
        }
      }

      // 3. 畫目前活動中的方塊
      if (game.currentPiece) {
        const shape = game.currentPiece.shape;
        for (let r = 0; r < shape.length; r++) {
          for (let c = 0; c < shape[r].length; c++) {
            if (shape[r][c] !== 0) {
              drawBlock(
                ctx,
                game.currentPiece.x + c,
                game.currentPiece.y + r,
                COLORS[game.currentPiece.type] || '#fff'
              );
            }
          }
        }
      }

      // 4. 暫停遮罩
      if (isPaused) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#f59e0b';
        ctx.font = 'bold 26px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('PAUSED', canvas.width / 2, canvas.height / 2 - 10);
        ctx.fillStyle = '#9ca3af';
        ctx.font = '14px Consolas, monospace';
        ctx.fillText('按 P 鍵或點擊以繼續', canvas.width / 2, canvas.height / 2 + 25);
      }

      // 5. Game Over 遮罩
      if (currentState === States.GAME_OVER) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // 警示裝飾線
        ctx.fillStyle = '#ff4d4d';
        ctx.fillRect(canvas.width / 2 - 90, canvas.height / 2 - 45, 180, 2);

        ctx.font = 'bold 28px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 10);

        ctx.fillStyle = '#cbd5e1';
        ctx.font = '14px Consolas, monospace';
        ctx.fillText('頂部被堵死 (碰撞阻斷)', canvas.width / 2, canvas.height / 2 + 20);

        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 13px Consolas, monospace';
        ctx.fillText('按 R 鍵或點擊下方重啟', canvas.width / 2, canvas.height / 2 + 48);
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [game, currentState, clearingRows, isPaused, showGhost]);

  // 繪製空網格
  function drawEmptyCell(ctx: CanvasRenderingContext2D, c: number, r: number) {
    const px = c * BLOCK_SIZE;
    const py = r * BLOCK_SIZE;
    ctx.fillStyle = '#111116';
    ctx.fillRect(px, py, BLOCK_SIZE, BLOCK_SIZE);

    ctx.strokeStyle = '#1d1d27';
    ctx.lineWidth = 1;
    ctx.strokeRect(px + 0.5, py + 0.5, BLOCK_SIZE - 1, BLOCK_SIZE - 1);
  }

  // 繪製彩色方塊 (立體斜角微光邊框)
  function drawBlock(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    color: string,
    isGhostGrid = false,
    isFlash = false
  ) {
    const px = x * BLOCK_SIZE;
    const py = y * BLOCK_SIZE;

    ctx.fillStyle = color;
    ctx.fillRect(px, py, BLOCK_SIZE, BLOCK_SIZE);

    if (isFlash) return;

    // 頂部與左側反光
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.fillRect(px, py, BLOCK_SIZE, 3);
    ctx.fillRect(px, py, 3, BLOCK_SIZE);

    // 底部與右側暗面
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.fillRect(px, py + BLOCK_SIZE - 3, BLOCK_SIZE, 3);
    ctx.fillRect(px + BLOCK_SIZE - 3, py, 3, BLOCK_SIZE);

    // 邊框
    ctx.strokeStyle = isGhostGrid ? '#222' : 'rgba(0, 0, 0, 0.4)';
    ctx.lineWidth = 1;
    ctx.strokeRect(px, py, BLOCK_SIZE, BLOCK_SIZE);
  }

  // 繪製影子預測落點方塊 (Ghost Block)
  function drawGhostBlock(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
    const px = x * BLOCK_SIZE;
    const py = y * BLOCK_SIZE;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.fillRect(px + 2, py + 2, BLOCK_SIZE - 4, BLOCK_SIZE - 4);

    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 3]);
    ctx.strokeRect(px + 1.5, py + 1.5, BLOCK_SIZE - 3, BLOCK_SIZE - 3);
    ctx.setLineDash([]);
  }

  return (
    <div className="relative inline-block rounded-xl overflow-hidden border-3 border-[#3f3f52] shadow-2xl bg-[#111116]">
      <canvas
        ref={canvasRef}
        width={COLS * BLOCK_SIZE}
        height={ROWS * BLOCK_SIZE}
        className="block"
      />
    </div>
  );
};
