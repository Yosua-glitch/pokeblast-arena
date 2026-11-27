import React, { useEffect, useRef } from 'react';
import {
  FIGHTERS,
  FIGHTER_ORDER,
  MODE_SPECS,
  STADIUM_ORDER,
  STADIUM_THEMES,
  TITLE_BG_URL,
} from '../game/fighters';
import { getFighterPixelCanvas } from '../game/pixelSprites';
import { Difficulty, FighterId, GameMode, StadiumTheme } from '../game/types';
import { StatRadarChart } from './StatRadarChart';

interface PixelSpriteCanvasProps {
  fighterId: FighterId;
  isMega?: boolean;
  size: number;
  className?: string;
}

const PixelSpriteCanvas: React.FC<PixelSpriteCanvasProps> = ({
  fighterId,
  isMega = false,
  size,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sprite = getFighterPixelCanvas(fighterId, isMega, 'down', 0, false);
    ctx.clearRect(0, 0, size, size);
    if (!sprite) return;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sprite, 0, 0, size, size);
  }, [fighterId, isMega, size]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      style={{ imageRendering: 'pixelated' }}
      className={className}
      aria-label={`${FIGHTERS[fighterId].name} ${isMega ? 'Mega' : 'Normal'} pixel sprite`}
    />
  );
};

interface TitleScreenProps {
  selectedFighter: FighterId;
  onSelectFighter: (id: FighterId) => void;
  mode: GameMode;
  onSelectMode: (mode: GameMode) => void;
  stadiumTheme: StadiumTheme;
  onSelectStadium: (theme: StadiumTheme) => void;
  difficulty: Difficulty;
  onSelectDifficulty: (diff: Difficulty) => void;
  onStart: () => void;
}

const ELEMENT_LABEL_MAP: Record<string, string> = {
  fire: 'Fire',
  electric: 'Electric',
  water: 'Water',
  grass: 'Grass',
};

