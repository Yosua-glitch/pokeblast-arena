import { useCallback, useEffect, useRef, useState } from 'react';
import { GameHud } from './components/GameHud';
import { StatusModal } from './components/StatusModal';
import { TitleScreen } from './components/TitleScreen';
import { sound } from './game/audio';
import { FIGHTERS, MODE_SPECS } from './game/fighters';
import { ArenaRenderer, CANVAS_HEIGHT, CANVAS_WIDTH } from './game/renderer';
import {
  ButtonInputKey,
  InputState,
  createArenaState,
  createHudSnapshot,
  stepArena,
} from './game/rules';
import {
  ArenaState,
  Difficulty,
  FighterId,
  GameMode,
  GameState,
  HudSnapshot,
  StadiumTheme,
} from './game/types';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('title');
  const [selectedFighter, setSelectedFighter] = useState<FighterId>('pyrofox');
  const [mode, setMode] = useState<GameMode>('boss_raid');
  const [stadiumTheme, setStadiumTheme] = useState<StadiumTheme>('forge');
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');
  const [muted, setMuted] = useState(false);
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('pokeblast_best_score') || '0');
    } catch {
      return 0;
    }
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const arenaRef = useRef<ArenaState | null>(null);
  const rendererRef = useRef<ArenaRenderer | null>(null);
  const gameStateRef = useRef<GameState>('title');
  const heldKeysRef = useRef<Set<string>>(new Set());
  const touchInputRef = useRef<InputState>({
    up: false,
    down: false,
    left: false,
    right: false,
    placeBomb: false,
    useSkill: false,
    actionThrowKick: false,
    megaEvolve: false,
    moveX: 0,
    moveY: 0,
  });
  const pendingEdgeRef = useRef({
    placeBomb: false,
    useSkill: false,
    actionThrowKick: false,
    megaEvolve: false,
  });

  const syncBodyState = useCallback((next: GameState) => {
    gameStateRef.current = next;
    document.body.dataset.state = next;
    setGameState(next);
  }, []);

  const handleSelectFighter = useCallback((id: FighterId) => {
    setSelectedFighter(id);
  }, []);

  const handleSelectMode = useCallback((nextMode: GameMode) => {
    setMode(nextMode);
    const defaultTheme = MODE_SPECS.find((m) => m.id === nextMode)?.defaultStadium;
    if (defaultTheme) setStadiumTheme(defaultTheme);
  }, []);

  const startMatch = useCallback(
    (
      fighterId: FighterId,
      matchMode: GameMode,
      matchDiff: Difficulty,
      theme: StadiumTheme
    ) => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      heldKeysRef.current.clear();
      pendingEdgeRef.current = {
        placeBomb: false,
        useSkill: false,
        actionThrowKick: false,
        megaEvolve: false,
      };
      const nextArena = createArenaState(fighterId, matchMode, matchDiff, Date.now(), theme);
      arenaRef.current = nextArena;
      if (!rendererRef.current) {
        rendererRef.current = new ArenaRenderer();
      }
      setHud(createHudSnapshot(nextArena));
      syncBodyState('playing');
      canvasRef.current?.focus();
    },
    [syncBodyState]
  );

  const handleStartFromTitle = useCallback(() => {
    startMatch(selectedFighter, mode, difficulty, stadiumTheme);
  }, [difficulty, mode, selectedFighter, stadiumTheme, startMatch]);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      sound.setMuted(next);
      return next;
    });
  }, []);

  const handlePause = useCallback(() => {
    if (gameStateRef.current === 'playing') {
      heldKeysRef.current.clear();
      syncBodyState('paused');
    } else if (gameStateRef.current === 'paused') {
      syncBodyState('playing');
    }
  }, [syncBodyState]);

  const handleReturnTitle = useCallback(() => {
    heldKeysRef.current.clear();
    syncBodyState('title');
  }, [syncBodyState]);

  const handleJoystick = useCallback((x: number, y: number) => {
    touchInputRef.current.moveX = x;
    touchInputRef.current.moveY = y;
  }, []);

  const handleTouchInput = useCallback((key: ButtonInputKey, active: boolean) => {
    touchInputRef.current[key] = active;
    if (
      active &&
      (key === 'placeBomb' ||
        key === 'useSkill' ||
        key === 'actionThrowKick' ||
        key === 'megaEvolve')
    ) {
      pendingEdgeRef.current[key] = true;
    }
  }, []);

  // Support ?autostart=1 and ?mode=... for immediate entry into playing state
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paramMode = params.get('mode') as GameMode | null;
    const validMode = MODE_SPECS.find((m) => m.id === paramMode)?.id;
    const initMode = validMode ?? mode;
    const initTheme =
      (validMode ? MODE_SPECS.find((m) => m.id === validMode)?.defaultStadium : undefined) ??
      stadiumTheme;
    if (validMode) {
      setMode(validMode);
      setStadiumTheme(initTheme);
    }
    if (params.get('autostart') === '1') {
      startMatch(selectedFighter, initMode, difficulty, initTheme);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Unified Window Keyboard & Focus Hygiene Listeners
  useEffect(() => {
    document.body.dataset.state = gameStateRef.current;

    const onKeyDown = (e: KeyboardEvent) => {
      const state = gameStateRef.current;

      if (state === 'title') {
        if (e.code === 'Enter') {
          const active = document.activeElement;
          if (!(active instanceof HTMLButtonElement) || active.dataset.start === 'true') {
            e.preventDefault();
            startMatch(selectedFighter, mode, difficulty, stadiumTheme);
          }
        }
        return;
      }

      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (state === 'playing' || state === 'paused') {
          e.preventDefault();
          handlePause();
          return;
        }
      }

      if (e.code === 'KeyM') {
        e.preventDefault();
        handleToggleMute();
        return;
      }

      if (e.code === 'KeyR' && (state === 'playing' || state === 'paused' || state === 'gameover')) {
        e.preventDefault();
        startMatch(selectedFighter, mode, difficulty, stadiumTheme);
        return;
      }

      if (state !== 'playing') return;

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }

      if (!e.repeat) {
        if (e.code === 'Space') pendingEdgeRef.current.placeBomb = true;
        if (e.code === 'KeyE') pendingEdgeRef.current.useSkill = true;
        if (e.code === 'KeyQ') pendingEdgeRef.current.actionThrowKick = true;
        if (e.code === 'KeyF') pendingEdgeRef.current.megaEvolve = true;
      }

      heldKeysRef.current.add(e.code);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      heldKeysRef.current.delete(e.code);
    };

    const clearHeld = () => {
      heldKeysRef.current.clear();
      touchInputRef.current = {
        up: false,
        down: false,
        left: false,
        right: false,
        placeBomb: false,
        useSkill: false,
        actionThrowKick: false,
        megaEvolve: false,
        moveX: 0,
        moveY: 0,
      };
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearHeld);
    document.addEventListener('visibilitychange', clearHeld);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearHeld);
      document.removeEventListener('visibilitychange', clearHeld);
    };
  }, [difficulty, handlePause, handleToggleMute, mode, selectedFighter, stadiumTheme, startMatch]);

  // 60 FPS Decoupled Simulation + Canvas Render Loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let hudSyncAccum = 0;
    let renderedFrozenState: GameState | null = null;

    const tick = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);

      const arena = arenaRef.current;
      const renderer = rendererRef.current;
      const canvas = canvasRef.current;
      const curState = gameStateRef.current;

      if (arena && renderer && canvas && curState === 'playing') {
        renderedFrozenState = null;
        const keys = heldKeysRef.current;
        const touch = touchInputRef.current;
        const input: InputState = {
          up: keys.has('KeyW') || keys.has('ArrowUp') || touch.up,
          down: keys.has('KeyS') || keys.has('ArrowDown') || touch.down,
          left: keys.has('KeyA') || keys.has('ArrowLeft') || touch.left,
          right: keys.has('KeyD') || keys.has('ArrowRight') || touch.right,
          placeBomb: pendingEdgeRef.current.placeBomb,
          useSkill: pendingEdgeRef.current.useSkill,
          actionThrowKick: pendingEdgeRef.current.actionThrowKick,
          megaEvolve: pendingEdgeRef.current.megaEvolve,
          moveX: touch.moveX,
          moveY: touch.moveY,
        };
        pendingEdgeRef.current.placeBomb = false;
        pendingEdgeRef.current.useSkill = false;
        pendingEdgeRef.current.actionThrowKick = false;
        pendingEdgeRef.current.megaEvolve = false;

        const events = stepArena(arena, input, dt);
        renderer.updateParticles(dt);

        for (const burst of events.particleBursts) {
          renderer.spawnBurst(burst.x, burst.y, burst.color, burst.count, burst.speed);
        }

        if (events.bombPlaced) sound.playBombPlace();
        if (events.explosion) sound.playExplosion(events.explosion);
        if (events.powerup !== undefined) sound.playPowerup(events.powerup);
        if (events.skill) sound.playSkill(events.skill);
        if (events.megaEvolve) sound.playMegaEvolve();
        if (events.bossAttack) sound.playBossAttack();
        if (events.waveCleared) sound.playWaveClear();
        if (events.kick) sound.playKick();
        if (events.ko) sound.playHit(true);
        else if (events.hit) sound.playHit(false);
        if (events.suddenDeathStart) sound.playSuddenDeathWarning();
        if (events.matchEnd) {
          sound.playVictory(Boolean(events.won));
        }

        if (arena.outcome !== 'none' && arena.outcomeDelay <= 0) {
          const finalSnapshot = createHudSnapshot(arena);
          setHud(finalSnapshot);
          const pScore = finalSnapshot.fighters[0]?.score ?? 0;
          setBestScore((prev) => {
            const nextBest = Math.max(prev, pScore);
            try {
              localStorage.setItem('pokeblast_best_score', String(nextBest));
            } catch {
              // ignore storage errors
            }
            return nextBest;
          });
          syncBodyState('gameover');
        } else {
          hudSyncAccum += dt;
          if (
            hudSyncAccum >= 0.1 ||
            events.matchEnd ||
            events.powerup !== undefined ||
            events.hit ||
            events.ko ||
            events.megaEvolve ||
            events.waveCleared
          ) {
            hudSyncAccum = 0;
            setHud(createHudSnapshot(arena));
          }
        }

        const ctx = canvas.getContext('2d');
        if (ctx) {
          renderer.render(ctx, arena, now / 1000);
        }
      } else if (
        arena &&
        renderer &&
        canvas &&
        (curState === 'paused' || curState === 'gameover') &&
        renderedFrozenState !== curState
      ) {
        renderedFrozenState = curState;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          renderer.render(ctx, arena, now / 1000);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [syncBodyState]);

  return (
    <div className="relative w-screen h-dvh bg-slate-950 overflow-hidden flex items-center justify-center">
      {gameState === 'title' && (
        <TitleScreen
          selectedFighter={selectedFighter}
          onSelectFighter={handleSelectFighter}
          mode={mode}
          onSelectMode={handleSelectMode}
          stadiumTheme={stadiumTheme}
          onSelectStadium={setStadiumTheme}
          difficulty={difficulty}
          onSelectDifficulty={setDifficulty}
          onStart={handleStartFromTitle}
        />
      )}

      {/* Active Arena Viewport */}
      <div
        className={`relative flex items-center justify-center w-full h-full p-2 sm:p-6 land:p-1! ${
          gameState === 'title' ? 'hidden' : 'flex'
        }`}
      >
        <div className="relative flex items-center justify-center rounded-2xl border-2 border-slate-800 bg-slate-900 shadow-2xl overflow-hidden max-w-full max-h-full">
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            tabIndex={0}
            data-testid="arena-canvas"
            aria-label="PokéBlast Arena game board"
            className="block max-w-full max-h-[84dvh] land:max-h-[calc(100dvh-16px)] w-auto h-auto object-contain outline-none"
          />
        </div>
      </div>

      {gameState === 'playing' && hud && (
        <GameHud
          hud={hud}
          muted={muted}
          onToggleMute={handleToggleMute}
          onPause={handlePause}
          onRestart={handleStartFromTitle}
          onTouchInput={handleTouchInput}
          onJoystick={handleJoystick}
        />
      )}

      <StatusModal
        gameState={gameState}
        hud={hud}
        bestScore={bestScore}
        onResume={handlePause}
        onRestart={handleStartFromTitle}
        onReturnTitle={handleReturnTitle}
      />
    </div>
  );
}
