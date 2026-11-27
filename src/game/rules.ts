import { BOSS_PORTRAIT_URL, FIGHTERS, FIGHTER_ORDER, MODE_SPECS } from './fighters';
import {
  ArenaState,
  Bomb,
  BossEntity,
  CurseType,
  Difficulty,
  Direction,
  Effectiveness,
  ElementType,
  ExplosionCell,
  FighterEntity,
  FighterId,
  GameMode,
  HudSnapshot,
  PowerupType,
  StadiumTheme,
  TileType,
  WildEnemy,
  WildEnemyArchetype,
} from './types';

export const GRID_COLS = 15;
export const GRID_ROWS = 13;
export const TILE_SIZE = 48;
export const CLASSIC_DURATION = 120;
export const REVERSI_DURATION = 95;
export const CHAOS_DURATION = 75;
export const BOSS_RAID_DURATION = 180;
export const HILL_DURATION = 135;
export const SURVIVAL_DURATION = 240;
export const SUDDEN_DEATH_START = 35;

export interface InputState {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  placeBomb: boolean;
  useSkill: boolean;
  actionThrowKick: boolean;
  megaEvolve?: boolean;
  /** Arah analog (joystick layar sentuh), -1..1. Jika terisi, menggantikan up/down/left/right. */
  moveX?: number;
  moveY?: number;
}

/** Tombol aksi (on/off) pada InputState, tanpa sumbu analog. */
export type ButtonInputKey = Exclude<keyof InputState, 'moveX' | 'moveY'>;

export interface SimulationEvents {
  bombPlaced?: ElementType;
  explosion?: ElementType;
  powerup?: boolean;
  skill?: ElementType;
  megaEvolve?: boolean;
  bossAttack?: boolean;
  waveCleared?: boolean;
  hit?: boolean;
  ko?: boolean;
  kick?: boolean;
  suddenDeathStart?: boolean;
  matchEnd?: boolean;
  won?: boolean;
  particleBursts: Array<{
    x: number;
    y: number;
    color: string;
    count: number;
    speed: number;
  }>;
}

const SPAWN_CORNERS: Array<{ gx: number; gy: number; facing: Direction }> = [
  { gx: 1, gy: 1, facing: 'right' },
  { gx: GRID_COLS - 2, gy: GRID_ROWS - 2, facing: 'left' },
  { gx: GRID_COLS - 2, gy: 1, facing: 'down' },
  { gx: 1, gy: GRID_ROWS - 2, facing: 'up' },
];

export function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function isSpawnSafeTile(gx: number, gy: number): boolean {
  for (const c of SPAWN_CORNERS) {
    const dist = Math.abs(gx - c.gx) + Math.abs(gy - c.gy);
    if (dist <= 1) return true;
  }
  return false;
}

export function createArenaGrid(seed = Date.now(), crateDensity = 0.68): TileType[][] {
  const rng = seededRandom(seed);
  const grid: TileType[][] = [];

  for (let y = 0; y < GRID_ROWS; y++) {
    const row: TileType[] = [];
    for (let x = 0; x < GRID_COLS; x++) {
      if (x === 0 || y === 0 || x === GRID_COLS - 1 || y === GRID_ROWS - 1) {
        row.push('wall');
      } else if (x % 2 === 0 && y % 2 === 0) {
        row.push('wall');
      } else if (isSpawnSafeTile(x, y)) {
        row.push('empty');
      } else {
        row.push(rng() < crateDensity ? 'crate' : 'empty');
      }
    }
    grid.push(row);
  }
  return grid;
}

export function buildSuddenDeathSpiral(): Array<{ gx: number; gy: number }> {
  const coords: Array<{ gx: number; gy: number }> = [];
  let left = 1;
  let right = GRID_COLS - 2;
  let top = 1;
  let bottom = GRID_ROWS - 2;

  while (left <= right && top <= bottom) {
    for (let x = left; x <= right; x++) coords.push({ gx: x, gy: top });
    top++;
    for (let y = top; y <= bottom; y++) coords.push({ gx: right, gy: y });
    right--;
    if (top <= bottom) {
      for (let x = right; x >= left; x--) coords.push({ gx: x, gy: bottom });
      bottom--;
    }
    if (left <= right) {
      for (let y = bottom; y >= top; y--) coords.push({ gx: left, gy: y });
      left++;
    }
  }
  return coords;
}

const SUDDEN_DEATH_SPIRAL = buildSuddenDeathSpiral();

export function getNextSuddenDeathTile(index: number): { gx: number; gy: number } | null {
  if (index < 0 || index >= SUDDEN_DEATH_SPIRAL.length) return null;
  return SUDDEN_DEATH_SPIRAL[index];
}

export function getTypeEffectiveness(attacker: ElementType, defender: ElementType): Effectiveness {
  if (attacker === defender) return 'resist';
  if (
    (attacker === 'fire' && (defender === 'grass' || defender === 'electric')) ||
    (attacker === 'grass' && defender === 'water') ||
    (attacker === 'water' && defender === 'fire') ||
    (attacker === 'electric' && defender === 'water')
  ) {
    return 'super';
  }
  if (
    (attacker === 'grass' && defender === 'fire') ||
    (attacker === 'water' && defender === 'grass') ||
    (attacker === 'fire' && defender === 'water')
  ) {
    return 'resist';
  }
  return 'neutral';
}

function getDefaultStadiumForMode(mode: GameMode): StadiumTheme {
  return MODE_SPECS.find((m) => m.id === mode)?.defaultStadium ?? 'grove';
}

function spawnWaveEnemies(
  state: ArenaState,
  wave: number
): WildEnemy[] {
  const rng = Math.random;
  const total = Math.min(11, 1 + wave * 2); // W1:3, W2:5, W3:7, W4:9, W5:11
  const candidates: Array<{ gx: number; gy: number }> = [];
  const player = state.fighters[0];

  for (let y = 1; y < state.rows - 1; y++) {
    for (let x = 1; x < state.cols - 1; x++) {
      if (state.grid[y][x] === 'empty') {
        const dist = Math.hypot(x + 0.5 - player.x, y + 0.5 - player.y);
        if (dist >= 4.2) candidates.push({ gx: x, gy: y });
      }
    }
  }
  // Fallback if map is dense
  if (candidates.length < total) {
    for (const c of SPAWN_CORNERS.slice(1)) {
      candidates.push({ gx: c.gx, gy: c.gy });
    }
  }

  const enemies: WildEnemy[] = [];
  for (let i = 0; i < total; i++) {
    const spot = candidates[Math.floor(rng() * candidates.length)] ?? { gx: 13, gy: 11 };
    let archetype: WildEnemyArchetype = 'chaser';
    if (wave >= 1 && i % 3 === 1) archetype = 'bomber';
    if (wave >= 2 && i % 3 === 2) archetype = 'dasher';

    const maxHp = archetype === 'bomber' ? 2 : wave >= 4 ? 2 : 1;
    const speed =
      archetype === 'chaser'
        ? 2.35 + wave * 0.14
        : archetype === 'bomber'
        ? 2.0 + wave * 0.1
        : 2.5 + wave * 0.12;

    enemies.push({
      id: state.nextEntityId++,
      archetype,
      x: spot.gx + 0.5,
      y: spot.gy + 0.5,
      facing: 'left',
      hp: maxHp,
      maxHp,
      speed,
      stateTimer: 0.3 + i * 0.15,
      bombTimer: 2.5 + (i % 3) * 0.8,
      telegraphTimer: 0,
      dashTimer: 0,
      dashDir: null,
      hitFlashTimer: 0,
      invulnTimer: 0.4,
      alive: true,
      koTimer: 0,
      walkPhase: 0,
    });
  }
  return enemies;
}

export function createArenaState(
  playerFighterId: FighterId,
  mode: GameMode,
  difficulty: Difficulty,
  seed = Date.now(),
  stadiumTheme?: StadiumTheme
): ArenaState {
  const density =
    mode === 'chaos_blitz'
      ? 0.58
      : mode === 'boss_raid'
      ? 0.48
      : mode === 'survival_wave'
      ? 0.50
      : 0.68;
  const grid = createArenaGrid(seed, density);
  const turf: (number | null)[][] = Array.from({ length: GRID_ROWS }, () =>
    Array.from({ length: GRID_COLS }, () => null)
  );

  // Clear center arena for Boss Raid (2x2 boss arena) or King of the Hill (3x3 control zone)
  if (mode === 'boss_raid') {
    for (let y = 4; y <= 8; y++) {
      for (let x = 5; x <= 9; x++) {
        grid[y][x] = 'empty';
      }
    }
  } else if (mode === 'king_of_hill') {
    for (let y = 5; y <= 7; y++) {
      for (let x = 6; x <= 8; x++) {
        grid[y][x] = 'empty';
      }
    }
  }

  const others = FIGHTER_ORDER.filter((id) => id !== playerFighterId);
  const rosterIds: FighterId[] =
    mode === 'survival_wave' ? [playerFighterId] : [playerFighterId, ...others];

  const fighters: FighterEntity[] = rosterIds.map((id, idx) => {
    const spec = FIGHTERS[id];
    const spawn = SPAWN_CORNERS[idx];
    if (mode === 'reversi') {
      turf[spawn.gy][spawn.gx] = idx;
    }
    const isChaos = mode === 'chaos_blitz';
    return {
      slotIndex: idx,
      spec,
      isPlayer: idx === 0,
      isAlly: mode === 'boss_raid' || idx === 0,
      x: spawn.gx + 0.5,
      y: spawn.gy + 0.5,
      facing: spawn.facing,
      hp: mode === 'survival_wave' ? 4 : 3,
      maxHp: mode === 'survival_wave' ? 4 : 3,
      alive: true,
      isGhost: false,
      ghostAngle: idx * (Math.PI / 2),
      ghostCastCooldown: 3.5 + idx * 0.7,
      kills: 0,
      score: 0,
      damageDealt: 0,
      cratesBroken: 0,
      powerupsCollected: 0,
      bombCap: isChaos ? 3 : spec.baseBombCap,
      blast: isChaos ? 3 : spec.baseBlast,
      speedBonus: isChaos ? 1 : 0,
      hasKick: isChaos,
      hasThrow: false,
      shieldTimer: 0,
      invulnTimer: 0,
      stunTimer: 0,
      hitFlashTimer: 0,
      curse: null,
      curseTimer: 0,
      rapidDropCooldown: 0,
      skillCooldown: 0,
      skillActiveTimer: 0,
      megaEnergy: isChaos ? 35 : 0,
      megaTimer: 0,
      walkPhase: 0,
      squashX: 1,
      squashY: 1,
      koTimer: 0,
      aiDecisionTimer: 0.1 + idx * 0.08,
      aiTargetGx: null,
      aiTargetGy: null,
      aiMoveDir: null,
    };
  });

  const boss: BossEntity | null =
    mode === 'boss_raid'
      ? {
          name: 'Magma Titan',
          element: 'fire',
          portraitUrl: BOSS_PORTRAIT_URL,
          x: 7.5,
          y: 6.5,
          hp: difficulty === 'ace' ? 30 : 22,
          maxHp: difficulty === 'ace' ? 30 : 22,
          phase: 1,
          moveDir: 'left',
          moveTimer: 0.9,
          attackCooldown: 3.2,
          windupTimer: 0,
          maxWindup: 1.0,
          activeAttack: null,
          hitFlashTimer: 0,
          invulnTimer: 0,
          alive: true,
          koTimer: 0,
        }
      : null;

  const hillZone =
    mode === 'king_of_hill'
      ? {
          minX: 6,
          maxX: 8,
          minY: 5,
          maxY: 7,
          scores: fighters.map(() => 0),
          holderSlot: null,
          contested: false,
          targetScore: 100,
        }
      : null;

  const matchDuration =
    mode === 'reversi'
      ? REVERSI_DURATION
      : mode === 'chaos_blitz'
      ? CHAOS_DURATION
      : mode === 'boss_raid'
      ? BOSS_RAID_DURATION
      : mode === 'king_of_hill'
      ? HILL_DURATION
      : mode === 'survival_wave'
      ? SURVIVAL_DURATION
      : CLASSIC_DURATION;

  const state: ArenaState = {
    mode,
    stadiumTheme: stadiumTheme ?? getDefaultStadiumForMode(mode),
    difficulty,
    cols: GRID_COLS,
    rows: GRID_ROWS,
    grid,
    turf,
    powerups: [],
    bombs: [],
    explosions: [],
    hazards: [],
    vines: [],
    ghostSigils: [],
    bossSigils: [],
    boss,
    wildEnemies: [],
    waveNumber: mode === 'survival_wave' ? 1 : 0,
    maxWaves: 5,
    waveBannerTimer: mode === 'survival_wave' ? 1.8 : 0,
    waveClearDelay: 0,
    hillZone,
    floatingTexts: [],
    fighters,
    matchTimer: matchDuration,
    elapsed: 0,
    suddenDeathActive: false,
    suddenDeathTimer: 0,
    suddenDeathIndex: 0,
    hitstopTimer: 0,
    cameraTrauma: 0,
    outcome: 'none',
    winnerSlot: null,
    outcomeDelay: 0,
    nextEntityId: 1,
  };

  if (mode === 'survival_wave') {
    state.wildEnemies = spawnWaveEnemies(state, 1);
  }

  return state;
}

