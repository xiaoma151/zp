export enum TileType {
  NORMAL = 'normal',
  REWARD = 'reward',
  PENALTY = 'penalty',
  EVENT = 'event',
  START = 'start',
  END = 'end'
}

export interface TileData {
  id: number;
  type: TileType;
  content: string;
  effectValue?: number; // e.g., +2 steps, -1 steps, +100 points
}

export interface Player {
  id: number;
  name: string;
  avatar: string;
  color: string;
  position: number; // Index in the tiles array
  isFinished: boolean;
  skipTurn: boolean;
}

export interface GameConfig {
  themeName: string;
  tiles: TileData[];
  players: Player[];
}

export enum AppState {
  HOME = 'HOME',
  SETUP = 'SETUP',
  GAME = 'GAME',
  GAME_OVER = 'GAME_OVER'
}