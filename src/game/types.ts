export type GameState = 'title' | 'playing' | 'paused' | 'gameover';

export type GameMode =
  | 'boss_raid'
  | 'survival_wave'
  | 'chaos_blitz'
  | 'king_of_hill'
  | 'classic'
  | 'reversi';

export type StadiumTheme = 'grove' | 'forge' | 'circuit' | 'sanctum';

export type Difficulty = 'normal' | 'ace';

export type ElementType = 'fire' | 'electric' | 'water' | 'grass';

export type FighterId = 'pyrofox' | 'voltchu' | 'aquafin' | 'leaflynx';

export type Direction = 'up' | 'down' | 'left' | 'right';

export type TileType = 'empty' | 'wall' | 'crate' | 'sudden_wall';

export type PowerupType =
  | 'bomb_up'
  | 'fire_up'
  | 'speed_up'
  | 'kick'
  | 'throw'
  | 'shield'
  | 'mega_shard'
  | 'heal_berry'
  | 'curse';

export type CurseType = 'slow' | 'confuse' | 'rapid_drop' | 'short_fuse';

export type Effectiveness = 'super' | 'resist' | 'neutral';

export type WildEnemyArchetype = 'chaser' | 'bomber' | 'dasher';

export interface RadarStats {
  speed: number;    // 1..100
  power: number;    // 1..100
  capacity: number; // 1..100
  skill: number;    // 1..100
  agility: number;  // 1..100 (detonation & dodge tempo)
  defense: number;  // 1..100
}

export interface FighterSpec {
  id: FighterId;
  name: string;
  element: ElementType;
  elementLabel: string;
  role: string;
  portraitUrl: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  glowColor: string;
  turfColor: string;
  baseSpeed: number; // tiles per second
  baseBombCap: number;
  baseBlast: number;
  bombFuse: number; // seconds
  skillName: string;
  skillShort: string;
  skillCooldown: number;
  bombName: string;
  strongAgainst: ElementType;
  weakAgainst: ElementType;
  megaTitle: string;
  megaBonusDesc: string;
  radar: RadarStats;
}

export interface PowerupItem {
  id: number;
  gx: number;
  gy: number;
  type: PowerupType;
  spawnAge: number;
}

export interface Bomb {
  id: number;
  ownerId: number; // -1 for wild enemy bombs
  element: ElementType;
  gx: number;
  gy: number;
  x: number; // tile-space float for smooth kick/throw
  y: number;
  fuse: number;
  maxFuse: number;
  blast: number;
  piercing: boolean;
  isMega?: boolean;
  // Sliding (kick)
  slideVx: number;
  slideVy: number;
  kickerId: number | null;
  kickGraceTimer: number;
  // Thrown arc
  isThrown: boolean;
  throwStartX: number;
  throwStartY: number;
  throwTargetX: number;
  throwTargetY: number;
  throwProgress: number; // 0..1
  throwDuration: number;
  // Owner can pass through bomb until leaving its initial tile
  passableByIds: number[];
  passableByWildIds?: number[];
}

export interface ExplosionCell {
  gx: number;
  gy: number;
  element: ElementType;
  ownerId: number;
  timer: number;
  maxTimer: number;
  isCenter: boolean;
  hitProcessed: boolean;
}

export interface LingeringHazard {
  gx: number;
  gy: number;
  element: ElementType;
  ownerId: number;
  timer: number;
  safeOwner?: boolean;
}

export interface VineEffect {
  ownerId: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  timer: number;
  maxTimer: number;
}

export interface GhostCurseSigil {
  id: number;
  casterId: number;
  gx: number;
  gy: number;
  windup: number;
  maxWindup: number;
  curseType: CurseType;
}

export interface BossSigil {
  id: number;
  gx: number;
  gy: number;
  windup: number;
  maxWindup: number;
  element: ElementType;
  sigilType?: 'meteor' | 'cross';
}

export interface BossEntity {
  name: string;
  element: ElementType;
  portraitUrl: string;
  x: number; // top-left center of 2x2 footprint (spans [x-0.9, x+0.9] around center)
  y: number;
  hp: number;
  maxHp: number;
  phase: 1 | 2;
  moveDir: Direction;
  moveTimer: number;
  attackCooldown: number;
  windupTimer: number;
  maxWindup: number;
  activeAttack: 'shockwave' | 'meteors' | 'summon' | null;
  hitFlashTimer: number;
  invulnTimer: number;
  alive: boolean;
  koTimer: number;
}

