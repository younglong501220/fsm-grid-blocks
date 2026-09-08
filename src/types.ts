export type TetrisStateType = 'SPAWN' | 'FALLING' | 'LOCKING' | 'LINE_CLEAR' | 'GAME_OVER';

export enum States {
  SPAWN = 'SPAWN',
  FALLING = 'FALLING',
  LOCKING = 'LOCKING',
  LINE_CLEAR = 'LINE_CLEAR',
  GAME_OVER = 'GAME_OVER'
}

export type PieceShape = number[][];

export interface PieceData {
  type: number;
  shape: PieceShape;
  x: number;
  y: number;
}

export interface FSMTransitionLog {
  id: string;
  timestamp: number;
  from: TetrisStateType;
  to: TetrisStateType;
  reason: string;
}

export interface GameStats {
  score: number;
  lines: number;
  level: number;
  highScore: number;
  dropInterval: number;
}

export type PlayerAction = 'LEFT' | 'RIGHT' | 'ROTATE' | 'SOFT_DROP' | 'HARD_DROP' | 'RESTART';