export const TitleScreen: React.FC<TitleScreenProps> = ({
  selectedFighter,
  onSelectFighter,
  mode,
  onSelectMode,
  stadiumTheme,
  onSelectStadium,
  difficulty,
  onSelectDifficulty,
  onStart,
}) => {
  const activeSpec = FIGHTERS[selectedFighter];
  const activeModeSpec = MODE_SPECS.find((m) => m.id === mode) ?? MODE_SPECS[0];
  const activeStadium = STADIUM_THEMES[stadiumTheme];

  return (
    <main className="relative w-screen h-dvh overflow-y-auto lg:overflow-hidden land:overflow-y-auto! bg-slate-950 flex flex-col justify-between">
      {/* Full-bleed Key Art Backdrop */}
      <img
        src={TITLE_BG_URL}
        alt="PokéBlast Arena twilight stadium backdrop"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-65 pointer-events-none"
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(108deg, rgba(2,6,23,0.94) 0%, rgba(2,6,23,0.78) 52%, rgba(2,6,23,0.92) 100%)',
        }}
      />

      {/* Main Content Grid */}
      <div className="relative z-10 flex-1 w-full max-w-[1320px] mx-auto px-5 py-3.5 lg:py-5 flex flex-col justify-center gap-3.5">
        {/* Top Hero Header & Primary Action */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0" aria-hidden="true">
              <circle cx="24" cy="24" r="21" fill="#0F172A" stroke="#FACC15" strokeWidth="2.5" />
              <path d="M4 24 A20 20 0 0 1 44 24 Z" fill="#EF4444" />
              <path d="M4 24 A20 20 0 0 0 44 24 Z" fill="#F8FAFC" />
              <line x1="4" y1="24" x2="44" y2="24" stroke="#0F172A" strokeWidth="3.5" />
              <circle cx="24" cy="24" r="7" fill="#FACC15" stroke="#0F172A" strokeWidth="3" />
              <path d="M35 8 L40 3 L38 11 Z" fill="#FDE047" />
            </svg>
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-none">
                PokéBlast Arena
              </h1>
              <p className="text-slate-300 text-xs sm:text-sm mt-1">
                Pixel bomber combat across 6 arena modes, themed stadiums, and Mega Evolution forms.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div
              className="flex items-center p-1 rounded-lg bg-slate-900/90 border border-slate-700/80"
              role="group"
              aria-label="AI Difficulty"
            >
              <button
                type="button"
                onClick={() => onSelectDifficulty('normal')}
                className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  difficulty === 'normal'
                    ? 'bg-slate-700 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Normal AI
              </button>
              <button
                type="button"
                onClick={() => onSelectDifficulty('ace')}
                className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  difficulty === 'ace'
                    ? 'bg-rose-500 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Ace Trainer
              </button>
            </div>

            <button
              type="button"
              data-start="true"
              onClick={onStart}
              className="px-6 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 active:scale-[0.98] text-slate-950 font-display font-bold text-base tracking-tight transition-all shadow-lg cursor-pointer whitespace-nowrap shrink-0"
            >
              Start Battle
            </button>
          </div>
        </div>

        {/* Two-Column Interactive Selection & RPG Fighter Dossier */}
        <div className="grid grid-cols-1 lg:grid-cols-12 land:grid-cols-12 gap-4 items-stretch">
          {/* Left 7 Cols: Mode Selector + Stadium Theme + 4 Pixel Fighters */}
          <div className="lg:col-span-7 land:col-span-7 flex flex-col gap-3.5 justify-between">
            {/* 6 Game Modes */}
            <section aria-label="Game Mode">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Arena Mode
                </span>
                <span className="text-xs text-slate-300">
                  {activeModeSpec.name} · {activeModeSpec.description}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {MODE_SPECS.map((m) => {
                  const selected = m.id === mode;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onSelectMode(m.id)}
                      aria-pressed={selected}
                      className={`text-left px-3 py-2 rounded-lg border transition-all cursor-pointer ${
                        selected
                          ? 'bg-amber-400/15 border-amber-400 text-white'
                          : 'bg-slate-900/85 border-slate-800 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-display font-bold text-sm truncate">
                          {m.name}
                        </span>
                        <span
                          className={`text-[11px] font-mono-num shrink-0 ${
                            selected ? 'text-amber-300' : 'text-slate-400'
                          }`}
                        >
                          {m.tag}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 4 Elemental Stadium Themes */}
            <section aria-label="Stadium Theme">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Stadium Theme
                </span>
                <span className="text-xs text-slate-400">{activeStadium.subtitle}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {STADIUM_ORDER.map((themeId) => {
                  const t = STADIUM_THEMES[themeId];
                  const selected = themeId === stadiumTheme;
                  return (
                    <button
                      key={themeId}
                      type="button"
                      onClick={() => onSelectStadium(themeId)}
                      aria-pressed={selected}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all cursor-pointer ${
                        selected
                          ? 'bg-slate-800/95 border-white text-white'
                          : 'bg-slate-900/85 border-slate-800 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-sm shrink-0 border border-slate-950"
                        style={{ backgroundColor: t.accent }}
                      />
                      <span className="text-xs font-semibold truncate">{t.name}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 4 Balanced Elemental Pokémon Pixel Fighters */}
            <section aria-label="Select Fighter">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Select Fighter
                </span>
                <span className="text-xs text-slate-400">
                  In-match pixel sprites · Evolves into Mega form at 100% energy
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {FIGHTER_ORDER.map((id) => {
                  const f = FIGHTERS[id];
                  const isSelected = id === selectedFighter;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onSelectFighter(id)}
                      aria-pressed={isSelected}
                      className={`text-left rounded-xl p-2.5 transition-all cursor-pointer border ${
                        isSelected
                          ? 'bg-slate-900/95 border-amber-400 ring-2 ring-amber-400/35'
                          : 'bg-slate-900/80 border-slate-800 hover:border-slate-600'
                      }`}
                    >
                      <div
                        className="w-full aspect-square rounded-lg overflow-hidden border border-slate-700/90 mb-2 flex items-center justify-center relative"
                        style={{
                          background: `radial-gradient(circle at 50% 58%, ${f.glowColor} 0%, rgba(15,23,42,0.96) 76%)`,
                        }}
                      >
                        <PixelSpriteCanvas
                          fighterId={id}
                          isMega={false}
                          size={88}
                          className="w-20 h-20 sm:w-22 sm:h-22 drop-shadow-[0_6px_8px_rgba(0,0,0,0.65)]"
                        />
                      </div>
                      <div className="font-display text-base font-bold text-white truncate">
                        {f.name}
                      </div>
                      <div className="text-[11px] text-slate-300 truncate">
                        <span style={{ color: f.accentColor }} className="font-semibold">
                          {f.elementLabel}
                        </span>{' '}
                        · {f.role}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right 5 Cols: RPG Fighter Stat Dossier + Pixel Evolution Preview + Hexagonal Radar */}
          <aside
            aria-label="Fighter Stat Dossier"
            className="lg:col-span-5 land:col-span-5 rounded-2xl bg-slate-900/92 border border-slate-700/80 p-3.5 flex flex-col justify-between gap-2 shadow-2xl"
          >
            {/* Dossier Header */}
            <div className="flex items-center gap-3 border-b border-slate-800 pb-2">
              <img
                src={activeSpec.portraitUrl}
                alt={activeSpec.name}
                referrerPolicy="no-referrer"
                className="w-13 h-13 rounded-xl object-cover border-2 shrink-0"
                style={{ borderColor: activeSpec.primaryColor }}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-display text-2xl font-extrabold text-white truncate">
                    {activeSpec.name}
                  </h2>
                  <span
                    className="text-xs font-bold uppercase tracking-wider shrink-0"
                    style={{ color: activeSpec.accentColor }}
                  >
                    {activeSpec.elementLabel} Type
                  </span>
                </div>
                <div className="text-xs text-slate-300 mt-0.5">
                  {activeSpec.role} · {activeSpec.bombName} ({activeSpec.bombFuse.toFixed(2)}s fuse)
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  Strong vs <strong className="text-emerald-300">{ELEMENT_LABEL_MAP[activeSpec.strongAgainst]}</strong>
                  <span className="mx-1.5 text-slate-600">·</span>
                  Weak vs <strong className="text-rose-300">{ELEMENT_LABEL_MAP[activeSpec.weakAgainst]}</strong>
                </div>
              </div>
            </div>

            {/* In-Match Normal -> Mega Pixel Evolution Form Preview */}
            <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-950/85 border border-slate-800 px-3 py-2">
              <div className="flex items-center gap-2.5">
                <div className="w-12 h-12 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0">
                  <PixelSpriteCanvas fighterId={selectedFighter} isMega={false} size={42} />
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                    Base Pixel Form
                  </div>
                  <div className="text-xs font-bold text-white">{activeSpec.name}</div>
                </div>
              </div>

              <span className="text-amber-400 font-bold text-sm shrink-0" aria-hidden="true">
                →
              </span>

              <div className="flex items-center gap-2.5">
                <div
                  className="w-13 h-13 rounded-lg border border-amber-400/70 flex items-center justify-center shrink-0"
                  style={{
                    background: `radial-gradient(circle, rgba(250,204,21,0.22) 0%, rgba(15,23,42,0.98) 76%)`,
                  }}
                >
                  <PixelSpriteCanvas fighterId={selectedFighter} isMega={true} size={48} />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] uppercase tracking-wider text-amber-300 font-semibold">
                    Mega Form [F]
                  </div>
                  <div className="text-xs font-bold text-amber-200 truncate">
                    {activeSpec.megaTitle}
                  </div>
                </div>
              </div>
            </div>

            {/* Hexagonal Radar Chart + Animated RPG Stat Bars */}
            <StatRadarChart
              stats={activeSpec.radar}
              primaryColor={activeSpec.primaryColor}
              accentColor={activeSpec.accentColor}
            />

            {/* Signature Skill & Mega Evolution Callouts */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 border-t border-slate-800 pt-2.5 text-xs">
              <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-2.5">
                <div className="flex items-center justify-between text-white font-semibold">
                  <span>[E] {activeSpec.skillName}</span>
                  <span className="font-mono-num text-slate-400">
                    {activeSpec.skillCooldown.toFixed(0)}s
                  </span>
                </div>
                <p className="text-slate-400 mt-1 leading-snug">{activeSpec.skillShort}</p>
              </div>

              <div className="rounded-xl bg-slate-950/90 border border-amber-500/35 p-2.5">
                <div className="flex items-center justify-between text-amber-300 font-semibold">
                  <span>[F] {activeSpec.megaTitle}</span>
                  <span className="font-mono-num text-amber-200">10s</span>
                </div>
                <p className="text-slate-400 mt-1 leading-snug">{activeSpec.megaBonusDesc}</p>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Bottom Safe-Margin Single-Line Control Hint */}
      <footer className="relative z-10 w-full px-6 pb-2.5 text-center text-xs text-slate-400">
        WASD / Arrows Move · Space Place Bomb · E Signature Skill · Q Kick / Throw · F Mega Evolve · Esc Pause · Enter Start · PokéBlast Arena v2.2
      </footer>
    </main>
  );
};

