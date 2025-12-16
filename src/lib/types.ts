export interface Bubble {
  id: number | string;
  x: number;
  y: number;
  color: string;
  gridRow?: number;
  gridCol?: number;
  vx?: number;
  vy?: number;
  isPopping?: boolean;
}

export interface FloatingScore {
  id: number;
  x: number;
  y: number;
  points: number;
}

export type GameOverReason = 'lose' | 'time' | 'win';