export function isTileSolidForWalk(state: ArenaState, gx: number, gy: number): boolean {
  if (gx < 0 || gy < 0 || gx >= state.cols || gy >= state.rows) return true;
  const tile = state.grid[gy][gx];
  return tile === 'wall' || tile === 'crate' || tile === 'sudden_wall';
}

export function findBombAtTile(
  state: ArenaState,
  gx: number,
  gy: number,
  excludeBombId?: number
): Bomb | undefined {
  return state.bombs.find(
    (b) => !b.isThrown && b.id !== excludeBombId && Math.round(b.x - 0.5) === gx && Math.round(b.y - 0.5) === gy
  );
}

export function computeExplosionCells(
  grid: TileType[][],
  originX: number,
  originY: number,
  blast: number,
  piercing = false
): {
  cells: Array<{ gx: number; gy: number; isCenter: boolean }>;
  cratesBroken: Array<{ gx: number; gy: number }>;
} {
  const rows = grid.length;
  const cols = grid[0].length;
  const cells: Array<{ gx: number; gy: number; isCenter: boolean }> = [];
  const cratesBroken: Array<{ gx: number; gy: number }> = [];

  if (
    originX >= 0 &&
    originY >= 0 &&
    originX < cols &&
    originY < rows &&
    grid[originY][originX] !== 'wall' &&
    grid[originY][originX] !== 'sudden_wall'
  ) {
    cells.push({ gx: originX, gy: originY, isCenter: true });
  }

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  for (const [dx, dy] of dirs) {
    for (let step = 1; step <= blast; step++) {
      const nx = originX + dx * step;
      const ny = originY + dy * step;
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) break;
      const t = grid[ny][nx];
      if (t === 'wall' || t === 'sudden_wall') break;
      cells.push({ gx: nx, gy: ny, isCenter: false });
      if (t === 'crate') {
        cratesBroken.push({ gx: nx, gy: ny });
        if (!piercing) break;
      }
    }
  }

  return { cells, cratesBroken };
}

function rollPowerupDrop(rng: () => number, mode: GameMode): PowerupType | null {
  const dropChance = mode === 'chaos_blitz' ? 0.65 : 0.46;
  if (rng() > dropChance) return null;
  const isPve = mode === 'boss_raid' || mode === 'survival_wave';
  const table: Array<[number, PowerupType]> = isPve
    ? [
        [0.18, 'bomb_up'],
        [0.36, 'fire_up'],
        [0.52, 'speed_up'],
        [0.64, 'kick'],
        [0.72, 'throw'],
        [0.80, 'shield'],
        [0.91, 'mega_shard'],
        [0.97, 'heal_berry'],
        [1.0, 'curse'],
      ]
    : [
        [0.20, 'bomb_up'],
        [0.40, 'fire_up'],
        [0.56, 'speed_up'],
        [0.68, 'kick'],
        [0.77, 'throw'],
        [0.85, 'shield'],
        [0.95, 'mega_shard'],
        [1.0, 'curse'],
      ];
  const roll = rng();
  for (const [threshold, type] of table) {
    if (roll <= threshold) return type;
  }
  return 'fire_up';
}

function randomCurse(): CurseType {
  const curses: CurseType[] = ['slow', 'confuse', 'rapid_drop', 'short_fuse'];
  return curses[Math.floor(Math.random() * curses.length)];
}

function dirToVec(dir: Direction): { dx: number; dy: number } {
  switch (dir) {
    case 'up':
      return { dx: 0, dy: -1 };
    case 'down':
      return { dx: 0, dy: 1 };
    case 'left':
      return { dx: -1, dy: 0 };
    case 'right':
      return { dx: 1, dy: 0 };
  }
}

export function getEffectiveBombCap(f: FighterEntity): number {
  return f.bombCap + (f.megaTimer > 0 ? 1 : 0);
}

export function getEffectiveBlast(f: FighterEntity): number {
  return f.blast + (f.megaTimer > 0 ? 1 : 0);
}

export function getFighterSpeed(f: FighterEntity): number {
  let spd = f.spec.baseSpeed + f.speedBonus * 0.45;
  if (f.skillActiveTimer > 0 && f.spec.id === 'aquafin') {
    spd *= 1.25;
  }
  if (f.megaTimer > 0) {
    spd *= 1.22;
  }
  if (f.curse === 'slow') {
    spd *= 0.56;
  }
  return Math.min(spd, 7.2);
}

export function grantMegaEnergy(state: ArenaState, f: FighterEntity, amount: number) {
  if (!f.alive || f.megaTimer > 0) return;
  const mult = state.mode === 'chaos_blitz' ? 1.75 : 1.0;
  f.megaEnergy = Math.min(100, f.megaEnergy + amount * mult);
}

export function triggerMegaEvolution(
  state: ArenaState,
  fighter: FighterEntity,
  events?: SimulationEvents
): boolean {
  if (!fighter.alive || fighter.megaTimer > 0 || fighter.megaEnergy < 100) return false;
  fighter.megaEnergy = 0;
  fighter.megaTimer = 10.0;
  fighter.shieldTimer = Math.max(fighter.shieldTimer, 2.5);
  fighter.curse = null;
  fighter.curseTimer = 0;
  fighter.skillCooldown = fighter.skillCooldown * 0.5;
  fighter.squashX = 1.32;
  fighter.squashY = 1.32;
  state.hitstopTimer = Math.max(state.hitstopTimer, 0.05);
  state.cameraTrauma = Math.min(1, state.cameraTrauma + 0.35);

  // Mega Shockwave: repel nearby bombs outward & stun nearby enemies
  const fgx = Math.floor(fighter.x);
  const fgy = Math.floor(fighter.y);
  for (const b of state.bombs) {
    if (b.isThrown) continue;
    const bgx = Math.round(b.x - 0.5);
    const bgy = Math.round(b.y - 0.5);
    const dx = bgx - fgx;
    const dy = bgy - fgy;
    const manhattan = Math.abs(dx) + Math.abs(dy);
    if (manhattan >= 1 && manhattan <= 2) {
      const pushX = Math.abs(dx) >= Math.abs(dy) ? Math.sign(dx) : 0;
      const pushY = Math.abs(dy) > Math.abs(dx) ? Math.sign(dy) : 0;
      pushBombInDirection(state, b, fighter, pushX, pushY);
    }
  }
  for (const other of state.fighters) {
    if (other.slotIndex === fighter.slotIndex || !other.alive) continue;
    if (state.mode === 'boss_raid' && other.isAlly && fighter.isAlly) continue;
    if (Math.hypot(other.x - fighter.x, other.y - fighter.y) <= 2.3) {
      other.stunTimer = Math.max(other.stunTimer, 0.85);
      other.hitFlashTimer = 0.14;
      addFloatingText(state, other.x, other.y - 0.5, 'Shocked!', '#FDE047');
    }
  }
  for (const enemy of state.wildEnemies) {
    if (!enemy.alive) continue;
    if (Math.hypot(enemy.x - fighter.x, enemy.y - fighter.y) <= 2.3) {
      damageWildEnemy(state, enemy, fighter.slotIndex, 1, events);
    }
  }

  addFloatingText(state, fighter.x, fighter.y - 0.7, `${fighter.spec.megaTitle}!`, '#FDE047');
  if (events) {
    events.megaEvolve = true;
    events.particleBursts.push({
      x: fighter.x,
      y: fighter.y,
      color: '#FDE047',
      count: 26,
      speed: 5.2,
    });
  }
  return true;
}

export function canPlaceBomb(state: ArenaState, fighter: FighterEntity): boolean {
  if (!fighter.alive || fighter.stunTimer > 0) return false;
  const activeCount = state.bombs.filter((b) => b.ownerId === fighter.slotIndex).length;
  if (activeCount >= getEffectiveBombCap(fighter)) return false;
  const gx = Math.floor(fighter.x);
  const gy = Math.floor(fighter.y);
  if (isTileSolidForWalk(state, gx, gy)) return false;
  if (findBombAtTile(state, gx, gy)) return false;
  return true;
}

const FIGHTER_RADIUS = 0.34;

export function doesFighterOverlapTile(
  fighter: Pick<FighterEntity, 'x' | 'y'>,
  gx: number,
  gy: number,
  radius = FIGHTER_RADIUS
): boolean {
  return (
    fighter.x + radius > gx &&
    fighter.x - radius < gx + 1 &&
    fighter.y + radius > gy &&
    fighter.y - radius < gy + 1
  );
}

export function placeBombForFighter(
  state: ArenaState,
  fighter: FighterEntity,
  events?: SimulationEvents
): Bomb | null {
  if (!canPlaceBomb(state, fighter)) return null;
  const gx = Math.floor(fighter.x);
  const gy = Math.floor(fighter.y);
  let fuse =
    fighter.curse === 'short_fuse' ? Math.max(0.9, fighter.spec.bombFuse * 0.52) : fighter.spec.bombFuse;
  if (state.mode === 'chaos_blitz') {
    fuse *= 0.65;
  }
  const passable = state.fighters
    .filter((f) => f.alive && doesFighterOverlapTile(f, gx, gy))
    .map((f) => f.slotIndex);

  const bomb: Bomb = {
    id: state.nextEntityId++,
    ownerId: fighter.slotIndex,
    element: fighter.spec.element,
    gx,
    gy,
    x: gx + 0.5,
    y: gy + 0.5,
    fuse,
    maxFuse: fuse,
    blast: getEffectiveBlast(fighter),
    piercing: fighter.spec.id === 'leaflynx' || fighter.megaTimer > 0,
    isMega: fighter.megaTimer > 0,
    slideVx: 0,
    slideVy: 0,
    kickerId: null,
    kickGraceTimer: 0,
    isThrown: false,
    throwStartX: gx + 0.5,
    throwStartY: gy + 0.5,
    throwTargetX: gx + 0.5,
    throwTargetY: gy + 0.5,
    throwProgress: 0,
    throwDuration: 0.36,
    passableByIds: passable,
  };
  state.bombs.push(bomb);
  fighter.squashX = 1.18;
  fighter.squashY = 0.84;
  if (events && fighter.isPlayer) {
    events.bombPlaced = fighter.spec.element;
  }
  return bomb;
}

function pushBombInDirection(
  state: ArenaState,
  bomb: Bomb,
  pusher: FighterEntity,
  dx: number,
  dy: number
): boolean {
  if (bomb.isThrown || bomb.slideVx !== 0 || bomb.slideVy !== 0) return false;
  if (dx === 0 && dy === 0) return false;
  const bgx = Math.round(bomb.x - 0.5);
  const bgy = Math.round(bomb.y - 0.5);
  const nextGx = bgx + dx;
  const nextGy = bgy + dy;

  if (isTileSolidForWalk(state, nextGx, nextGy)) return false;
  if (findBombAtTile(state, nextGx, nextGy, bomb.id)) return false;

  bomb.x = bgx + 0.5;
  bomb.y = bgy + 0.5;
  bomb.gx = bgx;
  bomb.gy = bgy;
  bomb.slideVx = dx * 9.0;
  bomb.slideVy = dy * 9.0;
  bomb.kickerId = pusher.slotIndex;
  bomb.kickGraceTimer = 0.22;
  bomb.passableByIds = [];
  return true;
}

function startBombKick(
  state: ArenaState,
  bomb: Bomb,
  kicker: FighterEntity,
  dx: number,
  dy: number,
  events?: SimulationEvents
): boolean {
  if (bomb.isThrown || bomb.slideVx !== 0 || bomb.slideVy !== 0) return false;
  if (dx === 0 && dy === 0) return false;
  const bgx = Math.round(bomb.x - 0.5);
  const bgy = Math.round(bomb.y - 0.5);
  const nextGx = bgx + dx;
  const nextGy = bgy + dy;

  if (isTileSolidForWalk(state, nextGx, nextGy)) return false;
  if (findBombAtTile(state, nextGx, nextGy, bomb.id)) return false;
  const occupiedByOtherFighter = state.fighters.some(
    (f) => f.alive && f.slotIndex !== kicker.slotIndex && doesFighterOverlapTile(f, nextGx, nextGy)
  );
  if (occupiedByOtherFighter) return false;

  bomb.x = bgx + 0.5;
  bomb.y = bgy + 0.5;
  bomb.gx = bgx;
  bomb.gy = bgy;
  bomb.slideVx = dx * 8.8;
  bomb.slideVy = dy * 8.8;
  bomb.kickerId = kicker.slotIndex;
  bomb.kickGraceTimer = 0.22;
  bomb.passableByIds = [];
  kicker.squashX = 1.14;
  kicker.squashY = 0.88;
  if (events) events.kick = true;
  return true;
}