export interface WildEnemy {
  id: number;
  archetype: WildEnemyArchetype;
  x: number;
  y: number;
  facing: Direction;
  hp: number;
  maxHp: number;
  speed: number;
  stateTimer: number;
  bombTimer: number;
  telegraphTimer: number;
  dashTimer: number;
  dashDir: Direction | null;
  hitFlashTimer: number;
  invulnTimer: number;
  alive: boolean;
  koTimer: number;
  walkPhase: number;
}

export interface HillZone {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  scores: number[]; // per fighter slotIndex
  holderSlot: number | null;
  contested: boolean;
  targetScore: number;
}

export interface FighterEntity {
  slotIndex: number; // 0 = human player, 1..3 = AI bots / allies
  spec: FighterSpec;
  isPlayer: boolean;
  isAlly: boolean;
  x: number; // continuous tile coords
  y: number;
  facing: Direction;
  hp: number;
  maxHp: number;
  alive: boolean;
  isGhost: boolean;
  ghostAngle: number;
  ghostCastCooldown: number;
  kills: number;
  score: number;
  damageDealt: number;
  cratesBroken: number;
  powerupsCollected: number;
  // Stats & abilities
  bombCap: number;
  blast: number;
  speedBonus: number;
  hasKick: boolean;
  hasThrow: boolean;
  shieldTimer: number;
  invulnTimer: number;
  stunTimer: number;
  hitFlashTimer: number;
  // Curse status
  curse: CurseType | null;
  curseTimer: number;
  rapidDropCooldown: number;
  // Signature skill
  skillCooldown: number;
  skillActiveTimer: number;
  // Mega Evolution
  megaEnergy: number; // 0..100
  megaTimer: number;  // >0 while Mega Evolved
  // Animation & feel
  walkPhase: number;
  squashX: number;
  squashY: number;
  koTimer: number;
  // AI state
  aiDecisionTimer: number;
  aiTargetGx: number | null;
  aiTargetGy: number | null;
  aiMoveDir: Direction | null;
}

export interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  timer: number;
  maxTimer: number;
}

export interface ArenaState {
  mode: GameMode;
  stadiumTheme: StadiumTheme;
  difficulty: Difficulty;
  cols: number;
  rows: number;
  grid: TileType[][];
  turf: (number | null)[][];
  powerups: PowerupItem[];
  bombs: Bomb[];
  explosions: ExplosionCell[];
  hazards: LingeringHazard[];
  vines: VineEffect[];
  ghostSigils: GhostCurseSigil[];
  bossSigils: BossSigil[];
  boss: BossEntity | null;
  wildEnemies: WildEnemy[];
  waveNumber: number;
  maxWaves: number;
  waveBannerTimer: number;
  waveClearDelay: number;
  hillZone: HillZone | null;
  floatingTexts: FloatingText[];
  fighters: FighterEntity[];
  matchTimer: number;
  elapsed: number;
  suddenDeathActive: boolean;
  suddenDeathTimer: number;
  suddenDeathIndex: number;
  hitstopTimer: number;
  cameraTrauma: number;
  outcome: 'none' | 'victory' | 'defeat' | 'draw';
  winnerSlot: number | null;
  outcomeDelay: number;
  nextEntityId: number;
}

export interface HudFighterSnapshot {
  slotIndex: number;
  id: FighterId;
  name: string;
  element: ElementType;
  portraitUrl: string;
  primaryColor: string;
  isPlayer: boolean;
  isAlly: boolean;
  hp: number;
  maxHp: number;
  alive: boolean;
  isGhost: boolean;
  shieldActive: boolean;
  bombCap: number;
  blast: number;
  speedBonus: number;
  hasKick: boolean;
  hasThrow: boolean;
  curse: CurseType | null;
  curseTimer: number;
  skillName: string;
  skillCooldown: number;
  skillMaxCooldown: number;
  megaEnergy: number;
  megaTimer: number;
  kills: number;
  score: number;
  damageDealt: number;
  turfCount: number;
}

export interface HudSnapshot {
  mode: GameMode;
  stadiumTheme: StadiumTheme;
  matchTimer: number;
  elapsed: number;
  suddenDeathActive: boolean;
  aliveCount: number;
  totalPaintableTiles: number;
  outcome: 'none' | 'victory' | 'defeat' | 'draw';
  winnerSlot: number | null;
  fighters: HudFighterSnapshot[];
  boss: {
    name: string;
    portraitUrl: string;
    hp: number;
    maxHp: number;
    phase: 1 | 2;
    alive: boolean;
    activeAttack: string | null;
  } | null;
  waveNumber: number;
  maxWaves: number;
  wildEnemiesAlive: number;
  waveBannerTimer: number;
  hillZone: {
    scores: number[];
    holderSlot: number | null;
    contested: boolean;
    targetScore: number;
  } | null;
}
