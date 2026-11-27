import React from 'react';
import { InputState } from '../game/rules';
import { HudSnapshot } from '../game/types';

interface GameHudProps {
  hud: HudSnapshot;
  muted: boolean;
  onToggleMute: () => void;
  onPause: () => void;
  onRestart: () => void;
  onTouchInput: (key: keyof InputState, active: boolean) => void;
}

function formatTimer(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, '0')}`;
}

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  muted,
  onToggleMute,
  onPause,
  onRestart,
  onTouchInput,
}) => {
  const player = hud.fighters[0];
  const rivals = hud.fighters.slice(1);
  if (!player) return null;

  const playerTurfPct = Math.round((player.turfCount / hud.totalPaintableTiles) * 100);
  const megaReady = player.megaEnergy >= 100 && player.megaTimer <= 0;
  const megaActive = player.megaTimer > 0;

  return (
    <div className="fixed inset-0 pointer-events-none flex flex-col justify-between p-3 sm:p-4 z-20 select-none">
      {/* Top Perimeter Bar */}
      <div className="flex flex-wrap md:flex-nowrap items-start justify-between gap-2 sm:gap-3 tland:contents">
        {/* Top-Left: Player Vitality Sockets + Live Powerups + Mega Gauge + Desktop Voice Caption */}
        <div className="order-1 flex flex-col items-start gap-1.5 max-w-[calc(100%-136px)] md:max-w-none tland:absolute tland:top-2 tland:left-[max(0.5rem,env(safe-area-inset-left))] tland:max-w-[210px]!">
        <div className="bg-slate-950/90 border border-slate-700/80 rounded-xl px-3 py-2 sm:px-3.5 sm:py-2.5 shadow-lg flex items-center gap-2.5 sm:gap-3 w-full md:w-auto">
          <img
            src={player.portraitUrl}
            alt={player.name}
            referrerPolicy="no-referrer"
            className={`w-9 h-9 sm:w-10 sm:h-10 tland:hidden rounded-lg object-cover border shrink-0 ${
              megaActive ? 'border-amber-300 ring-2 ring-amber-400/60' : 'border-slate-700'
            }`}
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-sm text-white">
                {player.name}
              </span>
              <div className="flex items-center gap-1" aria-label={`HP ${player.hp} of ${player.maxHp}`}>
                {Array.from({ length: player.maxHp }).map((_, i) => {
                  const filled = i < player.hp;
                  return (
                    <svg key={i} viewBox="0 0 24 24" className="w-4 h-4">
                      <path
                        d="M12 21s-7-4.5-9.5-9C.5 8.5 2.5 4.5 6.5 4.5c2.1 0 4 1.1 5.5 2.8C13.5 5.6 15.4 4.5 17.5 4.5c4 0 6 4 4 7.5-2.5 4.5-9.5 9-9.5 9z"
                        fill={filled ? '#EF4444' : '#1E293B'}
                        stroke="#0F172A"
                        strokeWidth="2"
                      />
                    </svg>
                  );
                })}
              </div>
              {player.shieldActive && (
                <span className="text-[11px] font-semibold text-cyan-300">· Shield</span>
              )}
            </div>

            {/* Live Bomber Stats */}
            <div className="flex flex-wrap items-center gap-x-2 mt-0.5 text-xs font-mono-num text-slate-300">
              <span title="Max Bombs">B:{player.bombCap}</span>
              <span aria-hidden="true">·</span>
              <span title="Blast Radius">F:{player.blast}</span>
              <span aria-hidden="true">·</span>
              <span title="Speed Upgrades">S:+{player.speedBonus}</span>
              {player.hasKick && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-lime-300 font-semibold">Kick</span>
                </>
              )}
              {player.hasThrow && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-pink-300 font-semibold">Throw</span>
                </>
              )}
              {player.curse && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-rose-400 font-bold">
                    Curse {player.curseTimer.toFixed(1)}s
                  </span>
                </>
              )}
            </div>

            {/* Mega Evolution Energy Gauge */}
            <div className="flex items-center gap-1.5 sm:gap-2 mt-1">
              <div className="w-16 sm:w-28 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-150"
                  style={{
                    width: `${megaActive ? (player.megaTimer / 10) * 100 : player.megaEnergy}%`,
                    backgroundColor: megaActive ? '#FDE047' : megaReady ? '#FACC15' : '#38BDF8',
                  }}
                />
              </div>
              <span
                className={`text-[10px] font-mono-num font-bold whitespace-nowrap ${
                  megaActive
                    ? 'text-amber-300'
                    : megaReady
                    ? 'text-amber-300 animate-pulse'
                    : 'text-slate-400'
                }`}
              >
                {megaActive
                  ? `MEGA ${player.megaTimer.toFixed(1)}s`
                  : megaReady
                  ? '[F] MEGA READY!'
                  : `MEGA ${player.megaEnergy}%`}
              </span>
            </div>
          </div>
        </div>
      </div>

        {/* Top-Center: Mode-Specific Match HUD */}
        {hud.mode === 'boss_raid' && hud.boss ? (
          <div className="order-3 md:order-2 w-full md:w-auto bg-slate-950/92 border border-orange-500/60 rounded-xl px-3.5 py-2 shadow-lg min-w-[220px] md:max-w-[340px] tland:absolute tland:top-14 tland:right-[max(0.5rem,env(safe-area-inset-right))] tland:w-44 tland:min-w-0! tland:px-2">
            <div className="flex items-center gap-2.5">
              <img
                src={hud.boss.portraitUrl}
                alt={hud.boss.name}
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-lg object-cover border border-orange-400 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-display font-bold text-white truncate">
                    {hud.boss.name}
                  </span>
                  <span className="font-mono-num text-orange-300 font-bold shrink-0">
                    P{hud.boss.phase} · {hud.boss.hp}/{hud.boss.maxHp}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden mt-1">
                  <div
                    className="h-full rounded-full transition-all duration-150"
                    style={{
                      width: `${Math.max(0, (hud.boss.hp / hud.boss.maxHp) * 100)}%`,
                      backgroundColor: hud.boss.phase === 2 ? '#EF4444' : '#F97316',
                    }}
                  />
                </div>
              </div>
              <span className="font-mono-num text-sm font-bold text-slate-200 shrink-0 pl-1">
                {formatTimer(hud.matchTimer)}
              </span>
            </div>
          </div>
        ) : (
          <div
            className={`order-3 md:order-2 w-full md:w-auto px-4 py-1.5 sm:py-2 rounded-xl border shadow-lg text-center min-w-[175px] tland:absolute tland:top-14 tland:right-[max(0.5rem,env(safe-area-inset-right))] tland:w-44 tland:min-w-0! tland:px-2 ${
              hud.suddenDeathActive
                ? 'bg-rose-950/95 border-rose-500'
                : 'bg-slate-950/90 border-slate-700/80'
            }`}
          >
            <div className="font-mono-num text-xl sm:text-2xl font-bold text-white leading-none">
              {formatTimer(hud.matchTimer)}
            </div>
            <div className="text-[11px] font-medium text-slate-300 mt-1 whitespace-nowrap">
              {hud.suddenDeathActive ? (
                <span className="text-rose-300 font-bold">Sudden Death Active</span>
              ) : hud.mode === 'survival_wave' ? (
                <span className="text-emerald-300 font-semibold">
                  Wave {hud.waveNumber}/{hud.maxWaves} · {hud.wildEnemiesAlive} Foes
                </span>
              ) : hud.mode === 'king_of_hill' && hud.hillZone ? (
                <span className="text-sky-300 font-semibold">
                  Hill {Math.floor(hud.hillZone.scores[0] ?? 0)}/{hud.hillZone.targetScore}
                  {hud.hillZone.contested
                    ? ' · Contested!'
                    : hud.hillZone.holderSlot !== null
                    ? ` · ${hud.fighters[hud.hillZone.holderSlot]?.name}`
                    : ''}
                </span>
              ) : hud.mode === 'chaos_blitz' ? (
                <span className="text-amber-300 font-semibold">
                  Chaos Blitz · {hud.aliveCount} Alive
                </span>
              ) : hud.mode === 'classic' ? (
                <span>Classic · {hud.aliveCount} Alive</span>
              ) : (
                <span>Reversi Turf · {playerTurfPct}% Yours</span>
              )}
            </div>

            {hud.mode === 'reversi' && (
              <div className="mt-1.5 h-1.5 w-full rounded-full overflow-hidden bg-slate-800 flex">
                {hud.fighters.map((f) => (
                  <div
                    key={f.slotIndex}
                    style={{
                      width: `${Math.max(2, (f.turfCount / hud.totalPaintableTiles) * 100)}%`,
                      backgroundColor: f.primaryColor,
                    }}
                  />
                ))}
              </div>
            )}

            {hud.mode === 'king_of_hill' && hud.hillZone && (
              <div className="mt-1.5 h-1.5 w-full rounded-full overflow-hidden bg-slate-800 flex gap-0.5">
                {hud.fighters.map((f) => (
                  <div
                    key={f.slotIndex}
                    className="h-full bg-slate-700 flex-1 overflow-hidden"
                  >
                    <div
                      className="h-full transition-all duration-150"
                      style={{
                        width: `${Math.min(
                          100,
                          ((hud.hillZone?.scores[f.slotIndex] ?? 0) /
                            (hud.hillZone?.targetScore ?? 100)) *
                            100
                        )}%`,
                        backgroundColor: f.primaryColor,
                      }}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Top-Right: Rivals/Allies + Utility Square Buttons */}
        <div className="order-2 md:order-3 flex items-start gap-2.5 shrink-0 tland:absolute tland:top-2 tland:right-[max(0.5rem,env(safe-area-inset-right))]">
          {rivals.length > 0 && (
            <div className="hidden lg:flex tland:hidden! items-center gap-3 bg-slate-950/90 border border-slate-700/80 rounded-xl px-3 py-2 shadow-lg">
              {rivals.map((r) => (
                <div key={r.slotIndex} className="flex items-center gap-1.5 text-xs">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: r.primaryColor }}
                  />
                  <span className="text-slate-200 font-medium">{r.name}</span>
                  <span className="font-mono-num text-slate-400">
                    {hud.mode === 'king_of_hill' && hud.hillZone
                      ? `${Math.floor(hud.hillZone.scores[r.slotIndex] ?? 0)}p`
                      : r.alive
                      ? `${r.hp}HP`
                      : r.isGhost
                      ? 'Ghost'
                      : 'KO'}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center gap-1.5 pointer-events-auto">
            <button
              type="button"
              tabIndex={-1}
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              title="Mute [M]"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              className="w-10 h-10 rounded-lg bg-slate-950/90 border border-slate-700/80 hover:border-slate-500 flex items-center justify-center text-slate-200 cursor-pointer"
            >
              {muted ? (
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M11 5L6 9H2v6h4l5 4V5z" />
                  <line x1="23" y1="9" x2="17" y2="15" />
                  <line x1="17" y1="9" x2="23" y2="15" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M11 5L6 9H2v6h4l5 4V5z" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                </svg>
              )}
            </button>

            <button
              type="button"
              tabIndex={-1}
              aria-label="Restart match"
              title="Restart [R]"
              onClick={(e) => {
                e.currentTarget.blur();
                onRestart();
              }}
              className="w-10 h-10 rounded-lg bg-slate-950/90 border border-slate-700/80 hover:border-slate-500 flex items-center justify-center text-slate-200 cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                <path d="M3 3v5h5" />
              </svg>
            </button>

            <button
              type="button"
              tabIndex={-1}
              aria-label="Pause game"
              title="Pause [Esc]"
              onClick={(e) => {
                e.currentTarget.blur();
                onPause();
              }}
              className="w-10 h-10 rounded-lg bg-slate-950/90 border border-slate-700/80 hover:border-slate-500 flex items-center justify-center text-slate-200 cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Perimeter: Skill & Action Dock + Mobile Touch Pad */}
      <div className="flex items-end justify-between gap-4 tland:contents">
        {/* Mobile Touch D-Pad */}
        <div className="hidden touch:grid grid-cols-3 gap-1.5 pointer-events-auto touch-none select-none tland:absolute tland:bottom-3 tland:left-[max(0.75rem,env(safe-area-inset-left))]">
          <div />
          <button
            type="button"
            aria-label="Move Up"
            onPointerDown={() => onTouchInput('up', true)}
            onPointerUp={() => onTouchInput('up', false)}
            onPointerLeave={() => onTouchInput('up', false)}
            className="w-11 h-11 rounded-lg bg-slate-900/90 border border-slate-700 text-white font-bold"
          >
            ▲
          </button>
          <div />
          <button
            type="button"
            aria-label="Move Left"
            onPointerDown={() => onTouchInput('left', true)}
            onPointerUp={() => onTouchInput('left', false)}
            onPointerLeave={() => onTouchInput('left', false)}
            className="w-11 h-11 rounded-lg bg-slate-900/90 border border-slate-700 text-white font-bold"
          >
            ◀
          </button>
          <button
            type="button"
            aria-label="Move Down"
            onPointerDown={() => onTouchInput('down', true)}
            onPointerUp={() => onTouchInput('down', false)}
            onPointerLeave={() => onTouchInput('down', false)}
            className="w-11 h-11 rounded-lg bg-slate-900/90 border border-slate-700 text-white font-bold"
          >
            ▼
          </button>
          <button
            type="button"
            aria-label="Move Right"
            onPointerDown={() => onTouchInput('right', true)}
            onPointerUp={() => onTouchInput('right', false)}
            onPointerLeave={() => onTouchInput('right', false)}
            className="w-11 h-11 rounded-lg bg-slate-900/90 border border-slate-700 text-white font-bold"
          >
            ▶
          </button>
        </div>

        {/* Desktop Compact Ability Strip */}
        <div className="hidden notouch:md:flex items-center gap-3 bg-slate-950/90 border border-slate-700/80 rounded-xl px-4 py-2 shadow-lg mx-auto text-xs">
          <div className="flex items-center gap-2">
            <span className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-600 font-mono-num text-amber-300 font-bold">
              Space
            </span>
            <span className="text-slate-200 font-medium">Drop Bomb</span>
          </div>
          <span className="text-slate-600" aria-hidden="true">·</span>
          <div className="flex items-center gap-2">
            <span className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-600 font-mono-num text-amber-300 font-bold">
              E
            </span>
            <span className="text-slate-200 font-medium">{player.skillName}</span>
            <span
              className={`font-mono-num font-bold ${
                player.skillCooldown <= 0 ? 'text-emerald-400' : 'text-amber-300'
              }`}
            >
              {player.skillCooldown <= 0 ? 'Ready' : `${player.skillCooldown.toFixed(1)}s`}
            </span>
          </div>
          <span className="text-slate-600" aria-hidden="true">·</span>
          <div className="flex items-center gap-2">
            <span className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-600 font-mono-num text-amber-300 font-bold">
              Q
            </span>
            <span className={player.hasKick || player.hasThrow ? 'text-white font-medium' : 'text-slate-500'}>
              {player.hasThrow ? 'Throw' : player.hasKick ? 'Kick' : 'Kick / Throw'}
            </span>
          </div>
          <span className="text-slate-600" aria-hidden="true">·</span>
          <div className="flex items-center gap-2">
            <span className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-600 font-mono-num text-amber-300 font-bold">
              F
            </span>
            <span
              className={`font-mono-num font-bold ${
                megaActive
                  ? 'text-amber-300'
                  : megaReady
                  ? 'text-amber-300'
                  : 'text-slate-400'
              }`}
            >
              {megaActive
                ? `Mega ${player.megaTimer.toFixed(1)}s`
                : megaReady
                ? 'Mega Ready!'
                : `Mega ${player.megaEnergy}%`}
            </span>
          </div>
        </div>

        {/* Mobile Action Buttons */}
        <div className="hidden touch:flex items-center gap-1.5 pointer-events-auto touch-none select-none tland:grid tland:grid-cols-2 tland:place-items-center tland:gap-2 tland:absolute tland:bottom-3 tland:right-[max(0.75rem,env(safe-area-inset-right))]">
          <button
            type="button"
            aria-label="Kick or Throw Bomb"
            onPointerDown={() => onTouchInput('actionThrowKick', true)}
            onPointerUp={() => onTouchInput('actionThrowKick', false)}
            onPointerLeave={() => onTouchInput('actionThrowKick', false)}
            className={`w-10 h-10 rounded-full border-2 text-[10px] font-bold whitespace-nowrap shrink-0 ${
              player.hasKick || player.hasThrow
                ? 'bg-emerald-600 border-emerald-300 text-white'
                : 'bg-slate-800 border-slate-600 text-slate-400'
            }`}
          >
            {player.hasThrow ? 'THRW' : 'KICK'}
          </button>
          <button
            type="button"
            aria-label="Mega Evolve"
            onPointerDown={() => onTouchInput('megaEvolve', true)}
            onPointerUp={() => onTouchInput('megaEvolve', false)}
            onPointerLeave={() => onTouchInput('megaEvolve', false)}
            className={`w-11 h-11 rounded-full border-2 text-[10px] font-extrabold whitespace-nowrap shrink-0 ${
              megaReady
                ? 'bg-amber-400 border-yellow-200 text-slate-950'
                : 'bg-slate-800 border-slate-600 text-slate-300'
            }`}
          >
            MEGA
          </button>
          <button
            type="button"
            aria-label="Signature Skill"
            onPointerDown={() => onTouchInput('useSkill', true)}
            onPointerUp={() => onTouchInput('useSkill', false)}
            onPointerLeave={() => onTouchInput('useSkill', false)}
            className="w-12 h-12 rounded-full bg-sky-600 border-2 border-sky-300 text-white text-xs font-bold whitespace-nowrap shrink-0"
          >
            {player.skillCooldown <= 0 ? 'Skill' : player.skillCooldown.toFixed(0)}
          </button>
          <button
            type="button"
            aria-label="Drop Bomb"
            onPointerDown={() => onTouchInput('placeBomb', true)}
            onPointerUp={() => onTouchInput('placeBomb', false)}
            onPointerLeave={() => onTouchInput('placeBomb', false)}
            className="w-14 h-14 rounded-full bg-amber-400 border-2 border-amber-200 text-slate-950 text-xs font-extrabold whitespace-nowrap shrink-0"
          >
            BOMB
          </button>
        </div>
      </div>
    </div>
  );
};
