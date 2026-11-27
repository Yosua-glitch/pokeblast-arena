import { FighterId, FighterSpec, GameMode, StadiumTheme } from './types';

const IMG = `${import.meta.env.BASE_URL}images/`;

export const BOSS_PORTRAIT_URL = `${IMG}boss_magmatitan.jpg`;
export const TITLE_BG_URL = `${IMG}title_arena_bg.jpg`;

export const FIGHTERS: Record<FighterId, FighterSpec> = {
  pyrofox: {
    id: 'pyrofox',
    name: 'Pyrofox',
    element: 'fire',
    elementLabel: 'Fire',
    role: 'Aggressive Rusher',
    portraitUrl: `${IMG}pyrofox.jpg`,
    primaryColor: '#F97316',
    secondaryColor: '#DC2626',
    accentColor: '#FBBF24',
    glowColor: 'rgba(249, 115, 22, 0.45)',
    turfColor: 'rgba(249, 115, 22, 0.36)',
    baseSpeed: 4.1,
    baseBombCap: 1,
    baseBlast: 2,
    bombFuse: 2.1,
    skillName: 'Flame Charge',
    skillShort: 'Dash 3 tiles safely past bombs & ignite trails',
    skillCooldown: 8.0,
    bombName: 'Ember Orb',
    strongAgainst: 'grass',
    weakAgainst: 'water',
    megaTitle: 'Mega Pyrofox X',
    megaBonusDesc: 'Blazing aura, +1 Bomb & Blast, rapid dash trails',
    radar: {
      speed: 80,
      power: 90,
      capacity: 64,
      skill: 88,
      agility: 78,
      defense: 68,
    },
  },
  voltchu: {
    id: 'voltchu',
    name: 'Voltchu',
    element: 'electric',
    elementLabel: 'Electric',
    role: 'Nimble Tactician',
    portraitUrl: `${IMG}voltchu.jpg`,
    primaryColor: '#EAB308',
    secondaryColor: '#CA8A04',
    accentColor: '#38BDF8',
    glowColor: 'rgba(234, 179, 8, 0.45)',
    turfColor: 'rgba(234, 179, 8, 0.36)',
    baseSpeed: 4.55,
    baseBombCap: 1,
    baseBlast: 2,
    bombFuse: 1.75,
    skillName: 'Volt Shock',
    skillShort: 'Radial shockwave stuns foes & repels nearby bombs',
    skillCooldown: 8.5,
    bombName: 'Spark Orb',
    strongAgainst: 'water',
    weakAgainst: 'fire',
    megaTitle: 'Mega Voltchu Z',
    megaBonusDesc: 'Overdrive speed, fast fuses & wider stun pulse',
    radar: {
      speed: 96,
      power: 72,
      capacity: 64,
      skill: 88,
      agility: 94,
      defense: 58,
    },
  },
  aquafin: {
    id: 'aquafin',
    name: 'Aquafin',
    element: 'water',
    elementLabel: 'Water',
    role: 'Defensive Controller',
    portraitUrl: `${IMG}aquafin.jpg`,
    primaryColor: '#0EA5E9',
    secondaryColor: '#0284C7',
    accentColor: '#67E8F9',
    glowColor: 'rgba(14, 165, 233, 0.45)',
    turfColor: 'rgba(14, 165, 233, 0.36)',
    baseSpeed: 4.05,
    baseBombCap: 2,
    baseBlast: 2,
    bombFuse: 2.25,
    skillName: 'Aqua Veil',
    skillShort: '2.6s Water Shield + +25% surge speed',
    skillCooldown: 9.5,
    bombName: 'Hydro Orb',
    strongAgainst: 'fire',
    weakAgainst: 'grass',
    megaTitle: 'Mega Aquafin',
    megaBonusDesc: 'Tidal barrier, +2 Bomb barrage & surge mobility',
    radar: {
      speed: 74,
      power: 70,
      capacity: 92,
      skill: 84,
      agility: 68,
      defense: 96,
    },
  },
  leaflynx: {
    id: 'leaflynx',
    name: 'Leaflynx',
    element: 'grass',
    elementLabel: 'Grass',
    role: 'Area Zoner',
    portraitUrl: `${IMG}leaflynx.jpg`,
    primaryColor: '#22C55E',
    secondaryColor: '#15803D',
    accentColor: '#BEF264',
    glowColor: 'rgba(34, 197, 94, 0.45)',
    turfColor: 'rgba(34, 197, 94, 0.36)',
    baseSpeed: 4.15,
    baseBombCap: 1,
    baseBlast: 3,
    bombFuse: 2.15,
    skillName: 'Vine Snare',
    skillShort: '4-tile directional vine stuns rivals & grabs bombs',
    skillCooldown: 8.0,
    bombName: 'Spore Orb',
    strongAgainst: 'water',
    weakAgainst: 'fire',
    megaTitle: 'Mega Leaflynx',
    megaBonusDesc: 'Piercing spore blasts + extended vine control',
    radar: {
      speed: 80,
      power: 94,
      capacity: 66,
      skill: 90,
      agility: 76,
      defense: 74,
    },
  },
};

