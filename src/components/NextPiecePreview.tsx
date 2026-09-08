import React, { useEffect, useRef } from 'react';
import { COLORS, SHAPES } from '../engine/tetrisModel';

interface Props {
  pieceType: number;
}

export const NextPiecePreview: React.FC<Props> = ({ pieceType }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!pieceType || !SHAPES[pieceType]) return;

    const shape = SHAPES[pieceType];
    const color = COLORS[pieceType] || '#fff';
    const rows = shape.length;
    const cols = shape[0].length;
    const cellSize = 22;

    const totalWidth = cols * cellSize;
    const totalHeight = rows * cellSize;
    const startX = Math.floor((canvas.width - totalWidth) / 2);
    const startY = Math.floor((canvas.height - totalHeight) / 2);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (shape[r][c] !== 0) {
          const px = startX + c * cellSize;
          const py = startY + r * cellSize;

          ctx.fillStyle = color;
          ctx.fillRect(px, py, cellSize, cellSize);

          // 立體微反光邊框
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(px + 1, py + 1, cellSize - 2, cellSize - 2);

          ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
          ctx.lineWidth = 1;
          ctx.strokeRect(px, py, cellSize, cellSize);
        }
      }
    }
  }, [pieceType]);

  return (
    <div className="flex flex-col items-center justify-center p-3 rounded-lg bg-[#2b2b36] border border-[#444]/60">
      <span className="text-xs font-semibold tracking-wider text-gray-400 uppercase mb-2">
        下一個方塊 (NEXT)
      </span>
      <canvas
        ref={canvasRef}
        width={100}
        height={80}
        className="bg-[#181820] rounded border border-[#3a3a46]"
      />
    </div>
  );
};