export function tryThrowOrKickBomb(
  state: ArenaState,
  fighter: FighterEntity,
  events?: SimulationEvents
): boolean {
  if (!fighter.alive || fighter.stunTimer > 0) return false;
  const gx = Math.floor(fighter.x);
  const gy = Math.floor(fighter.y);
  const { dx, dy } = dirToVec(fighter.facing);

  const targetBomb =
    findBombAtTile(state, gx, gy) ||
    findBombAtTile(state, gx + dx, gy + dy) ||
    state.bombs.find(
      (b) =>
        !b.isThrown &&
        doesFighterOverlapTile(fighter, Math.round(b.x - 0.5), Math.round(b.y - 0.5))
    );
  if (!targetBomb) return false;

  if (fighter.hasThrow) {
    let landX = gx + dx * 3;
    let landY = gy + dy * 3;
    landX = Math.max(1, Math.min(state.cols - 2, landX));
    landY = Math.max(1, Math.min(state.rows - 2, landY));
    while (
      (isTileSolidForWalk(state, landX, landY) || findBombAtTile(state, landX, landY, targetBomb.id)) &&
      (landX !== gx || landY !== gy)
    ) {
      landX -= dx;
      landY -= dy;
      if (dx === 0 && dy === 0) break;
    }
    const validThrowLanding =
      (landX !== gx || landY !== gy) &&
      !isTileSolidForWalk(state, landX, landY) &&
      !findBombAtTile(state, landX, landY, targetBomb.id);
    if (validThrowLanding) {
      targetBomb.isThrown = true;
      targetBomb.slideVx = 0;
      targetBomb.slideVy = 0;
      targetBomb.kickerId = null;
      targetBomb.kickGraceTimer = 0;
      targetBomb.throwStartX = targetBomb.x;
      targetBomb.throwStartY = targetBomb.y;
      targetBomb.throwTargetX = landX + 0.5;
      targetBomb.throwTargetY = landY + 0.5;
      targetBomb.throwProgress = 0;
      targetBomb.passableByIds = [];
      fighter.squashX = 0.85;
      fighter.squashY = 1.18;
      if (events) events.kick = true;
      return true;
    }
  }

  if (fighter.hasKick) {
    return startBombKick(state, targetBomb, fighter, dx, dy, events);
  }

  return false;
}

export function triggerSignatureSkill(
  state: ArenaState,
  fighter: FighterEntity,
  events?: SimulationEvents
): boolean {
  if (!fighter.alive || fighter.stunTimer > 0 || fighter.skillCooldown > 0) return false;
  let cd = fighter.spec.skillCooldown;
  if (state.mode === 'chaos_blitz') cd *= 0.5;
  if (fighter.megaTimer > 0) cd *= 0.5;
  fighter.skillCooldown = cd;
  const { dx, dy } = dirToVec(fighter.facing);

  if (events) {
    events.skill = fighter.spec.element;
    events.particleBursts.push({
      x: fighter.x,
      y: fighter.y,
      color: fighter.spec.accentColor,
      count: 14,
      speed: 3.4,
    });
  }

  if (fighter.spec.id === 'pyrofox') {
    fighter.invulnTimer = Math.max(fighter.invulnTimer, 0.35);
    const dashDist = fighter.megaTimer > 0 ? 4 : 3;
    let curX = fighter.x;
    let curY = fighter.y;
    for (let i = 1; i <= dashDist; i++) {
      const nx = Math.floor(curX + dx);
      const ny = Math.floor(curY + dy);
      if (isTileSolidForWalk(state, nx, ny)) break;
      if (
        state.boss &&
        state.boss.alive &&
        Math.abs(nx + 0.5 - state.boss.x) < 1.15 &&
        Math.abs(ny + 0.5 - state.boss.y) < 1.15
      ) {
        break;
      }
      curX += dx;
      curY += dy;
      if (state.mode === 'reversi') {
        state.turf[ny][nx] = fighter.slotIndex;
      }
      state.hazards.push({
        gx: nx,
        gy: ny,
        element: 'fire',
        ownerId: fighter.slotIndex,
        timer: 0.75,
        safeOwner: true,
      });
      const b = findBombAtTile(state, nx, ny);
      if (b) b.fuse = Math.min(b.fuse, 0.2);
    }
    fighter.x = Math.floor(curX) + 0.5;
    fighter.y = Math.floor(curY) + 0.5;
    const landedBomb = findBombAtTile(state, Math.floor(fighter.x), Math.floor(fighter.y));
    if (landedBomb && !landedBomb.passableByIds.includes(fighter.slotIndex)) {
      landedBomb.passableByIds.push(fighter.slotIndex);
    }
    fighter.squashX = 1.25;
    fighter.squashY = 0.78;
    addFloatingText(state, fighter.x, fighter.y - 0.5, 'Flame Charge!', fighter.spec.accentColor);
    return true;
  }

  if (fighter.spec.id === 'voltchu') {
    fighter.curse = null;
    fighter.curseTimer = 0;
    const gx = Math.floor(fighter.x);
    const gy = Math.floor(fighter.y);
    const shockRange = fighter.megaTimer > 0 ? 2.8 : 2.1;
    for (const other of state.fighters) {
      if (other.slotIndex === fighter.slotIndex || !other.alive) continue;
      if (state.mode === 'boss_raid' && other.isAlly && fighter.isAlly) continue;
      const dist = Math.hypot(other.x - fighter.x, other.y - fighter.y);
      if (dist <= shockRange) {
        other.stunTimer = Math.max(other.stunTimer, 1.35);
        other.hitFlashTimer = 0.14;
        addFloatingText(state, other.x, other.y - 0.5, 'Paralyzed!', '#FACC15');
      }
    }
    for (const enemy of state.wildEnemies) {
      if (!enemy.alive) continue;
      if (Math.hypot(enemy.x - fighter.x, enemy.y - fighter.y) <= shockRange) {
        damageWildEnemy(state, enemy, fighter.slotIndex, 1, events);
      }
    }
    if (
      state.boss &&
      state.boss.alive &&
      Math.hypot(state.boss.x - fighter.x, state.boss.y - fighter.y) <= shockRange + 0.65
    ) {
      damageBoss(state, fighter.slotIndex, 'electric', events);
    }
    for (const b of state.bombs) {
      if (b.isThrown) continue;
      const bdx = Math.round(b.x - 0.5) - gx;
      const bdy = Math.round(b.y - 0.5) - gy;
      if (Math.abs(bdx) + Math.abs(bdy) === 1) {
        pushBombInDirection(state, b, fighter, bdx, bdy);
      }
    }
    addFloatingText(state, fighter.x, fighter.y - 0.5, 'Volt Shock!', '#FDE047');
    return true;
  }

  if (fighter.spec.id === 'aquafin') {
    const dur = fighter.megaTimer > 0 ? 3.5 : 2.6;
    fighter.shieldTimer = Math.max(fighter.shieldTimer, dur);
    fighter.skillActiveTimer = dur;
    fighter.curse = null;
    fighter.curseTimer = 0;
    const gx = Math.floor(fighter.x);
    const gy = Math.floor(fighter.y);
    state.hazards = state.hazards.filter(
      (h) => Math.abs(h.gx - gx) + Math.abs(h.gy - gy) > 2
    );
    addFloatingText(state, fighter.x, fighter.y - 0.5, 'Aqua Veil!', '#38BDF8');
    return true;
  }

  // Leaflynx: Vine Snare
  const gx = Math.floor(fighter.x);
  const gy = Math.floor(fighter.y);
  let endGx = gx;
  let endGy = gy;
  const maxRange = fighter.megaTimer > 0 ? 5 : 4;
  for (let step = 1; step <= maxRange; step++) {
    const nx = gx + dx * step;
    const ny = gy + dy * step;
    if (isTileSolidForWalk(state, nx, ny)) break;
    endGx = nx;
    endGy = ny;
    if (state.mode === 'reversi') {
      state.turf[ny][nx] = fighter.slotIndex;
    }
    const hitFoe = state.fighters.find(
      (f) =>
        f.slotIndex !== fighter.slotIndex &&
        f.alive &&
        !(state.mode === 'boss_raid' && f.isAlly && fighter.isAlly) &&
        Math.floor(f.x) === nx &&
        Math.floor(f.y) === ny
    );
    if (hitFoe) {
      hitFoe.stunTimer = Math.max(hitFoe.stunTimer, 1.3);
      hitFoe.hitFlashTimer = 0.14;
      addFloatingText(state, hitFoe.x, hitFoe.y - 0.5, 'Snared!', '#4ADE80');
      break;
    }
    const hitWild = state.wildEnemies.find(
      (w) => w.alive && Math.floor(w.x) === nx && Math.floor(w.y) === ny
    );
    if (hitWild) {
      damageWildEnemy(state, hitWild, fighter.slotIndex, 1, events);
      break;
    }
    if (
      state.boss &&
      state.boss.alive &&
      Math.abs(nx + 0.5 - state.boss.x) < 1.15 &&
      Math.abs(ny + 0.5 - state.boss.y) < 1.15
    ) {
      damageBoss(state, fighter.slotIndex, 'grass', events);
      break;
    }
    const b = findBombAtTile(state, nx, ny);
    if (b && !b.isThrown) {
      pushBombInDirection(state, b, fighter, dx, dy);
      break;
    }
  }
  state.vines.push({
    ownerId: fighter.slotIndex,
    x1: fighter.x,
    y1: fighter.y,
    x2: endGx + 0.5,
    y2: endGy + 0.5,
    timer: 0.28,
    maxTimer: 0.28,
  });
  addFloatingText(state, fighter.x, fighter.y - 0.5, 'Vine Snare!', '#4ADE80');
  return true;
}

function addFloatingText(state: ArenaState, x: number, y: number, text: string, color: string) {
  state.floatingTexts.push({ x, y, text, color, timer: 0.9, maxTimer: 0.9 });
}

export function moveFighterOnGrid(
  state: ArenaState,
  fighter: FighterEntity,
  moveX: number,
  moveY: number,
  dt: number,
  events?: SimulationEvents
) {
  if (!fighter.alive || fighter.stunTimer > 0) {
    fighter.walkPhase = 0;
    return;
  }

  let dx = moveX;
  let dy = moveY;
  if (fighter.curse === 'confuse') {
    dx = -dx;
    dy = -dy;
  }
  if (dx === 0 && dy === 0) {
    fighter.walkPhase = 0;
    return;
  }
  const prevX = fighter.x;
  const prevY = fighter.y;

  if (Math.abs(dx) >= Math.abs(dy)) {
    fighter.facing = dx > 0 ? 'right' : 'left';
  } else {
    fighter.facing = dy > 0 ? 'down' : 'up';
  }

  const speed = getFighterSpeed(fighter);
  const mag = Math.hypot(dx, dy) || 1;
  const vx = (dx / mag) * speed;
  const vy = (dy / mag) * speed;

  const radius = FIGHTER_RADIUS;

  const isBombPassableAt = (bomb: Bomb, cx: number, cy: number): boolean => {
    if (bomb.passableByIds.includes(fighter.slotIndex)) return true;
    const bgx = Math.round(bomb.x - 0.5);
    const bgy = Math.round(bomb.y - 0.5);
    if (doesFighterOverlapTile(fighter, bgx, bgy, radius)) {
      const curDist = Math.hypot(fighter.x - (bgx + 0.5), fighter.y - (bgy + 0.5));
      const nextDist = Math.hypot(cx - (bgx + 0.5), cy - (bgy + 0.5));
      if (nextDist >= curDist - 0.001) return true;
    }
    return false;
  };

  const canOccupy = (cx: number, cy: number): boolean => {
    const corners = [
      [cx - radius, cy - radius],
      [cx + radius, cy - radius],
      [cx - radius, cy + radius],
      [cx + radius, cy + radius],
    ];
    for (const [px, py] of corners) {
      const gx = Math.floor(px);
      const gy = Math.floor(py);
      if (isTileSolidForWalk(state, gx, gy)) return false;
      const bomb = findBombAtTile(state, gx, gy);
      if (bomb && !isBombPassableAt(bomb, cx, cy)) {
        return false;
      }
    }
    return true;
  };

  const findBlockingBombAhead = (nextX: number, nextY: number): Bomb | undefined => {
    const corners = [
      [nextX - radius, nextY - radius],
      [nextX + radius, nextY - radius],
      [nextX - radius, nextY + radius],
      [nextX + radius, nextY + radius],
    ];
    for (const [px, py] of corners) {
      const gx = Math.floor(px);
      const gy = Math.floor(py);
      const bomb = findBombAtTile(state, gx, gy);
      if (bomb && !bomb.passableByIds.includes(fighter.slotIndex)) {
        return bomb;
      }
    }
    return undefined;
  };

  if (vx !== 0) {
    const nextX = fighter.x + vx * dt;
    if (canOccupy(nextX, fighter.y)) {
      fighter.x = nextX;
    } else {
      const aheadBomb = findBlockingBombAhead(nextX, fighter.y);
      if (aheadBomb && fighter.hasKick && startBombKick(state, aheadBomb, fighter, Math.sign(vx), 0, events)) {
        if (canOccupy(nextX, fighter.y)) {
          fighter.x = nextX;
        }
      } else {
        const tileCenterY = Math.floor(fighter.y) + 0.5;
        const offset = tileCenterY - fighter.y;
        if (Math.abs(offset) > 0.03 && Math.abs(offset) <= 0.44) {
          const slideY = fighter.y + Math.sign(offset) * Math.min(Math.abs(offset), speed * dt * 0.95);
          if (canOccupy(fighter.x, slideY)) {
            fighter.y = slideY;
          }
        }
      }
    }
  }

  if (vy !== 0) {
    const nextY = fighter.y + vy * dt;
    if (canOccupy(fighter.x, nextY)) {
      fighter.y = nextY;
    } else {
      const aheadBomb = findBlockingBombAhead(fighter.x, nextY);
      if (aheadBomb && fighter.hasKick && startBombKick(state, aheadBomb, fighter, 0, Math.sign(vy), events)) {
        if (canOccupy(fighter.x, nextY)) {
          fighter.y = nextY;
        }
      } else {
        const tileCenterX = Math.floor(fighter.x) + 0.5;
        const offset = tileCenterX - fighter.x;
        if (Math.abs(offset) > 0.03 && Math.abs(offset) <= 0.44) {
          const slideX = fighter.x + Math.sign(offset) * Math.min(Math.abs(offset), speed * dt * 0.95);
          if (canOccupy(slideX, fighter.y)) {
            fighter.x = slideX;
          }
        }
      }
    }
  }

  if (fighter.x === prevX && fighter.y === prevY) {
    fighter.walkPhase = 0;
  } else {
    fighter.walkPhase += speed * dt * 2.2;
  }

  for (const bomb of state.bombs) {
    if (bomb.passableByIds.includes(fighter.slotIndex)) {
      const bgx = Math.round(bomb.x - 0.5);
      const bgy = Math.round(bomb.y - 0.5);
      if (!doesFighterOverlapTile(fighter, bgx, bgy, radius)) {
        bomb.passableByIds = bomb.passableByIds.filter((id) => id !== fighter.slotIndex);
      }
    }
  }
}

