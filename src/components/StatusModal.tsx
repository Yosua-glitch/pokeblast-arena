import React from 'react';
import { GameState, HudSnapshot } from '../game/types';

interface StatusModalProps {
  gameState: GameState;
  hud: HudSnapshot | null;
  bestScore: number;
  onResume: () => void;
  onRestart: () => void;
  onReturnTitle: () => void;
}

export const StatusModal: React.FC<StatusModalProps> = ({
  gameState,
  hud,
  bestScore,
  onResume,
  onRestart,
  onReturnTitle,
}) => {
  if (gameState !== 'paused' && gameState !== 'gameover') return null;

  const isPaused = gameState === 'paused';
  const player = hud?.fighters[0];
  const won = hud?.outcome === 'victory';
  const draw = hud?.outcome === 'draw';
  const turfPct =
    hud && player ? Math.round((player.turfCount / hud.totalPaintableTiles) * 100) : 0;

  let firstLabel = 'Time';
  let firstValue = hud ? `${Math.round(hud.elapsed)}s` : '0s';
  let secondLabel = 'KOs';
  let secondValue = player ? String(player.kills) : '0';

  if (hud?.mode === 'reversi') {
    firstLabel = 'Turf';
    firstValue = `${turfPct}%`;
  } else if (hud?.mode === 'boss_raid') {
    firstLabel = 'Boss Dmg';
    firstValue = player ? String(player.damageDealt) : '0';
    secondLabel = 'Boss HP';
    secondValue = hud.boss ? `${hud.boss.hp}/${hud.boss.maxHp}` : '0';
  } else if (hud?.mode === 'survival_wave') {
    firstLabel = 'Wave';
    firstValue = `${hud.waveNumber}/${hud.maxWaves}`;
  } else if (hud?.mode === 'king_of_hill' && hud.hillZone) {
    firstLabel = 'Zone Pts';
    firstValue = `${Math.round(hud.hillZone.scores[0] ?? 0)}/${hud.hillZone.targetScore}`;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="status-modal-title"
      className="fixed inset-0 z-30 flex overflow-y-auto bg-slate-950/75 p-4 land:p-2"
    >
      <div className="m-auto w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-6 land:p-3 shadow-2xl text-center">
        <h2
          id="status-modal-title"
          className={`font-display text-3xl font-extrabold tracking-tight ${
            isPaused
              ? 'text-white'
              : won
              ? 'text-amber-400'
              : draw
              ? 'text-sky-300'
              : 'text-rose-400'
          }`}
        >
          {isPaused
            ? 'Battle Paused'
            : won
            ? hud?.mode === 'boss_raid'
              ? 'Titan Defeated!'
              : 'Arena Champion!'
            : draw
            ? 'Turf Draw!'
            : 'Knocked Out!'}
        </h2>

        <p className="text-sm text-slate-300 mt-1.5">
          {isPaused
            ? 'Take a breather or adjust your run.'
            : won
            ? `${player?.name ?? 'Your fighter'} conquered the arena.`
            : draw
            ? 'Equal turf claimed when the clock ran out.'
            : 'Caught in the blast—try another strategy.'}
        </p>

        {/* Mode-Specific Metrics */}
        {!isPaused && hud && player && (
          <div className="grid grid-cols-3 gap-3 mt-5 text-center">
            <div className="rounded-xl bg-slate-950 border border-slate-800 p-3">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">
                {firstLabel}
              </div>
              <div className="font-mono-num text-xl font-bold text-white mt-0.5">
                {firstValue}
              </div>
            </div>

            <div className="rounded-xl bg-slate-950 border border-slate-800 p-3">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">
                {secondLabel}
              </div>
              <div className="font-mono-num text-xl font-bold text-white mt-0.5">
                {secondValue}
              </div>
            </div>

            <div className="rounded-xl bg-slate-950 border border-slate-800 p-3">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">
                Score / Best
              </div>
              <div className="font-mono-num text-lg font-bold text-amber-300 mt-0.5">
                {player.score} / {Math.max(bestScore, player.score)}
              </div>
            </div>
          </div>
        )}

        {/* Modal Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6">
          {isPaused ? (
            <button
              type="button"
              onClick={onResume}
              className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-sm cursor-pointer whitespace-nowrap"
            >
              Resume Battle
            </button>
          ) : (
            <button
              type="button"
              data-start="true"
              onClick={onRestart}
              className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-sm cursor-pointer whitespace-nowrap"
            >
              Play Again
            </button>
          )}

          {isPaused && (
            <button
              type="button"
              onClick={onRestart}
              className="w-full sm:w-auto px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm border border-slate-600 cursor-pointer whitespace-nowrap"
            >
              Restart
            </button>
          )}

          <button
            type="button"
            onClick={onReturnTitle}
            className="w-full sm:w-auto px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm border border-slate-700 cursor-pointer whitespace-nowrap"
          >
            Change Fighter
          </button>
        </div>
      </div>
    </div>
  );
};
