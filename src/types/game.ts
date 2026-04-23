import * as THREE from 'three';

export type GameState = 'START' | 'GARAGE' | 'PLAYING' | 'GAMEOVER';

export interface Vehicle {
  id: number;
  name: string;
  price: number;
  color: string;
  stats: {
    speed: number;
    acceleration: number;
    handling: number;
  };
}

export interface GameData {
  gameState: GameState;
  speed: number;
  playerX: number;
  playerZ: number;
  driftVelocity: number;
  actualPlayerPos: THREE.Vector3;
  keys: { [key: string]: boolean };
  lineOffset: number;
  traffic: TrafficEntity[];
}

export interface TrafficEntity {
  laneX: number;
  zOffset: number;
  speed: number;
  passed: boolean;
}

export interface Upgrades {
  engine: number;
  tires: number;
  nitro: number;
}