export function detonateBomb(state: ArenaState, bomb: Bomb, events?: SimulationEvents) {
  const gx = Math.round(bomb.x - 0.5);
  const gy = Math.round(bomb.y - 0.5);
  const { cells, cratesBroken } = computeExplosionCells(
    state.grid,
    gx,
    gy,
    bomb.blast,
    bomb.piercing
  );

  const owner = bomb.ownerId >= 0 ? state.fighters[bomb.ownerId] : undefined;
  const rng = Math.random;

  for (const c of cratesBroken) {
    state.grid[c.gy][c.gx] = 'empty';
    if (owner) {
      owner.cratesBroken += 1;
      owner.score += 15;
      grantMegaEnergy(state, owner, 8);
    }
    const drop = rollPowerupDrop(rng, state.mode);
    if (drop) {
      state.powerups.push({
        id: state.nextEntityId++,
        gx: c.gx,
        gy: c.gy,
        type: drop,
        spawnAge: 0,
      });
    }
    if (events) {
      events.particleBursts.push({
        x: c.gx + 0.5,
        y: c.gy + 0.5,
        color: '#D97706',
        count: 8,
        speed: 3.0,
      });
    }
  }

  const brokenSet = new Set(cratesBroken.map((c) => `${c.gx},${c.gy}`));
  const cellSet = new Set(cells.map((c) => `${c.gx},${c.gy}`));
  state.powerups = state.powerups.filter((p) => {
    const key = `${p.gx},${p.gy}`;
    if (brokenSet.has(key)) return true;
    return !cellSet.has(key);
  });

  for (const cell of cells) {
    if (state.mode === 'reversi' && owner) {
      state.turf[cell.gy][cell.gx] = bomb.ownerId;
    }
    if (bomb.element === 'fire' && Math.random() < 0.35) {
      state.hazards.push({
        gx: cell.gx,
        gy: cell.gy,
        element: 'fire',
        ownerId: bomb.ownerId,
        timer: 0.65,
      });
    }
    const exp: ExplosionCell = {
      gx: cell.gx,
      gy: cell.gy,
      element: bomb.element,
      ownerId: bomb.ownerId,
      timer: 0.44,
      maxTimer: 0.44,
      isCenter: cell.isCenter,
      hitProcessed: false,
    };
    state.explosions.push(exp);
  }

  for (const other of state.bombs) {
    if (other.id === bomb.id || other.isThrown) continue;
    const ogx = Math.round(other.x - 0.5);
    const ogy = Math.round(other.y - 0.5);
    if (cellSet.has(`${ogx},${ogy}`)) {
      other.fuse = Math.min(other.fuse, 0.04);
    }
  }

  state.cameraTrauma = Math.min(1, state.cameraTrauma + (bomb.isMega ? 0.38 : 0.28));
  if (events) {
    events.explosion = bomb.element;
    events.particleBursts.push({
      x: gx + 0.5,
      y: gy + 0.5,
      color: owner ? owner.spec.accentColor : '#FBBF24',
      count: bomb.isMega ? 20 : 14,
      speed: 4.4,
    });
  }
}

function applyExplosionDamage(
  state: ArenaState,
  victim: FighterEntity,
  attackerId: number,
  element: ElementType,
  events?: SimulationEvents
) {
  if (!victim.alive || victim.invulnTimer > 0) return;

  // Disable friendly fire in Boss Raid co-op
  if (state.mode === 'boss_raid' && attackerId >= 0) {
    const attacker = state.fighters[attackerId];
    if (attacker && attacker.isAlly && victim.isAlly) return;
  }

  if (victim.shieldTimer > 0) {
    victim.shieldTimer = 0;
    victim.invulnTimer = 0.85;
    victim.hitFlashTimer = 0.1;
    addFloatingText(state, victim.x, victim.y - 0.5, 'Shield Blocked!', '#67E8F9');
    return;
  }

  const eff = getTypeEffectiveness(element, victim.spec.element);
  victim.hp = Math.max(0, victim.hp - 1);
  victim.invulnTimer = 1.15;
  victim.hitFlashTimer = 0.16;
  victim.squashX = 1.25;
  victim.squashY = 0.72;
  state.hitstopTimer = 0.045;
  state.cameraTrauma = Math.min(1, state.cameraTrauma + 0.36);

  // Knockback in King of the Hill away from center or attacker (never onto wall, bomb, or explosion)
  if (state.mode === 'king_of_hill' && attackerId >= 0 && attackerId !== victim.slotIndex) {
    const attacker = state.fighters[attackerId];
    if (attacker) {
      const dx = Math.sign(victim.x - attacker.x);
      const dy = Math.sign(victim.y - attacker.y);
      const curGx = Math.floor(victim.x);
      const curGy = Math.floor(victim.y);
      const canPushTo = (tx: number, ty: number) =>
        !isTileSolidForWalk(state, tx, ty) &&
        !findBombAtTile(state, tx, ty) &&
        !state.explosions.some((ex) => ex.gx === tx && ex.gy === ty);
      if (dx !== 0 && canPushTo(curGx + dx, curGy)) {
        victim.x = curGx + dx + 0.5;
      } else if (dy !== 0 && canPushTo(curGx, curGy + dy)) {
        victim.y = curGy + dy + 0.5;
      }
    }
  }

  if (eff === 'super') {
    victim.stunTimer = Math.max(victim.stunTimer, 0.65);
    addFloatingText(state, victim.x, victim.y - 0.6, 'Super Effective!', '#FACC15');
  } else if (eff === 'resist') {
    addFloatingText(state, victim.x, victim.y - 0.6, 'Resisted', '#94A3B8');
  } else {
    addFloatingText(state, victim.x, victim.y - 0.6, '-1 HP', '#F87171');
  }

  const attacker = attackerId >= 0 ? state.fighters[attackerId] : undefined;
  if (attacker && attacker.slotIndex !== victim.slotIndex) {
    attacker.damageDealt += 1;
    attacker.score += 50;
    grantMegaEnergy(state, attacker, 18);
  }

  if (victim.hp <= 0) {
    victim.alive = false;
    victim.koTimer = 0.45;
    if (attacker && attacker.slotIndex !== victim.slotIndex) {
      attacker.kills += 1;
      attacker.score += 150;
      grantMegaEnergy(state, attacker, 28);
    }
    if (!victim.isPlayer && state.mode !== 'boss_raid') {
      victim.isGhost = true;
    }
    if (events) {
      events.ko = true;
      events.particleBursts.push({
        x: victim.x,
        y: victim.y,
        color: victim.spec.primaryColor,
        count: 22,
        speed: 4.8,
      });
    }
  } else if (events) {
    events.hit = true;
  }
}

function damageBoss(
  state: ArenaState,
  attackerId: number,
  element: ElementType,
  events?: SimulationEvents
) {
  const boss = state.boss;
  if (!boss || !boss.alive || boss.invulnTimer > 0) return;
  const attacker = attackerId >= 0 ? state.fighters[attackerId] : undefined;
  const isSuper = element === 'water'; // Water is super-effective vs Magma Titan
  const dmg = isSuper ? 2 : 1;

  boss.hp = Math.max(0, boss.hp - dmg);
  boss.invulnTimer = 0.45;
  boss.hitFlashTimer = 0.16;
  state.hitstopTimer = Math.max(state.hitstopTimer, 0.04);
  state.cameraTrauma = Math.min(1, state.cameraTrauma + 0.3);

  if (attacker) {
    attacker.damageDealt += dmg;
    attacker.score += dmg * 80;
    grantMegaEnergy(state, attacker, 18);
  }

  addFloatingText(
    state,
    boss.x,
    boss.y - 1.1,
    isSuper ? `-${dmg} SUPER!` : `-${dmg} HP`,
    isSuper ? '#38BDF8' : '#FACC15'
  );

  if (boss.hp <= boss.maxHp * 0.5 && boss.phase === 1) {
    boss.phase = 2;
    addFloatingText(state, boss.x, boss.y - 1.4, 'PHASE 2 ENRAGED!', '#EF4444');
  }

  if (boss.hp <= 0) {
    boss.alive = false;
    boss.koTimer = 0.7;
    if (attacker) attacker.kills += 1;
    if (events) {
      events.ko = true;
      events.particleBursts.push({
        x: boss.x,
        y: boss.y,
        color: '#F97316',
        count: 34,
        speed: 6.0,
      });
    }
  } else if (events) {
    events.hit = true;
  }
}

function damageWildEnemy(
  state: ArenaState,
  enemy: WildEnemy,
  attackerId: number,
  dmg: number,
  events?: SimulationEvents
) {
  if (!enemy.alive || enemy.invulnTimer > 0) return;
  enemy.hp = Math.max(0, enemy.hp - dmg);
  enemy.invulnTimer = 0.45;
  enemy.hitFlashTimer = 0.14;
  const attacker = attackerId >= 0 ? state.fighters[attackerId] : undefined;
  if (attacker) {
    attacker.damageDealt += dmg;
    attacker.score += 40;
    grantMegaEnergy(state, attacker, 15);
  }
  if (enemy.hp <= 0) {
    enemy.alive = false;
    enemy.koTimer = 0.38;
    if (attacker) {
      attacker.kills += 1;
      attacker.score += 100;
      grantMegaEnergy(state, attacker, 24);
    }
    // Chance to drop Mega Shard, Heal Berry, or Speed Up
    if (Math.random() < 0.44) {
      const r = Math.random();
      const dropType: PowerupType =
        r < 0.45 ? 'mega_shard' : r < 0.72 ? 'heal_berry' : 'speed_up';
      state.powerups.push({
        id: state.nextEntityId++,
        gx: Math.floor(enemy.x),
        gy: Math.floor(enemy.y),
        type: dropType,
        spawnAge: 0,
      });
    }
    if (events) {
      events.ko = true;
      events.particleBursts.push({
        x: enemy.x,
        y: enemy.y,
        color: '#A855F7',
        count: 16,
        speed: 4.0,
      });
    }
  } else if (events) {
    events.hit = true;
  }
}

