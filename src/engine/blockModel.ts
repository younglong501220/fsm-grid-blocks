import { FSMTransitionLog, GameStats, PieceData, PieceShape, PlayerAction, States, BlockStateType } from '../types';
import { sounds } from './audio';

export const COLS = 11;
export const ROWS = 22;
export const BLOCK_SIZE = 28;

export const COLORS: (string | null)[] = [
  null,
  '#ff8fab', // 1: 長條 (珊瑚粉)
  '#4d908e', // 2: 鉤形 (青綠)
  '#f9c74f', // 3: 反鉤 (芥末黃)
  '#90be6d', // 4: 方塊 (鼠尾草綠)
  '#f3722c', // 5: 斜階 (橙)
  '#577590', // 6: 凸形 (石板藍)
  '#c77dff'  // 7: 反斜階 (薰衣草紫)
];

export const SHAPES: Record<number, PieceShape> = {
  1: [[0,0,0,0], [1,1,1,1], [0,0,0,0], [0,0,0,0]], // I
  2: [[1,0,0], [1,1,1], [0,0,0]],                   // J
  3: [[0,0,1], [1,1,1], [0,0,0]],                   // L
  4: [[1,1], [1,1]],                                 // O
  5: [[0,1,1], [1,1,0], [0,0,0]],                   // S
  6: [[0,1,0], [1,1,1], [0,0,0]],                   // T
  7: [[1,1,0], [0,1,1], [0,0,0]]                    // Z
};

export class GridModel {
  public cols: number;
  public rows: number;
  public grid: number[][];

  constructor(cols = COLS, rows = ROWS) {
    this.cols = cols;
    this.rows = rows;
    this.grid = this.createEmptyGrid();
  }

  createEmptyGrid(): number[][] {
    return Array.from({ length: this.rows }, () => Array(this.cols).fill(0));
  }

  reset() {
    this.grid = this.createEmptyGrid();
  }

  // 核心碰撞檢測：方塊在 (x, y) 座標時是否撞牆或已佔用網格
  isColliding(piece: { shape: PieceShape; x?: number; y?: number }, offsetX: number, offsetY: number): boolean {
    const shape = piece.shape;
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c] !== 0) {
          const nextX = offsetX + c;
          const nextY = offsetY + r;

          // 邊界檢查
          if (nextX < 0 || nextX >= this.cols || nextY >= this.rows) {
            return true;
          }
          // 地圖已填入方塊檢查 (且忽略上方頂出邊界外的起始位置)
          if (nextY >= 0 && this.grid[nextY][nextX] !== 0) {
            return true;
          }
        }
      }
    }
    return false;
  }

  // 固化方塊至網格陣列
  lockPiece(piece: PieceData) {
    const shape = piece.shape;
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c] !== 0) {
          const gridX = piece.x + c;
          const gridY = piece.y + r;
          if (gridY >= 0 && gridY < this.rows && gridX >= 0 && gridX < this.cols) {
            this.grid[gridY][gridX] = piece.type;
          }
        }
      }
    }
  }

  // 檢測哪些行是滿的
  getFullLines(): number[] {
    const fullLines: number[] = [];
    for (let r = 0; r < this.rows; r++) {
      if (this.grid[r].every(cell => cell !== 0)) {
        fullLines.push(r);
      }
    }
    return fullLines;
  }

  // 清除整行並回傳消除的行數
  clearFullLines(): number {
    let linesCleared = 0;
    for (let r = this.rows - 1; r >= 0; r--) {
      // 若整行都不是 0 代表滿行
      if (this.grid[r].every(cell => cell !== 0)) {
        this.grid.splice(r, 1);
        this.grid.unshift(Array(this.cols).fill(0));
        linesCleared++;
        r++; // 重新檢查下移後的同一行
      }
    }
    return linesCleared;
  }
}

export class Piece implements PieceData {
  public type: number;
  public shape: PieceShape;
  public x: number;
  public y: number;

  constructor(type: number) {
    this.type = type;
    this.shape = SHAPES[type].map(row => [...row]);
    this.x = Math.floor((COLS - this.shape[0].length) / 2);
    this.y = 0;
  }

  // 順時針旋轉矩陣
  rotate(): PieceShape {
    const rows = this.shape.length;
    const cols = this.shape[0].length;
    const rotated = Array.from({ length: cols }, () => Array(rows).fill(0));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        rotated[c][rows - 1 - r] = this.shape[r][c];
      }
    }
    return rotated;
  }
}

export interface BlockCallbacks {
  onStateChange?: (state: BlockStateType) => void;
  onStatsChange?: (stats: GameStats) => void;
  onLog?: (log: FSMTransitionLog) => void;
  onNextPieceChange?: (nextType: number) => void;
  onLineClearAnim?: (rows: number[]) => void;
}

export class BlockGame {
  public grid: GridModel;
  public currentPiece: Piece | null = null;
  public nextPieceType: number;
  public score: number = 0;
  public lines: number = 0;
  public level: number = 1;
  public highScore: number = 0;
  public baseDropInterval: number = 800; // ms
  public dropInterval: number = 800; // 重力下落週期 (ms)
  public dropTimer: number = 0;
  public isPaused: boolean = false;