export const FIGHTER_ORDER: FighterId[] = ['pyrofox', 'voltchu', 'aquafin', 'leaflynx'];

export interface StadiumSpec {
  id: StadiumTheme;
  name: string;
  subtitle: string;
  floorA: string;
  floorB: string;
  seamColor: string;
  wallDark: string;
  wallMid: string;
  wallTop: string;
  wallRivet: string;
  crateDark: string;
  crateMid: string;
  crateBand: string;
  crateClasp: string;
  accent: string;
}

export const STADIUM_THEMES: Record<StadiumTheme, StadiumSpec> = {
  grove: {
    id: 'grove',
    name: 'Verdant Grove',
    subtitle: 'Emerald stadium turf & mossy stone pillars',
    floorA: '#1F3D31',
    floorB: '#183228',
    seamColor: 'rgba(134, 239, 172, 0.08)',
    wallDark: '#1E293B',
    wallMid: '#475569',
    wallTop: '#64748B',
    wallRivet: '#A7F3D0',
    crateDark: '#78350F',
    crateMid: '#B45309',
    crateBand: '#451A03',
    crateClasp: '#FDE68A',
    accent: '#4ADE80',
  },
  forge: {
    id: 'forge',
    name: 'Volcanic Forge',
    subtitle: 'Obsidian basalt tiles & glowing magma seams',
    floorA: '#291D20',
    floorB: '#1F1518',
    seamColor: 'rgba(249, 115, 22, 0.16)',
    wallDark: '#271414',
    wallMid: '#572824',
    wallTop: '#7C2D12',
    wallRivet: '#FB923C',
    crateDark: '#431407',
    crateMid: '#9A3412',
    crateBand: '#1C1917',
    crateClasp: '#FDBA74',
    accent: '#F97316',
  },
  circuit: {
    id: 'circuit',
    name: 'Volt Circuit',
    subtitle: 'Graphite arena grid & conductive gold traces',
    floorA: '#1A2234',
    floorB: '#141B29',
    seamColor: 'rgba(250, 204, 21, 0.14)',
    wallDark: '#0F172A',
    wallMid: '#334155',
    wallTop: '#475569',
    wallRivet: '#FACC15',
    crateDark: '#713F12',
    crateMid: '#CA8A04',
    crateBand: '#1E293B',
    crateClasp: '#FEF08A',
    accent: '#FACC15',
  },
  sanctum: {
    id: 'sanctum',
    name: 'Tidal Sanctum',
    subtitle: 'Aquamarine ruins & sunken coral monoliths',
    floorA: '#13313D',
    floorB: '#0E2630',
    seamColor: 'rgba(56, 189, 248, 0.14)',
    wallDark: '#0C2D48',
    wallMid: '#1E5F74',
    wallTop: '#38BDF8',
    wallRivet: '#BAE6FD',
    crateDark: '#164E63',
    crateMid: '#0E7490',
    crateBand: '#083344',
    crateClasp: '#A5F3FC',
    accent: '#38BDF8',
  },
};

export const STADIUM_ORDER: StadiumTheme[] = ['forge', 'grove', 'circuit', 'sanctum'];

export interface ModeSpec {
  id: GameMode;
  name: string;
  tag: string;
  description: string;
  defaultStadium: StadiumTheme;
}

export const MODE_SPECS: ModeSpec[] = [
  {
    id: 'boss_raid',
    name: 'Boss Raid',
    tag: '4v1 Co-op',
    description: 'Team up with 3 AI allies to defeat giant Magma Titan and dodge its telegraphed attacks.',
    defaultStadium: 'forge',
  },
  {
    id: 'survival_wave',
    name: 'Survival Wave',
    tag: '5 Waves',
    description: 'Outlast 5 escalating waves of Chaser, Bomber, and Dasher wild Pokémon.',
    defaultStadium: 'grove',
  },
  {
    id: 'chaos_blitz',
    name: 'Chaos Blitz',
    tag: 'Frenzy',
    description: 'Start supercharged with 3 bombs, wide blasts, Kick Boots, and rapid skill cooldowns.',
    defaultStadium: 'circuit',
  },
  {
    id: 'king_of_hill',
    name: 'King of the Hill',
    tag: '100 Pts',
    description: 'Hold the glowing 3x3 center energy zone alone to reach 100 points first.',
    defaultStadium: 'sanctum',
  },
  {
    id: 'classic',
    name: 'Classic Battle',
    tag: 'FFA',
    description: 'Last Pokémon standing wins before Sudden Death closes the arena.',
    defaultStadium: 'grove',
  },
  {
    id: 'reversi',
    name: 'Reversi Turf',
    tag: 'Turf War',
    description: 'Paint floor tiles with your elemental explosions. Highest turf share wins!',
    defaultStadium: 'circuit',
  },
];