function updateBoss(state: ArenaState, dt: number, events: SimulationEvents) {
  const boss = state.boss;
  if (!boss) return;
  boss.hitFlashTimer = Math.max(0, boss.hitFlashTimer - dt);
  boss.invulnTimer = Math.max(0, boss.invulnTimer - dt);
  if (!boss.alive) {
    boss.koTimer = Math.max(0, boss.koTimer - dt);
    return;
  }

  // Contact damage stays active even during attack windups
  for (const f of state.fighters) {
    if (!f.alive || f.invulnTimer > 0) continue;
    if (Math.abs(f.x - boss.x) < 1.05 && Math.abs(f.y - boss.y) < 1.05) {
      applyExplosionDamage(state, f, -1, 'fire', events);
    }
  }

  // Windup & Execute Telegraphed Boss Attacks
  if (boss.activeAttack) {
    boss.windupTimer -= dt;
    if (boss.windupTimer <= 0) {
      const bGx = Math.floor(boss.x);
      const bGy = Math.floor(boss.y);
      if (boss.activeAttack === 'meteors') {
        const targets = state.fighters.filter((f) => f.alive);
        const meteorCount = boss.phase === 2 ? 6 : 4;
        for (let i = 0; i < meteorCount; i++) {
          const tgt = targets[i % Math.max(1, targets.length)];
          const gx = tgt
            ? Math.max(
                1,
                Math.min(
                  state.cols - 2,
                  Math.floor(tgt.x) + (i > 0 ? Math.floor(Math.random() * 3) - 1 : 0)
                )
              )
            : 7;
          const gy = tgt
            ? Math.max(
                1,
                Math.min(
                  state.rows - 2,
                  Math.floor(tgt.y) + (i > 0 ? Math.floor(Math.random() * 3) - 1 : 0)
                )
              )
            : 6;
          if (state.grid[gy][gx] !== 'wall') {
            state.bossSigils.push({
              id: state.nextEntityId++,
              gx,
              gy,
              windup: 1.15,
              maxWindup: 1.15,
              element: 'fire',
              sigilType: 'meteor',
            });
          }
        }
      } else if (boss.activeAttack === 'summon') {
        const livingWild = state.wildEnemies.filter((w) => w.alive).length;
        if (livingWild < 4) {
          for (let i = 0; i < 2; i++) {
            state.wildEnemies.push({
              id: state.nextEntityId++,
              archetype: i === 0 ? 'chaser' : 'dasher',
              x: Math.max(2, Math.min(state.cols - 3, bGx + (i === 0 ? -1 : 1))) + 0.5,
              y: bGy + 0.5,
              facing: 'down',
              hp: 1,
              maxHp: 1,
              speed: 2.5,
              stateTimer: 0.3,
              bombTimer: 4,
              telegraphTimer: 0,
              dashTimer: 0,
              dashDir: null,
              hitFlashTimer: 0,
              invulnTimer: 0.3,
              alive: true,
              koTimer: 0,
              walkPhase: 0,
            });
          }
        }
      }
      // Note: 'shockwave' spawns telegraphed 'cross' bossSigils on attack start that detonate simultaneously at windupTimer === 0
      boss.activeAttack = null;
      boss.attackCooldown = boss.phase === 2 ? 3.2 : 4.4;
      state.cameraTrauma = Math.min(1, state.cameraTrauma + 0.32);
      events.bossAttack = true;
    }
    return;
  }

  // Roaming inside central arena (keep within x: 5.0..10.0, y: 4.0..9.0)
  boss.moveTimer -= dt;
  const spd = boss.phase === 2 ? 2.15 : 1.55;
  if (boss.moveTimer <= 0) {
    boss.moveTimer = 0.8 + Math.random() * 0.7;
    const dirs: Direction[] = ['up', 'down', 'left', 'right'];
    boss.moveDir = dirs[Math.floor(Math.random() * dirs.length)];
  }
  const { dx, dy } = dirToVec(boss.moveDir);
  const nx = boss.x + dx * spd * dt;
  const ny = boss.y + dy * spd * dt;
  const radius = 0.82;
  const canMove = (cx: number, cy: number): boolean => {
    const pts = [
      [cx - radius, cy - radius],
      [cx + radius, cy - radius],
      [cx - radius, cy + radius],
      [cx + radius, cy + radius],
    ];
    return pts.every(([px, py]) => !isTileSolidForWalk(state, Math.floor(px), Math.floor(py)));
  };
  if (canMove(nx, ny) && nx >= 5.0 && nx <= 10.0 && ny >= 4.0 && ny <= 9.0) {
    boss.x = nx;
    boss.y = ny;
  } else {
    boss.moveTimer = 0;
  }

  // Trigger next telegraphed attack
  boss.attackCooldown -= dt;
  if (boss.attackCooldown <= 0) {
    const roll = Math.random();
    if (boss.phase === 2 && roll < 0.25) {
      boss.activeAttack = 'summon';
      boss.maxWindup = 0.85;
      boss.windupTimer = 0.85;
      addFloatingText(state, boss.x, boss.y - 1.2, 'Summoning Minions!', '#F97316');
    } else if (roll < 0.62) {
      boss.activeAttack = 'meteors';
      boss.maxWindup = 0.55;
      boss.windupTimer = 0.55;
      addFloatingText(state, boss.x, boss.y - 1.2, 'Magma Meteors!', '#FB923C');
    } else {
      boss.activeAttack = 'shockwave';
      boss.maxWindup = 1.05;
      boss.windupTimer = 1.05;
      const bGx = Math.floor(boss.x);
      const bGy = Math.floor(boss.y);
      const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ];
      for (const [sdx, sdy] of dirs) {
        for (let step = 1; step <= 4; step++) {
          const sx = bGx + sdx * step;
          const sy = bGy + sdy * step;
          if (isTileSolidForWalk(state, sx, sy)) break;
          state.bossSigils.push({
            id: state.nextEntityId++,
            gx: sx,
            gy: sy,
            windup: 1.05,
            maxWindup: 1.05,
            element: 'fire',
            sigilType: 'cross',
          });
        }
      }
      addFloatingText(state, boss.x, boss.y - 1.2, 'Inferno Cross!', '#EF4444');
    }
  }
}

function updateWildEnemies(state: ArenaState, dt: number, events: SimulationEvents) {
  const player = state.fighters[0];
  const dirs: Direction[] = ['up', 'down', 'left', 'right'];

  for (let i = state.wildEnemies.length - 1; i >= 0; i--) {
    const e = state.wildEnemies[i];
    e.hitFlashTimer = Math.max(0, e.hitFlashTimer - dt);
    e.invulnTimer = Math.max(0, e.invulnTimer - dt);
    if (!e.alive) {
      e.koTimer -= dt;
      if (e.koTimer <= 0) state.wildEnemies.splice(i, 1);
      continue;
    }

    const prevX = e.x;
    const prevY = e.y;
    const egx = Math.floor(e.x);
    const egy = Math.floor(e.y);
    const radius = 0.3;

    const isWildBombPassableAt = (bomb: Bomb, cx: number, cy: number): boolean => {
      if (bomb.passableByWildIds?.includes(e.id)) return true;
      const bgx = Math.round(bomb.x - 0.5);
      const bgy = Math.round(bomb.y - 0.5);
      if (doesFighterOverlapTile({ x: e.x, y: e.y }, bgx, bgy, radius)) {
        const curDist = Math.hypot(e.x - (bgx + 0.5), e.y - (bgy + 0.5));
        const nextDist = Math.hypot(cx - (bgx + 0.5), cy - (bgy + 0.5));
        if (nextDist >= curDist - 0.001) return true;
      }
      return false;
    };

    const canWalk = (cx: number, cy: number): boolean => {
      const pts = [
        [cx - radius, cy - radius],
        [cx + radius, cy - radius],
        [cx - radius, cy + radius],
        [cx + radius, cy + radius],
      ];
      return pts.every(([px, py]) => {
        const gx = Math.floor(px);
        const gy = Math.floor(py);
        if (isTileSolidForWalk(state, gx, gy)) return false;
        const bomb = findBombAtTile(state, gx, gy);
        if (bomb && !isWildBombPassableAt(bomb, cx, cy)) return false;
        return true;
      });
    };

    const hasClearLineOfSight = (x1: number, y1: number, x2: number, y2: number): boolean => {
      if (x1 !== x2 && y1 !== y2) return false;
      const stepX = Math.sign(x2 - x1);
      const stepY = Math.sign(y2 - y1);
      let cx = x1 + stepX;
      let cy = y1 + stepY;
      while (cx !== x2 || cy !== y2) {
        if (isTileSolidForWalk(state, cx, cy) || findBombAtTile(state, cx, cy)) {
          return false;
        }
        cx += stepX;
        cy += stepY;
      }
      return true;
    };

    // Archetype 3: Dasher line-of-sight telegraph + charge
    if (e.archetype === 'dasher') {
      if (e.telegraphTimer > 0) {
        e.telegraphTimer -= dt;
        if (e.telegraphTimer <= 0) {
          e.dashTimer = 0.55;
        }
        continue;
      }
      if (e.dashTimer > 0 && e.dashDir) {
        e.dashTimer -= dt;
        const { dx, dy } = dirToVec(e.dashDir);
        const nx = e.x + dx * 6.8 * dt;
        const ny = e.y + dy * 6.8 * dt;
        if (canWalk(nx, ny)) {
          e.x = nx;
          e.y = ny;
          e.walkPhase += 12 * dt;
        } else {
          e.dashTimer = 0;
        }
      } else if (player && player.alive) {
        const pgx = Math.floor(player.x);
        const pgy = Math.floor(player.y);
        if (
          (pgx === egx || pgy === egy) &&
          Math.abs(pgx - egx) + Math.abs(pgy - egy) <= 6 &&
          hasClearLineOfSight(egx, egy, pgx, pgy)
        ) {
          e.dashDir = pgx > egx ? 'right' : pgx < egx ? 'left' : pgy > egy ? 'down' : 'up';
          e.facing = e.dashDir;
          e.telegraphTimer = 0.55;
          continue;
        }
      }
    }

    // Archetype 2: Bomber plants timed bombs with self-passability so it never traps itself
    if (e.archetype === 'bomber') {
      e.bombTimer -= dt;
      if (e.bombTimer <= 0) {
        e.bombTimer = 3.8;
        if (!findBombAtTile(state, egx, egy) && !isTileSolidForWalk(state, egx, egy)) {
          state.bombs.push({
            id: state.nextEntityId++,
            ownerId: -1,
            element: 'grass',
            gx: egx,
            gy: egy,
            x: egx + 0.5,
            y: egy + 0.5,
            fuse: 2.1,
            maxFuse: 2.1,
            blast: 2,
            piercing: false,
            slideVx: 0,
            slideVy: 0,
            kickerId: null,
            kickGraceTimer: 0,
            isThrown: false,
            throwStartX: egx + 0.5,
            throwStartY: egy + 0.5,
            throwTargetX: egx + 0.5,
            throwTargetY: egy + 0.5,
            throwProgress: 0,
            throwDuration: 0.36,
            passableByIds: [],
            passableByWildIds: [e.id],
          });
        }
      }
    }

    // Standard steering with corner-sliding (Chaser tracks player & bashes blocking crates if boxed in)
    if (e.dashTimer <= 0) {
      e.stateTimer -= dt;
      const { dx, dy } = dirToVec(e.facing);
      const nx = e.x + dx * e.speed * dt;
      const ny = e.y + dy * e.speed * dt;
      if (canWalk(nx, ny) && e.stateTimer > 0) {
        e.x = nx;
        e.y = ny;
        e.walkPhase += e.speed * dt * 2.2;
      } else {
        // Gentle corner-slide alignment so wild enemies do not snag on pillar corners
        let cornerSlid = false;
        if (dx !== 0 && !canWalk(nx, e.y)) {
          const tileCenterY = Math.floor(e.y) + 0.5;
          const offY = tileCenterY - e.y;
          if (Math.abs(offY) > 0.03 && Math.abs(offY) <= 0.44) {
            const slideY = e.y + Math.sign(offY) * Math.min(Math.abs(offY), e.speed * dt * 0.95);
            if (canWalk(e.x, slideY)) {
              e.y = slideY;
              e.walkPhase += e.speed * dt * 1.8;
              cornerSlid = true;
            }
          }
        } else if (dy !== 0 && !canWalk(e.x, ny)) {
          const tileCenterX = Math.floor(e.x) + 0.5;
          const offX = tileCenterX - e.x;
          if (Math.abs(offX) > 0.03 && Math.abs(offX) <= 0.44) {
            const slideX = e.x + Math.sign(offX) * Math.min(Math.abs(offX), e.speed * dt * 0.95);
            if (canWalk(slideX, e.y)) {
              e.x = slideX;
              e.walkPhase += e.speed * dt * 1.8;
              cornerSlid = true;
            }
          }
        }

        if (!cornerSlid) {
          e.stateTimer = 0.45 + Math.random() * 0.4;
          const openDirs = dirs.filter((d) => {
            const v = dirToVec(d);
            return (
              !isTileSolidForWalk(state, egx + v.dx, egy + v.dy) &&
              !findBombAtTile(state, egx + v.dx, egy + v.dy)
            );
          });
          if (openDirs.length > 0) {
            if (e.archetype === 'chaser' && player && player.alive && Math.random() < 0.78) {
              openDirs.sort((a, b) => {
                const va = dirToVec(a);
                const vb = dirToVec(b);
                const da = Math.hypot(egx + va.dx + 0.5 - player.x, egy + va.dy + 0.5 - player.y);
                const db = Math.hypot(egx + vb.dx + 0.5 - player.x, egy + vb.dy + 0.5 - player.y);
                return da - db;
              });
              e.facing = openDirs[0];
            } else {
              e.facing = openDirs[Math.floor(Math.random() * openDirs.length)];
            }
          } else if (e.archetype === 'chaser') {
            // Completely boxed in by crates -> break an adjacent crate so waves never soft-lock
            for (const d of dirs) {
              const v = dirToVec(d);
              const tx = egx + v.dx;
              const ty = egy + v.dy;
              if (tx > 0 && ty > 0 && tx < state.cols - 1 && ty < state.rows - 1 && state.grid[ty][tx] === 'crate') {
                state.grid[ty][tx] = 'empty';
                events.particleBursts.push({
                  x: tx + 0.5,
                  y: ty + 0.5,
                  color: '#D97706',
                  count: 6,
                  speed: 2.5,
                });
                break;
              }
            }
          }
        }
      }
    }

    if (e.x === prevX && e.y === prevY) {
      e.walkPhase = 0;
    }

    // Revoke wild bomb passability once enemy leaves its bomb tile
    for (const bomb of state.bombs) {
      if (bomb.passableByWildIds?.includes(e.id)) {
        const bgx = Math.round(bomb.x - 0.5);
        const bgy = Math.round(bomb.y - 0.5);
        if (!doesFighterOverlapTile({ x: e.x, y: e.y }, bgx, bgy, radius)) {
          bomb.passableByWildIds = bomb.passableByWildIds.filter((id) => id !== e.id);
        }
      }
    }

    // Contact damage with living fighters
    for (const f of state.fighters) {
      if (!f.alive || f.invulnTimer > 0) continue;
      if (Math.hypot(f.x - e.x, f.y - e.y) < 0.58) {
        applyExplosionDamage(state, f, -1, 'grass', events);
      }
    }
  }
}