  // 狀態機設定
  public state: BlockStateType = States.SPAWN;
  public callbacks: BlockCallbacks;

  // 動畫或暫緩鎖定用
  private clearAnimTimer: number = 0;
  private clearingRows: number[] = [];

  constructor(callbacks: BlockCallbacks = {}) {
    this.callbacks = callbacks;
    this.grid = new GridModel(COLS, ROWS);
    this.nextPieceType = this.randomPieceType();

    // 載入最高分
    if (typeof window !== 'undefined') {
      try {
        const saved = (localStorage.getItem('fsm_blocks_highscore') ?? localStorage.getItem('fsm_tetris_highscore'));
        if (saved) {
          this.highScore = parseInt(saved, 10) || 0;
        }
      } catch {
        // ignore
      }
    }

    this.stateEnter(this.state, '遊戲初始啟動');
  }

  randomPieceType(): number {
    return Math.floor(Math.random() * 7) + 1;
  }

  // 狀態切換入口
  transition(newState: BlockStateType, reason = '') {
    const oldState = this.state;
    this.state = newState;

    if (this.callbacks.onLog) {
      this.callbacks.onLog({
        id: Math.random().toString(36).substring(2, 9),
        timestamp: Date.now(),
        from: oldState,
        to: newState,
        reason: reason || `由 ${oldState} 轉移至 ${newState}`
      });
    }

    this.stateEnter(newState, reason);

    if (this.callbacks.onStateChange) {
      this.callbacks.onStateChange(newState);
    }
  }

  // 進入狀態時的單次動作 (OnEnter)
  stateEnter(state: BlockStateType, reason = '') {
    switch (state) {
      case States.SPAWN: {
        const spawnType = this.nextPieceType;
        this.nextPieceType = this.randomPieceType();
        if (this.callbacks.onNextPieceChange) {
          this.callbacks.onNextPieceChange(this.nextPieceType);
        }

        this.currentPiece = new Piece(spawnType);
        
        // 剛生成就碰撞 => 遊戲結束 (頂部被堵住)
        if (this.grid.isColliding(this.currentPiece, this.currentPiece.x, this.currentPiece.y)) {
          this.transition(States.GAME_OVER, '頂部網格遭佔用，無空間生成新方塊');
        } else {
          this.transition(States.FALLING, `方塊 #${spawnType} 生成成功，開始受控下落`);
        }
        break;
      }

      case States.FALLING: {
        this.dropTimer = 0;
        break;
      }

      case States.LOCKING: {
        if (this.currentPiece) {
          sounds.playLock();
          this.grid.lockPiece(this.currentPiece);
          this.currentPiece = null;
        }

        // 檢查是否有滿行需要消除
        const full = this.grid.getFullLines();
        if (full.length > 0) {
          this.clearingRows = full;
          if (this.callbacks.onLineClearAnim) {
            this.callbacks.onLineClearAnim(full);
          }
          this.clearAnimTimer = 180; // 180ms 視覺消除閃爍過渡
        } else {
          this.clearingRows = [];
          this.clearAnimTimer = 0;
        }

        this.transition(States.LINE_CLEAR, full.length > 0 ? `固化完畢，偵測到 ${full.length} 行滿格` : '固化完畢，無滿格行');
        break;
      }

      case States.LINE_CLEAR: {
        if (this.clearAnimTimer > 0) {
          // 在 update 中等待動畫倒數完成後清除
        } else {
          this.finishLineClear();
        }
        break;
      }

      case States.GAME_OVER: {
        sounds.playGameOver();
        if (this.score > this.highScore) {
          this.highScore = this.score;
          try {
            localStorage.setItem('fsm_blocks_highscore', this.score.toString());
          } catch {
            // ignore
          }
        }
        this.notifyStats();
        break;
      }
    }
  }

  private finishLineClear() {
    const cleared = this.grid.clearFullLines();
    this.clearingRows = [];
    if (cleared > 0) {
      sounds.playClear(cleared);
      this.lines += cleared;
      // 標準得分倍率 (1行: 100, 2行: 300, 3行: 500, 4行: 800) * 等級
      const lineScores = [0, 100, 300, 500, 800];
      const addedScore = (lineScores[cleared] || (cleared * 200)) * this.level;
      this.score += addedScore;

      // 每消除 10 行提升一級
      this.level = Math.floor(this.lines / 10) + 1;
      this.dropInterval = Math.max(120, this.baseDropInterval - (this.level - 1) * 70);

      if (this.score > this.highScore) {
        this.highScore = this.score;
        try {
          localStorage.setItem('fsm_blocks_highscore', this.score.toString());
        } catch {
          // ignore
        }
      }

      this.notifyStats();
    }
    this.transition(States.SPAWN, cleared > 0 ? `完成消除 ${cleared} 行，生成下一顆方塊` : '無需消除，生成下一顆方塊');
  }

