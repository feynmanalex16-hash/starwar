export type GameState = 'START' | 'PLAYING' | 'PAUSED' | 'GAMEOVER';

export interface Point {
  x: number;
  y: number;
}

export interface Entity {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
}

export type WeaponType = 'BASIC' | 'SHOTGUN' | 'HOMING';

export interface Player extends Entity {
  hp: number;
  maxHp: number;
  invulnerable: boolean;
  invulnerableTimer: number;
  powerUp: 'NONE' | 'TRIPLE_SHOT' | 'SHOTGUN_UPGRADE' | 'HOMING_UPGRADE';
  powerUpTimer: number;
  shield: boolean;
  energy: number;
  maxEnergy: number;
  isUsingUltimate: boolean;
  ultimateTimer: number;
  weapon: WeaponType;
}

export interface Bullet extends Entity {
  damage: number;
  angle: number;
  type?: WeaponType;
  range?: number;
  spawnX: number;
  spawnY: number;
  targetId?: string;
  isEnemy?: boolean;
}

export type EnemyType = 'BASIC' | 'FAST' | 'HEAVY';

export interface Enemy extends Entity {
  type: EnemyType;
  hp: number;
  maxHp: number;
  scoreValue: number;
  color: string;
  glowColor: string;
  lastShotTime?: number;
}

export type PowerUpType = 'TRIPLE_SHOT' | 'SHIELD' | 'SHOTGUN' | 'HOMING';

export interface PowerUp extends Entity {
  type: PowerUpType;
  color: string;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  icon: string;
}