function buildDangerMap(state: ArenaState): number[][] {
  const danger: number[][] = Array.from({ length: state.rows }, () =>
    Array.from({ length: state.cols }, () => 0)
  );
  for (const exp of state.explosions) {
    danger[exp.gy][exp.gx] = 2;
  }
  for (const h of state.hazards) {
    danger[h.gy][h.gx] = Math.max(danger[h.gy][h.gx], 1.6);
  }
  for (const sig of state.ghostSigils) {
    danger[sig.gy][sig.gx] = Math.max(danger[sig.gy][sig.gx], 1.5);
  }
  for (const sig of state.bossSigils) {
    danger[sig.gy][sig.gx] = Math.max(danger[sig.gy][sig.gx], 1.8);
  }
  if (state.boss && state.boss.alive) {
    for (let by = Math.floor(state.boss.y - 1.0); by <= Math.floor(state.boss.y + 1.0); by++) {
      for (let bx = Math.floor(state.boss.x - 1.0); bx <= Math.floor(state.boss.x + 1.0); bx++) {
        if (bx >= 0 && by >= 0 && bx < state.cols && by < state.rows) {
          danger[by][bx] = Math.max(danger[by][bx], 1.7);
        }
      }
    }
  }
  for (const w of state.wildEnemies) {
    if (!w.alive) continue;
    const wx = Math.floor(w.x);
    const wy = Math.floor(w.y);
    if (wx >= 0 && wy >= 0 && wx < state.cols && wy < state.rows) {
      danger[wy][wx] = Math.max(danger[wy][wx], 1.5);
    }
  }
  for (const bomb of state.bombs) {
    if (bomb.isThrown) continue;
    const bx = Math.round(bomb.x - 0.5);
    const by = Math.round(bomb.y - 0.5);
    const { cells } = computeExplosionCells(state.grid, bx, by, bomb.blast, bomb.piercing);
    const urgency = bomb.fuse < 0.8 ? 2 : 1;
    for (const c of cells) {
      danger[c.gy][c.gx] = Math.max(danger[c.gy][c.gx], urgency);
    }
  }
  return danger;
}

function updateBotAI(
  state: ArenaState,
  bot: FighterEntity,
  dt: number,
  danger: number[][],
  events: SimulationEvents
) {
  if (!bot.alive || bot.stunTimer > 0) return;
  const gx = Math.floor(bot.x);
  const gy = Math.floor(bot.y);
  const inDanger = danger[gy][gx] > 0;

  bot.aiDecisionTimer -= dt;

  // AI Mega Evolution when ready in Ace mode or Boss Raid
  if (bot.megaEnergy >= 100 && bot.megaTimer <= 0 && (state.difficulty === 'ace' || state.mode === 'boss_raid')) {
    triggerMegaEvolution(state, bot, events);
  }

  // Signature skill usage
  if (bot.skillCooldown <= 0) {
    const nearestEnemy = state.fighters
      .filter((f) => f.slotIndex !== bot.slotIndex && f.alive && !(state.mode === 'boss_raid' && f.isAlly))
      .sort((a, b) => Math.hypot(a.x - bot.x, a.y - bot.y) - Math.hypot(b.x - bot.x, b.y - bot.y))[0];
    const nearestWild = state.wildEnemies
      .filter((w) => w.alive)
      .sort((a, b) => Math.hypot(a.x - bot.x, a.y - bot.y) - Math.hypot(b.x - bot.x, b.y - bot.y))[0];
    const target = nearestEnemy ?? nearestWild;

    if (bot.spec.id === 'aquafin' && inDanger) {
      triggerSignatureSkill(state, bot, events);
    } else if (bot.spec.id === 'voltchu' && target && Math.hypot(target.x - bot.x, target.y - bot.y) <= 1.9) {
      triggerSignatureSkill(state, bot, events);
    } else if (bot.spec.id === 'pyrofox' && target && Math.hypot(target.x - bot.x, target.y - bot.y) <= 3.5 && !inDanger) {
      triggerSignatureSkill(state, bot, events);
    } else if (bot.spec.id === 'leaflynx' && target) {
      const fgx = Math.floor(target.x);
      const fgy = Math.floor(target.y);
      if ((fgx === gx || fgy === gy) && Math.abs(fgx - gx) + Math.abs(fgy - gy) <= 4) {
        bot.facing = fgx > gx ? 'right' : fgx < gx ? 'left' : fgy > gy ? 'down' : 'up';
        triggerSignatureSkill(state, bot, events);
      }
    }
  }

  const dirs: Array<{ dir: Direction; dx: number; dy: number }> = [
    { dir: 'up', dx: 0, dy: -1 },
    { dir: 'down', dx: 0, dy: 1 },
    { dir: 'left', dx: -1, dy: 0 },
    { dir: 'right', dx: 1, dy: 0 },
  ];

  if (bot.aiDecisionTimer <= 0 || inDanger || !bot.aiMoveDir) {
    bot.aiDecisionTimer = state.difficulty === 'ace' ? 0.16 : 0.25;

    interface Node {
      x: number;
      y: number;
      firstDir: Direction | null;
      dist: number;
    }
    const queue: Node[] = [{ x: gx, y: gy, firstDir: null, dist: 0 }];
    let head = 0;
    const visited = new Set<string>([`${gx},${gy}`]);
    let escapeDir: Direction | null = null;
    let powerupDir: Direction | null = null;
    let targetDir: Direction | null = null;
    let nearTarget = false;

    for (const d of dirs) {
      const nx = gx + d.dx;
      const ny = gy + d.dy;
      if (nx >= 0 && ny >= 0 && nx < state.cols && ny < state.rows) {
        if (state.grid[ny][nx] === 'crate') nearTarget = true;
      }
    }
    if (state.mode === 'boss_raid' && state.boss && state.boss.alive) {
      if (Math.hypot(state.boss.x - bot.x, state.boss.y - bot.y) <= 2.9) nearTarget = true;
      if (state.wildEnemies.some((w) => w.alive && Math.hypot(w.x - bot.x, w.y - bot.y) <= 2.4)) {
        nearTarget = true;
      }
    } else {
      const closeEnemy = state.fighters.some(
        (f) => f.slotIndex !== bot.slotIndex && f.alive && Math.hypot(f.x - bot.x, f.y - bot.y) <= 2.3
      );
      if (closeEnemy) nearTarget = true;
    }

    while (head < queue.length) {
      const cur = queue[head++];
      if (cur.dist > 7) break;

      if (inDanger && danger[cur.y][cur.x] === 0 && cur.firstDir) {
        escapeDir = cur.firstDir;
        break;
      }

      if (!inDanger && cur.firstDir) {
        const hasPowerup = state.powerups.some(
          (p) => p.gx === cur.x && p.gy === cur.y && p.type !== 'curse'
        );
        if (hasPowerup && !powerupDir) {
          powerupDir = cur.firstDir;
        }
        if (!targetDir) {
          if (
            state.mode === 'king_of_hill' &&
            state.hillZone &&
            cur.x >= state.hillZone.minX &&
            cur.x <= state.hillZone.maxX &&
            cur.y >= state.hillZone.minY &&
            cur.y <= state.hillZone.maxY
          ) {
            targetDir = cur.firstDir;
          } else if (state.mode === 'boss_raid' && state.boss && state.boss.alive) {
            if (Math.hypot(cur.x + 0.5 - state.boss.x, cur.y + 0.5 - state.boss.y) < Math.hypot(bot.x - state.boss.x, bot.y - state.boss.y)) {
              targetDir = cur.firstDir;
            }
          } else if (state.mode === 'reversi' && state.turf[cur.y][cur.x] !== bot.slotIndex && cur.dist >= 1) {
            targetDir = cur.firstDir;
          } else if (cur.dist >= 2) {
            targetDir = cur.firstDir;
          }
        }
      }

      const ordered = [...dirs].sort(() => Math.random() - 0.5);
      for (const d of ordered) {
        const nx = cur.x + d.dx;
        const ny = cur.y + d.dy;
        const key = `${nx},${ny}`;
        if (visited.has(key)) continue;
        if (isTileSolidForWalk(state, nx, ny)) continue;
        if (findBombAtTile(state, nx, ny)) continue;
        if (danger[ny][nx] >= 2) continue;
        visited.add(key);
        queue.push({
          x: nx,
          y: ny,
          firstDir: cur.firstDir ?? d.dir,
          dist: cur.dist + 1,
        });
      }
    }

    if (inDanger) {
      bot.aiMoveDir = escapeDir ?? dirs[Math.floor(Math.random() * 4)].dir;
    } else {
      if (nearTarget && canPlaceBomb(state, bot) && Math.random() < (state.difficulty === 'ace' ? 0.72 : 0.45)) {
        const safeExit = dirs.some((d) => {
          const nx = gx + d.dx;
          const ny = gy + d.dy;
          return !isTileSolidForWalk(state, nx, ny) && !findBombAtTile(state, nx, ny) && danger[ny][nx] === 0;
        });
        if (safeExit) {
          placeBombForFighter(state, bot);
        }
      }
      bot.aiMoveDir = powerupDir ?? targetDir ?? bot.aiMoveDir ?? dirs[Math.floor(Math.random() * 4)].dir;
    }
  }

  if (bot.aiMoveDir) {
    const { dx, dy } = dirToVec(bot.aiMoveDir);
    moveFighterOnGrid(state, bot, dx, dy, dt, events);
  }
}