  notifyStats() {
    if (this.callbacks.onStatsChange) {
      this.callbacks.onStatsChange({
        score: this.score,
        lines: this.lines,
        level: this.level,
        highScore: this.highScore,
        dropInterval: this.dropInterval
      });
    }
  }

  // 狀態心跳更新 (Tick / Update)
  update(deltaTime: number) {
    if (this.isPaused) return;

    if (this.state === States.FALLING) {
      this.dropTimer += deltaTime;
      if (this.dropTimer >= this.dropInterval) {
        this.dropTimer = 0;
        this.stepDown();
      }
    } else if (this.state === States.LINE_CLEAR) {
      if (this.clearAnimTimer > 0) {
        this.clearAnimTimer -= deltaTime;
        if (this.clearAnimTimer <= 0) {
          this.clearAnimTimer = 0;
          this.finishLineClear();
        }
      }
    }
  }

  // 往下推進 1 格
  stepDown() {
    if (!this.currentPiece) return;

    if (!this.grid.isColliding(this.currentPiece, this.currentPiece.x, this.currentPiece.y + 1)) {
      this.currentPiece.y++;
    } else {
      this.transition(States.LOCKING, '方塊接觸底部或下方已有方塊，進入鎖定');
    }
  }

  // 計算影子方塊 (Ghost Piece) 的落點 Y 座標
  getGhostY(): number {
    if (!this.currentPiece) return 0;
    let ghostY = this.currentPiece.y;
    while (!this.grid.isColliding(this.currentPiece, this.currentPiece.x, ghostY + 1)) {
      ghostY++;
    }
    return ghostY;
  }

  // 玩家輸入處理 (只有在 FALLING 狀態下接受位移與旋轉)
  handleInput(action: PlayerAction) {
    if (this.state === States.GAME_OVER) {
      if (action === 'RESTART') {
        this.restart();
      }
      return;
    }

    if (this.isPaused && action !== 'RESTART') {
      return;
    }

    if (action === 'RESTART') {
      this.restart();
      return;
    }

    // 嚴格狀態限制：非 FALLING 狀態直接忽視位移與旋轉指令
    if (this.state !== States.FALLING || !this.currentPiece) return;

    switch (action) {
      case 'LEFT':
        if (!this.grid.isColliding(this.currentPiece, this.currentPiece.x - 1, this.currentPiece.y)) {
          this.currentPiece.x--;
          sounds.playMove();
        }
        break;

      case 'RIGHT':
        if (!this.grid.isColliding(this.currentPiece, this.currentPiece.x + 1, this.currentPiece.y)) {
          this.currentPiece.x++;
          sounds.playMove();
        }
        break;

      case 'ROTATE': {
        const rotatedShape = this.currentPiece.rotate();
        const oldShape = this.currentPiece.shape;
        this.currentPiece.shape = rotatedShape;

        // Wall Kick 基本防卡推移 (標準單格踢牆容錯)
        if (this.grid.isColliding(this.currentPiece, this.currentPiece.x, this.currentPiece.y)) {
          // 嘗試向左推 1 格
          if (!this.grid.isColliding(this.currentPiece, this.currentPiece.x - 1, this.currentPiece.y)) {
            this.currentPiece.x--;
            sounds.playRotate();
            return;
          }
          // 嘗試向右推 1 格
          if (!this.grid.isColliding(this.currentPiece, this.currentPiece.x + 1, this.currentPiece.y)) {
            this.currentPiece.x++;
            sounds.playRotate();
            return;
          }
          // 還是卡住則回退原形狀
          this.currentPiece.shape = oldShape;
        } else {
          sounds.playRotate();
        }
        break;
      }

      case 'SOFT_DROP':
        this.stepDown();
        sounds.playDrop();
        break;

      case 'HARD_DROP': {
        let dropCount = 0;
        while (!this.grid.isColliding(this.currentPiece, this.currentPiece.x, this.currentPiece.y + 1)) {
          this.currentPiece.y++;
          dropCount++;
        }
        // 硬降額外小加分
        this.score += dropCount * 2;
        this.notifyStats();
        sounds.playDrop();
        this.transition(States.LOCKING, `玩家執行硬降 (Hard Drop)，直墜 ${dropCount} 格並鎖定`);
        break;
      }
    }
  }

  restart() {
    this.grid.reset();
    this.currentPiece = null;
    this.score = 0;
    this.lines = 0;
    this.level = 1;
    this.dropInterval = this.baseDropInterval;
    this.nextPieceType = this.randomPieceType();
    this.clearingRows = [];
    this.clearAnimTimer = 0;
    this.isPaused = false;
    this.notifyStats();
    if (this.callbacks.onNextPieceChange) {
      this.callbacks.onNextPieceChange(this.nextPieceType);
    }
    this.transition(States.SPAWN, '遊戲重設，進入 SPAWN 狀態');
  }

  togglePause(): boolean {
    if (this.state === States.GAME_OVER) return false;
    this.isPaused = !this.isPaused;
    return this.isPaused;
  }
}