export function stepArena(
  state: ArenaState,
  input: InputState,
  rawDt: number
): SimulationEvents {
  const dt = Math.min(rawDt, 0.05);
  const events: SimulationEvents = { particleBursts: [] };

  state.cameraTrauma = Math.max(0, state.cameraTrauma - dt * 1.9);
  if (state.waveBannerTimer > 0) {
    state.waveBannerTimer = Math.max(0, state.waveBannerTimer - dt);
  }
  for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
    state.floatingTexts[i].timer -= dt;
    state.floatingTexts[i].y -= dt * 0.65;
    if (state.floatingTexts[i].timer <= 0) state.floatingTexts.splice(i, 1);
  }

  if (state.hitstopTimer > 0) {
    state.hitstopTimer = Math.max(0, state.hitstopTimer - dt);
    return events;
  }

  if (state.outcome !== 'none') {
    state.outcomeDelay = Math.max(0, state.outcomeDelay - dt);
    return events;
  }

  state.elapsed += dt;
  state.matchTimer = Math.max(0, state.matchTimer - dt);

  // Sudden Death applies to FFA/Turf/Blitz/Hill modes (not Boss Raid / Survival Wave)
  const supportsSuddenDeath =
    state.mode !== 'boss_raid' && state.mode !== 'survival_wave';
  const suddenThreshold = state.mode === 'chaos_blitz' ? 22 : SUDDEN_DEATH_START;

  if (supportsSuddenDeath && !state.suddenDeathActive && state.matchTimer <= suddenThreshold) {
    state.suddenDeathActive = true;
    state.suddenDeathTimer = 0.6;
    events.suddenDeathStart = true;
    addFloatingText(state, state.cols / 2, 2.2, 'SUDDEN DEATH!', '#EF4444');
  }

  if (state.suddenDeathActive) {
    state.suddenDeathTimer -= dt;
    if (state.suddenDeathTimer <= 0) {
      state.suddenDeathTimer = 0.52;
      const nextTile = getNextSuddenDeathTile(state.suddenDeathIndex++);
      if (nextTile) {
        const { gx, gy } = nextTile;
        state.grid[gy][gx] = 'sudden_wall';
        state.turf[gy][gx] = null;
        state.hazards = state.hazards.filter((h) => !(h.gx === gx && h.gy === gy));
        state.powerups = state.powerups.filter((p) => !(p.gx === gx && p.gy === gy));
        state.bombs = state.bombs.filter((b) => !(Math.round(b.x - 0.5) === gx && Math.round(b.y - 0.5) === gy));
        for (const f of state.fighters) {
          if (f.alive && Math.floor(f.x) === gx && Math.floor(f.y) === gy) {
            f.hp = 0;
            f.shieldTimer = 0;
            f.invulnTimer = 0;
            f.alive = false;
            f.koTimer = 0.45;
            if (!f.isPlayer) f.isGhost = true;
            events.ko = true;
            state.cameraTrauma = Math.min(1, state.cameraTrauma + 0.45);
          }
        }
      }
    }
  }

  // Player actions
  const player = state.fighters[0];
  if (player && player.alive) {
    let mx = 0;
    let my = 0;
    if (input.left) mx -= 1;
    if (input.right) mx += 1;
    if (input.up) my -= 1;
    if (input.down) my += 1;
    const ax = input.moveX ?? 0;
    const ay = input.moveY ?? 0;
    if (ax !== 0 || ay !== 0) {
      mx = ax;
      my = ay;
    }
    moveFighterOnGrid(state, player, mx, my, dt, events);

    if (input.placeBomb) {
      placeBombForFighter(state, player, events);
    }
    if (input.actionThrowKick) {
      tryThrowOrKickBomb(state, player, events);
    }
    if (input.useSkill) {
      triggerSignatureSkill(state, player, events);
    }
    if (input.megaEvolve) {
      triggerMegaEvolution(state, player, events);
    }
  }

  // AI & Fighter Status Updates
  const sharedDanger = state.fighters.some((f) => !f.isPlayer && f.alive)
    ? buildDangerMap(state)
    : null;

  for (const f of state.fighters) {
    f.squashX += (1 - f.squashX) * Math.min(1, dt * 14);
    f.squashY += (1 - f.squashY) * Math.min(1, dt * 14);
    f.hitFlashTimer = Math.max(0, f.hitFlashTimer - dt);
    f.invulnTimer = Math.max(0, f.invulnTimer - dt);
    f.shieldTimer = Math.max(0, f.shieldTimer - dt);
    f.stunTimer = Math.max(0, f.stunTimer - dt);
    if (f.stunTimer > 0) f.walkPhase = 0;
    f.skillCooldown = Math.max(0, f.skillCooldown - dt);
    f.skillActiveTimer = Math.max(0, f.skillActiveTimer - dt);
    if (f.koTimer > 0) f.koTimer = Math.max(0, f.koTimer - dt);

    if (f.megaTimer > 0) {
      f.megaTimer = Math.max(0, f.megaTimer - dt);
    } else if (f.alive) {
      grantMegaEnergy(state, f, dt * 1.6);
    }

    if (f.curse) {
      f.curseTimer -= dt;
      if (f.curse === 'rapid_drop' && f.alive) {
        f.rapidDropCooldown -= dt;
        if (f.rapidDropCooldown <= 0) {
          f.rapidDropCooldown = 0.65;
          placeBombForFighter(state, f);
        }
      }
      if (f.curseTimer <= 0) {
        f.curse = null;
        f.curseTimer = 0;
      }
    }

    if (!f.isPlayer && f.alive && sharedDanger) {
      updateBotAI(state, f, dt, sharedDanger, events);
    }

    if (f.isGhost && !f.alive) {
      f.ghostAngle += dt * 0.85;
      f.ghostCastCooldown -= dt;
      if (f.ghostCastCooldown <= 0) {
        f.ghostCastCooldown = state.difficulty === 'ace' ? 6.5 : 9.0;
        const living = state.fighters.filter((lf) => lf.alive);
        if (living.length > 0) {
          const target = living[Math.floor(Math.random() * living.length)];
          const tgx = Math.floor(target.x);
          const tgy = Math.floor(target.y);
          if (!isTileSolidForWalk(state, tgx, tgy)) {
            state.ghostSigils.push({
              id: state.nextEntityId++,
              casterId: f.slotIndex,
              gx: tgx,
              gy: tgy,
              windup: 1.35,
              maxWindup: 1.35,
              curseType: randomCurse(),
            });
          }
        }
      }
    }
  }

  // Boss & Boss Sigils
  if (state.mode === 'boss_raid') {
    updateBoss(state, dt, events);
  }
  for (let i = state.bossSigils.length - 1; i >= 0; i--) {
    const sig = state.bossSigils[i];
    sig.windup -= dt;
    if (sig.windup <= 0) {
      state.explosions.push({
        gx: sig.gx,
        gy: sig.gy,
        element: sig.element,
        ownerId: -1,
        timer: 0.42,
        maxTimer: 0.42,
        isCenter: true,
        hitProcessed: false,
      });
      state.bossSigils.splice(i, 1);
    }
  }

  // Wild Enemies & Survival Wave progression
  if (state.wildEnemies.length > 0) {
    updateWildEnemies(state, dt, events);
  }
  if (state.mode === 'survival_wave' && state.wildEnemies.length === 0 && state.waveNumber < state.maxWaves) {
    state.waveClearDelay += dt;
    if (state.waveClearDelay >= 1.3) {
      state.waveClearDelay = 0;
      state.waveNumber += 1;
      state.waveBannerTimer = 1.9;
      events.waveCleared = true;
      if (player && player.alive) {
        player.hp = Math.min(player.maxHp, player.hp + 1);
        player.score += 120;
        grantMegaEnergy(state, player, 25);
        addFloatingText(state, player.x, player.y - 0.6, `Wave ${state.waveNumber}!`, '#4ADE80');
      }
      state.wildEnemies = spawnWaveEnemies(state, state.waveNumber);
    }
  }

  // King of the Hill Zone scoring
  if (state.mode === 'king_of_hill' && state.hillZone) {
    const hz = state.hillZone;
    const inside = state.fighters.filter(
      (f) =>
        f.alive &&
        Math.floor(f.x) >= hz.minX &&
        Math.floor(f.x) <= hz.maxX &&
        Math.floor(f.y) >= hz.minY &&
        Math.floor(f.y) <= hz.maxY
    );
    if (inside.length === 1) {
      const holder = inside[0];
      hz.holderSlot = holder.slotIndex;
      hz.contested = false;
      const prevWhole = Math.floor(hz.scores[holder.slotIndex]);
      hz.scores[holder.slotIndex] = Math.min(
        hz.targetScore,
        hz.scores[holder.slotIndex] + dt * 11
      );
      const nextWhole = Math.floor(hz.scores[holder.slotIndex]);
      if (nextWhole > prevWhole) {
        holder.score += (nextWhole - prevWhole) * 10;
      }
    } else if (inside.length > 1) {
      hz.holderSlot = null;
      hz.contested = true;
    } else {
      hz.holderSlot = null;
      hz.contested = false;
    }
  }

  // Ghost Curse Sigils
  for (let i = state.ghostSigils.length - 1; i >= 0; i--) {
    const sig = state.ghostSigils[i];
    sig.windup -= dt;
    if (sig.windup <= 0) {
      for (const f of state.fighters) {
        if (f.alive && Math.floor(f.x) === sig.gx && Math.floor(f.y) === sig.gy) {
          if (f.shieldTimer > 0) {
            addFloatingText(state, f.x, f.y - 0.5, 'Curse Blocked!', '#67E8F9');
          } else {
            f.curse = sig.curseType;
            f.curseTimer = 6.0;
            addFloatingText(state, f.x, f.y - 0.5, `Haunted: ${sig.curseType.replace('_', ' ')}!`, '#C084FC');
          }
        }
      }
      state.ghostSigils.splice(i, 1);
    }
  }

  // Powerups
  for (let i = state.powerups.length - 1; i >= 0; i--) {
    const p = state.powerups[i];
    p.spawnAge += dt;
    const collector = state.fighters.find(
      (f) => f.alive && Math.floor(f.x) === p.gx && Math.floor(f.y) === p.gy
    );
    if (collector) {
      collector.powerupsCollected += 1;
      collector.score += 30;
      if (p.type !== 'curse') grantMegaEnergy(state, collector, 10);

      if (p.type === 'bomb_up') {
        collector.bombCap = Math.min(6, collector.bombCap + 1);
        addFloatingText(state, collector.x, collector.y - 0.5, '+1 Bomb', '#FBBF24');
      } else if (p.type === 'fire_up') {
        collector.blast = Math.min(6, collector.blast + 1);
        addFloatingText(state, collector.x, collector.y - 0.5, '+1 Blast', '#FB923C');
      } else if (p.type === 'speed_up') {
        collector.speedBonus = Math.min(4, collector.speedBonus + 1);
        addFloatingText(state, collector.x, collector.y - 0.5, '+Speed', '#38BDF8');
      } else if (p.type === 'kick') {
        collector.hasKick = true;
        addFloatingText(state, collector.x, collector.y - 0.5, 'Kick Boot!', '#A3E635');
      } else if (p.type === 'throw') {
        collector.hasThrow = true;
        addFloatingText(state, collector.x, collector.y - 0.5, 'Power Glove!', '#F472B6');
      } else if (p.type === 'shield') {
        collector.shieldTimer = 7.0;
        addFloatingText(state, collector.x, collector.y - 0.5, 'Protect Shield!', '#67E8F9');
      } else if (p.type === 'mega_shard') {
        grantMegaEnergy(state, collector, 34);
        addFloatingText(state, collector.x, collector.y - 0.5, '+Mega Energy!', '#FDE047');
      } else if (p.type === 'heal_berry') {
        collector.hp = Math.min(collector.maxHp, collector.hp + 1);
        addFloatingText(state, collector.x, collector.y - 0.5, '+1 HP Berry!', '#4ADE80');
      } else if (p.type === 'curse') {
        if (collector.shieldTimer > 0) {
          addFloatingText(state, collector.x, collector.y - 0.5, 'Curse Blocked!', '#67E8F9');
        } else {
          const curse = randomCurse();
          collector.curse = curse;
          collector.curseTimer = 7.0;
          addFloatingText(state, collector.x, collector.y - 0.5, `Curse: ${curse.replace('_', ' ')}!`, '#EF4444');
        }
      }
      if (collector.isPlayer) {
        events.powerup = p.type === 'curse';
      }
      state.powerups.splice(i, 1);
    }
  }

  // Update Bombs
  for (let i = state.bombs.length - 1; i >= 0; i--) {
    const b = state.bombs[i];
    b.fuse -= dt;
    if (b.kickGraceTimer > 0) {
      b.kickGraceTimer = Math.max(0, b.kickGraceTimer - dt);
      if (b.kickGraceTimer === 0) b.kickerId = null;
    }

    if (b.isThrown) {
      b.throwProgress += dt / b.throwDuration;
      if (b.throwProgress >= 1) {
        b.isThrown = false;
        let destX = Math.round(b.throwTargetX - 0.5);
        let destY = Math.round(b.throwTargetY - 0.5);
        const isBlockedDest = (tx: number, ty: number) =>
          isTileSolidForWalk(state, tx, ty) || Boolean(findBombAtTile(state, tx, ty, b.id));
        if (isBlockedDest(destX, destY)) {
          const ring = [
            [0, -1], [0, 1], [-1, 0], [1, 0],
            [-1, -1], [1, -1], [-1, 1], [1, 1],
          ];
          let foundSpot = false;
          for (const [ox, oy] of ring) {
            const cx = destX + ox;
            const cy = destY + oy;
            if (cx >= 1 && cy >= 1 && cx <= state.cols - 2 && cy <= state.rows - 2 && !isBlockedDest(cx, cy)) {
              destX = cx;
              destY = cy;
              foundSpot = true;
              break;
            }
          }
          if (!foundSpot) {
            b.x = destX + 0.5;
            b.y = destY + 0.5;
            b.gx = destX;
            b.gy = destY;
            state.bombs.splice(i, 1);
            detonateBomb(state, b, events);
            continue;
          }
        }
        b.x = destX + 0.5;
        b.y = destY + 0.5;
        b.gx = destX;
        b.gy = destY;
      } else {
        b.x = b.throwStartX + (b.throwTargetX - b.throwStartX) * b.throwProgress;
        b.y = b.throwStartY + (b.throwTargetY - b.throwStartY) * b.throwProgress;
      }
    } else if (b.slideVx !== 0 || b.slideVy !== 0) {
      const curGx = Math.round(b.x - 0.5);
      const curGy = Math.round(b.y - 0.5);
      const nextX = b.x + b.slideVx * dt;
      const nextY = b.y + b.slideVy * dt;
      const dirX = Math.sign(b.slideVx);
      const dirY = Math.sign(b.slideVy);
      const leadX = Math.floor(nextX + dirX * 0.45);
      const leadY = Math.floor(nextY + dirY * 0.45);

      const enteringNextTile = leadX !== curGx || leadY !== curGy;
      const blockedByWall = enteringNextTile && isTileSolidForWalk(state, leadX, leadY);
      const blockedByBomb = enteringNextTile && Boolean(findBombAtTile(state, leadX, leadY, b.id));
      const blockedByFighter =
        enteringNextTile &&
        state.fighters.some(
          (f) =>
            f.alive &&
            !(b.kickGraceTimer > 0 && f.slotIndex === b.kickerId) &&
            doesFighterOverlapTile(f, leadX, leadY)
        );
      const blockedByBoss =
        enteringNextTile &&
        Boolean(
          state.boss?.alive &&
            Math.abs(leadX + 0.5 - state.boss.x) < 1.1 &&
            Math.abs(leadY + 0.5 - state.boss.y) < 1.1
        );
      const blockedByWild =
        enteringNextTile &&
        state.wildEnemies.some((w) => w.alive && Math.floor(w.x) === leadX && Math.floor(w.y) === leadY);

      if (blockedByWall || blockedByBomb || blockedByFighter || blockedByBoss || blockedByWild) {
        b.x = curGx + 0.5;
        b.y = curGy + 0.5;
        b.gx = curGx;
        b.gy = curGy;
        b.slideVx = 0;
        b.slideVy = 0;
        b.kickerId = null;
        b.kickGraceTimer = 0;
      } else {
        b.x = nextX;
        b.y = nextY;
        b.gx = Math.round(b.x - 0.5);
        b.gy = Math.round(b.y - 0.5);
      }
    }

    if (b.fuse <= 0 && !b.isThrown) {
      state.bombs.splice(i, 1);
      detonateBomb(state, b, events);
    }
  }

  // Update Explosions & damage checks (Fighters, Boss, Wild Enemies)
  for (let i = state.explosions.length - 1; i >= 0; i--) {
    const exp = state.explosions[i];
    exp.timer -= dt;
    if (exp.timer > 0.08) {
      for (const f of state.fighters) {
        if (!f.alive) continue;
        if (Math.floor(f.x) === exp.gx && Math.floor(f.y) === exp.gy) {
          applyExplosionDamage(state, f, exp.ownerId, exp.element, events);
        }
      }
      if (state.boss && state.boss.alive && exp.ownerId >= 0) {
        if (Math.abs(exp.gx + 0.5 - state.boss.x) < 1.15 && Math.abs(exp.gy + 0.5 - state.boss.y) < 1.15) {
          damageBoss(state, exp.ownerId, exp.element, events);
        }
      }
      if (exp.ownerId >= 0) {
        for (const w of state.wildEnemies) {
          if (w.alive && Math.floor(w.x) === exp.gx && Math.floor(w.y) === exp.gy) {
            damageWildEnemy(state, w, exp.ownerId, 1, events);
          }
        }
      }
    }
    if (exp.timer <= 0) state.explosions.splice(i, 1);
  }

  // Update Lingering Fire Hazards & deal tactical burn damage
  for (let i = state.hazards.length - 1; i >= 0; i--) {
    const h = state.hazards[i];
    h.timer -= dt;
    if (h.timer > 0.08) {
      for (const f of state.fighters) {
        if (!f.alive || f.invulnTimer > 0) continue;
        if (h.safeOwner && f.slotIndex === h.ownerId) continue;
        if (!h.safeOwner && h.timer > 0.45 && f.slotIndex === h.ownerId) continue;
        if (Math.floor(f.x) === h.gx && Math.floor(f.y) === h.gy) {
          applyExplosionDamage(state, f, h.ownerId, h.element, events);
        }
      }
      if (h.ownerId >= 0) {
        for (const w of state.wildEnemies) {
          if (w.alive && Math.floor(w.x) === h.gx && Math.floor(w.y) === h.gy) {
            damageWildEnemy(state, w, h.ownerId, 1, events);
          }
        }
        if (state.boss && state.boss.alive && h.element !== 'fire') {
          if (Math.abs(h.gx + 0.5 - state.boss.x) < 1.15 && Math.abs(h.gy + 0.5 - state.boss.y) < 1.15) {
            damageBoss(state, h.ownerId, h.element, events);
          }
        }
      }
    }
    if (h.timer <= 0) state.hazards.splice(i, 1);
  }
  for (let i = state.vines.length - 1; i >= 0; i--) {
    state.vines[i].timer -= dt;
    if (state.vines[i].timer <= 0) state.vines.splice(i, 1);
  }

  const outcome = evaluateMatchOutcome(state);
  if (outcome !== 'none') {
    state.outcome = outcome;
    state.outcomeDelay = 0.55;
    events.matchEnd = true;
    events.won = outcome === 'victory';
  }

  return events;
}

export function countReversiTurf(state: ArenaState): Record<number, number> {
  const counts: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0 };
  for (let y = 0; y < state.rows; y++) {
    for (let x = 0; x < state.cols; x++) {
      const tile = state.grid[y][x];
      if (tile === 'wall' || tile === 'sudden_wall') continue;
      const owner = state.turf[y][x];
      if (owner !== null && counts[owner] !== undefined) {
        counts[owner] += 1;
      }
    }
  }
  return counts;
}

export function evaluateMatchOutcome(state: ArenaState): 'none' | 'victory' | 'defeat' | 'draw' {
  const player = state.fighters[0];
  const aliveFighters = state.fighters.filter((f) => f.alive);

  if (state.mode === 'boss_raid') {
    if (state.boss && !state.boss.alive) {
      state.winnerSlot = 0;
      return 'victory';
    }
    if (!player.alive || state.matchTimer <= 0) {
      state.winnerSlot = null;
      return 'defeat';
    }
    return 'none';
  }

  if (state.mode === 'survival_wave') {
    if (!player.alive || state.matchTimer <= 0) {
      state.winnerSlot = null;
      return 'defeat';
    }
    if (state.waveNumber >= state.maxWaves && state.wildEnemies.length === 0) {
      state.winnerSlot = 0;
      return 'victory';
    }
    return 'none';
  }

  if (state.mode === 'king_of_hill' && state.hillZone) {
    const hz = state.hillZone;
    const winnerIdx = hz.scores.findIndex((s) => s >= hz.targetScore);
    if (winnerIdx >= 0) {
      state.winnerSlot = winnerIdx;
      return winnerIdx === 0 ? 'victory' : 'defeat';
    }
    if (!player.alive) {
      const topRival = [...state.fighters]
        .filter((f) => f.slotIndex !== 0)
        .sort((a, b) => hz.scores[b.slotIndex] - hz.scores[a.slotIndex])[0];
      state.winnerSlot = topRival?.slotIndex ?? 1;
      return 'defeat';
    }
    if (aliveFighters.length === 1 && aliveFighters[0].slotIndex === 0) {
      state.winnerSlot = 0;
      return 'victory';
    }
    if (state.matchTimer <= 0) {
      const ranked = [...state.fighters].sort(
        (a, b) => hz.scores[b.slotIndex] - hz.scores[a.slotIndex] || b.kills - a.kills
      );
      state.winnerSlot = ranked[0].slotIndex;
      return ranked[0].slotIndex === 0 ? 'victory' : 'defeat';
    }
    return 'none';
  }

  if (state.mode === 'classic' || state.mode === 'chaos_blitz') {
    if (!player.alive) {
      const topRival = [...state.fighters]
        .filter((f) => f.slotIndex !== 0)
        .sort((a, b) => (b.alive ? 1 : 0) - (a.alive ? 1 : 0) || b.kills - a.kills)[0];
      state.winnerSlot = topRival ? topRival.slotIndex : 1;
      return 'defeat';
    }
    if (aliveFighters.length === 1 && aliveFighters[0].slotIndex === 0) {
      state.winnerSlot = 0;
      return 'victory';
    }
    if (state.matchTimer <= 0) {
      const ranked = [...state.fighters].sort(
        (a, b) => (b.alive ? 1 : 0) - (a.alive ? 1 : 0) || b.hp - a.hp || b.kills - a.kills || b.score - a.score
      );
      state.winnerSlot = ranked[0].slotIndex;
      return ranked[0].slotIndex === 0 ? 'victory' : 'defeat';
    }
    return 'none';
  }

  // Reversi mode
  const aliveRivals = state.fighters.filter((f) => f.slotIndex !== 0 && f.alive);
  if (aliveRivals.length === 0 && player.alive) {
    state.winnerSlot = 0;
    return 'victory';
  }
  if (!player.alive) {
    const turfCounts = countReversiTurf(state);
    const rankedRivals = state.fighters
      .filter((f) => f.slotIndex !== 0)
      .sort((a, b) => turfCounts[b.slotIndex] - turfCounts[a.slotIndex]);
    state.winnerSlot = rankedRivals[0]?.slotIndex ?? 1;
    return 'defeat';
  }
  if (state.matchTimer <= 0) {
    const turfCounts = countReversiTurf(state);
    const ranked = [...state.fighters].sort(
      (a, b) => turfCounts[b.slotIndex] - turfCounts[a.slotIndex] || b.kills - a.kills
    );
    state.winnerSlot = ranked[0].slotIndex;
    if (ranked.length > 1 && turfCounts[ranked[0].slotIndex] === turfCounts[ranked[1].slotIndex] && ranked[0].slotIndex === 0) {
      return 'draw';
    }
    return ranked[0].slotIndex === 0 ? 'victory' : 'defeat';
  }

  return 'none';
}

export function createHudSnapshot(state: ArenaState): HudSnapshot {
  const turfCounts = countReversiTurf(state);
  let totalPaintable = 0;
  for (let y = 1; y < state.rows - 1; y++) {
    for (let x = 1; x < state.cols - 1; x++) {
      if (state.grid[y][x] !== 'wall' && state.grid[y][x] !== 'sudden_wall') {
        totalPaintable += 1;
      }
    }
  }

  return {
    mode: state.mode,
    stadiumTheme: state.stadiumTheme,
    matchTimer: state.matchTimer,
    elapsed: state.elapsed,
    suddenDeathActive: state.suddenDeathActive,
    aliveCount: state.fighters.filter((f) => f.alive).length,
    totalPaintableTiles: Math.max(1, totalPaintable),
    outcome: state.outcome,
    winnerSlot: state.winnerSlot,
    boss: state.boss
      ? {
          name: state.boss.name,
          portraitUrl: state.boss.portraitUrl,
          hp: state.boss.hp,
          maxHp: state.boss.maxHp,
          phase: state.boss.phase,
          alive: state.boss.alive,
          activeAttack: state.boss.activeAttack,
        }
      : null,
    waveNumber: state.waveNumber,
    maxWaves: state.maxWaves,
    wildEnemiesAlive: state.wildEnemies.filter((w) => w.alive).length,
    waveBannerTimer: state.waveBannerTimer,
    hillZone: state.hillZone
      ? {
          scores: [...state.hillZone.scores],
          holderSlot: state.hillZone.holderSlot,
          contested: state.hillZone.contested,
          targetScore: state.hillZone.targetScore,
        }
      : null,
    fighters: state.fighters.map((f) => ({
      slotIndex: f.slotIndex,
      id: f.spec.id,
      name: f.spec.name,
      element: f.spec.element,
      portraitUrl: f.spec.portraitUrl,
      primaryColor: f.spec.primaryColor,
      isPlayer: f.isPlayer,
      isAlly: f.isAlly,
      hp: f.hp,
      maxHp: f.maxHp,
      alive: f.alive,
      isGhost: f.isGhost,
      shieldActive: f.shieldTimer > 0,
      bombCap: getEffectiveBombCap(f),
      blast: getEffectiveBlast(f),
      speedBonus: f.speedBonus,
      hasKick: f.hasKick,
      hasThrow: f.hasThrow,
      curse: f.curse,
      curseTimer: f.curseTimer,
      skillName: f.spec.skillName,
      skillCooldown: f.skillCooldown,
      skillMaxCooldown: f.spec.skillCooldown,
      megaEnergy: Math.round(f.megaEnergy),
      megaTimer: f.megaTimer,
      kills: f.kills,
      score: f.score,
      damageDealt: f.damageDealt,
      turfCount: turfCounts[f.slotIndex] ?? 0,
    })),
  };
}
