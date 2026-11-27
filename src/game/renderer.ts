import { STADIUM_THEMES } from './fighters';
import {
  getBossPixelCanvas,
  getFighterPixelCanvas,
  getWildEnemyPixelCanvas,
} from './pixelSprites';
import { GRID_COLS, GRID_ROWS, TILE_SIZE } from './rules';
import {
  ArenaState,
  Bomb,
  BossEntity,
  FighterEntity,
  PowerupItem,
  StadiumTheme,
  WildEnemy,
} from './types';

export const CANVAS_WIDTH = GRID_COLS * TILE_SIZE; // 720
export const CANVAS_HEIGHT = GRID_ROWS * TILE_SIZE; // 624

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

const MAX_PARTICLES = 220;

export class ArenaRenderer {
  private particles: Particle[] = [];
  private particleCursor = 0;
  private floorCache: HTMLCanvasElement | null = null;
  private floorCacheTheme: StadiumTheme | null = null;

  constructor() {
    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        life: 0,
        maxLife: 1,
        size: 3,
        color: '#FBBF24',
      });
    }
  }

  private ensureFloorCache(themeId: StadiumTheme): HTMLCanvasElement | null {
    if (this.floorCache && this.floorCacheTheme === themeId) return this.floorCache;
    if (typeof document === 'undefined') return null;

    const theme = STADIUM_THEMES[themeId] ?? STADIUM_THEMES.grove;
    const off = document.createElement('canvas');
    off.width = CANVAS_WIDTH;
    off.height = CANVAS_HEIGHT;
    const octx = off.getContext('2d');
    if (!octx) return null;

    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        const px = x * TILE_SIZE;
        const py = y * TILE_SIZE;
        const checker = (x + y) % 2 === 0;
        octx.fillStyle = checker ? theme.floorA : theme.floorB;
        octx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

        octx.strokeStyle = theme.seamColor;
        octx.lineWidth = 1;
        octx.strokeRect(px + 0.5, py + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);

        // Theme-authentic subtle floor surface motif
        if (themeId === 'forge' && (x * 7 + y * 13) % 5 === 0) {
          octx.strokeStyle = 'rgba(249, 115, 22, 0.22)';
          octx.lineWidth = 1.4;
          octx.beginPath();
          octx.moveTo(px + 8, py + 12);
          octx.lineTo(px + 22, py + 24);
          octx.lineTo(px + 34, py + 18);
          octx.stroke();
        } else if (themeId === 'circuit' && (x + y * 3) % 4 === 0) {
          octx.strokeStyle = 'rgba(250, 204, 21, 0.16)';
          octx.lineWidth = 1.2;
          octx.beginPath();
          octx.moveTo(px + 10, py + 24);
          octx.lineTo(px + 38, py + 24);
          octx.stroke();
          octx.fillStyle = 'rgba(250, 204, 21, 0.24)';
          octx.beginPath();
          octx.arc(px + 24, py + 24, 2.5, 0, Math.PI * 2);
          octx.fill();
        } else if (themeId === 'sanctum' && (x * 3 + y * 5) % 4 === 0) {
          octx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
          octx.lineWidth = 1.2;
          octx.beginPath();
          octx.arc(px + 24, py + 24, 11, 0.2, Math.PI - 0.2);
          octx.stroke();
        } else if (themeId === 'grove' && (x * 5 + y * 11) % 5 === 0) {
          octx.strokeStyle = 'rgba(74, 222, 128, 0.16)';
          octx.lineWidth = 1.2;
          octx.beginPath();
          octx.moveTo(px + 18, py + 30);
          octx.lineTo(px + 22, py + 21);
          octx.moveTo(px + 24, py + 31);
          octx.lineTo(px + 28, py + 20);
          octx.stroke();
        }
      }
    }

    this.floorCache = off;
    this.floorCacheTheme = themeId;
    return off;
  }

  public spawnBurst(tileX: number, tileY: number, color: string, count: number, speed: number) {
    for (let i = 0; i < count; i++) {
      const p = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % MAX_PARTICLES;
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
      const spd = speed * (0.45 + Math.random() * 0.85);
      p.active = true;
      p.x = tileX * TILE_SIZE;
      p.y = tileY * TILE_SIZE;
      p.vx = Math.cos(angle) * spd * TILE_SIZE * 0.5;
      p.vy = Math.sin(angle) * spd * TILE_SIZE * 0.5;
      p.maxLife = 0.28 + Math.random() * 0.25;
      p.life = p.maxLife;
      p.size = 2.5 + Math.random() * 3.5;
      p.color = color;
    }
  }

  public updateParticles(dt: number) {
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
    }
  }

  public render(ctx: CanvasRenderingContext2D, state: ArenaState, timeSec: number) {
    ctx.save();
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Camera trauma shake
    if (state.cameraTrauma > 0.005) {
      const shake = state.cameraTrauma * state.cameraTrauma * 11;
      const ox = (Math.random() * 2 - 1) * shake;
      const oy = (Math.random() * 2 - 1) * shake;
      ctx.translate(ox, oy);
    }

    // 1. Arena Floor + Reversi Turf + King of the Hill Zone
    this.drawFloorAndZones(ctx, state, timeSec);

    // 2. Lingering Fire Hazards
    for (const h of state.hazards) {
      const alpha = Math.min(1, h.timer / 0.5) * 0.65;
      ctx.fillStyle = `rgba(249, 115, 22, ${alpha})`;
      ctx.beginPath();
      ctx.arc((h.gx + 0.5) * TILE_SIZE, (h.gy + 0.5) * TILE_SIZE, TILE_SIZE * 0.34, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Boss Meteor & Inferno Cross Floor Telegraph Sigils
    for (const sig of state.bossSigils) {
      const progress = 1 - Math.max(0, sig.windup) / sig.maxWindup;
      const cx = (sig.gx + 0.5) * TILE_SIZE;
      const cy = (sig.gy + 0.5) * TILE_SIZE;
      ctx.save();
      if (sig.sigilType === 'cross') {
        const px = sig.gx * TILE_SIZE;
        const py = sig.gy * TILE_SIZE;
        ctx.fillStyle = `rgba(239, 68, 68, ${0.18 + progress * 0.28})`;
        ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        ctx.strokeStyle = '#FB923C';
        ctx.lineWidth = 2.2;
        ctx.strokeRect(px + 3, py + 3, TILE_SIZE - 6, TILE_SIZE - 6);
        // Inner warning cross
        ctx.strokeStyle = '#FEF08A';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx - 8 * progress, cy - 8 * progress);
        ctx.lineTo(cx + 8 * progress, cy + 8 * progress);
        ctx.moveTo(cx + 8 * progress, cy - 8 * progress);
        ctx.lineTo(cx - 8 * progress, cy + 8 * progress);
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.24)';
        ctx.strokeStyle = '#FB923C';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, cy, TILE_SIZE * 0.44, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx, cy, TILE_SIZE * 0.44 * progress, 0, Math.PI * 2);
        ctx.strokeStyle = '#FEF08A';
        ctx.stroke();
      }
      ctx.restore();
    }

    // 4. Ghost Curse Sigils (telegraphed warning rings)
    for (const sig of state.ghostSigils) {
      const progress = 1 - sig.windup / sig.maxWindup;
      const cx = (sig.gx + 0.5) * TILE_SIZE;
      const cy = (sig.gy + 0.5) * TILE_SIZE;
      ctx.save();
      ctx.strokeStyle = '#C084FC';
      ctx.lineWidth = 2.5;
      ctx.fillStyle = 'rgba(168, 85, 247, 0.18)';
      ctx.beginPath();
      ctx.arc(cx, cy, TILE_SIZE * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, TILE_SIZE * 0.42 * progress, 0, Math.PI * 2);
      ctx.strokeStyle = '#F0ABFC';
      ctx.stroke();
      ctx.restore();
    }

    // 5. Theme-Matched Walls & Destructible Crates
    this.drawBlocks(ctx, state);

    // 6. Powerups & Mega Shards & Skull Curses
    for (const item of state.powerups) {
      this.drawPowerup(ctx, item, timeSec);
    }

    // 7. Bombs (grounded first, then thrown airborne)
    for (const bomb of state.bombs) {
      if (!bomb.isThrown) this.drawBomb(ctx, bomb, timeSec);
    }

    // 8. Explosions
    this.drawExplosions(ctx, state);

    // 9. Vine Snare Effects
    for (const v of state.vines) {
      ctx.save();
      ctx.strokeStyle = '#4ADE80';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(v.x1 * TILE_SIZE, v.y1 * TILE_SIZE);
      ctx.lineTo(v.x2 * TILE_SIZE, v.y2 * TILE_SIZE);
      ctx.stroke();
      ctx.restore();
    }

    // 10. Boss Entity (2x2 Magma Titan)
    if (state.boss && (state.boss.alive || state.boss.koTimer > 0)) {
      this.drawBoss(ctx, state.boss, timeSec);
    }

    // 11. Wild Survival Wave Enemies
    for (const enemy of state.wildEnemies) {
      if (enemy.alive || enemy.koTimer > 0) {
        this.drawWildEnemy(ctx, enemy, timeSec);
      }
    }

    // 12. Living Fighters (sorted by Y for clean 2.5D overlap)
    const sortedFighters = [...state.fighters].sort((a, b) => a.y - b.y);
    for (const f of sortedFighters) {
      if (f.alive || f.koTimer > 0) {
        this.drawPokemonFighter(ctx, f, state, timeSec);
      }
    }

    // Airborne thrown bombs above fighters
    for (const bomb of state.bombs) {
      if (bomb.isThrown) this.drawBomb(ctx, bomb, timeSec);
    }

    // 13. Ghost Mode Spirits orbiting outer arena
    for (const f of state.fighters) {
      if (f.isGhost && !f.alive && f.koTimer <= 0) {
        this.drawGhostSpirit(ctx, f, timeSec);
      }
    }

    // 14. Pooled Particles
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      const a = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 15. Floating Combat Callouts
    ctx.textAlign = 'center';
    ctx.font = '700 12px "Outfit", sans-serif';
    for (const ft of state.floatingTexts) {
      const alpha = Math.min(1, ft.timer / 0.35);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.strokeText(ft.text, ft.x * TILE_SIZE, ft.y * TILE_SIZE);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x * TILE_SIZE, ft.y * TILE_SIZE);
      ctx.restore();
    }

    // 16. Survival Wave Banner inside canvas top-center
    if (state.mode === 'survival_wave' && state.waveBannerTimer > 0) {
      const alpha = Math.min(1, state.waveBannerTimer / 0.45);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.strokeStyle = '#4ADE80';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(CANVAS_WIDTH / 2 - 110, 70, 220, 40, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 18px "Outfit", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`WAVE ${state.waveNumber} / ${state.maxWaves}`, CANVAS_WIDTH / 2, 91);
      ctx.restore();
    }

    ctx.restore();
  }

  private drawFloorAndZones(ctx: CanvasRenderingContext2D, state: ArenaState, timeSec: number) {
    const cache = this.ensureFloorCache(state.stadiumTheme);
    if (cache) {
      ctx.drawImage(cache, 0, 0);
    } else {
      ctx.fillStyle = '#183228';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }

    if (state.mode === 'reversi') {
      for (let y = 0; y < state.rows; y++) {
        for (let x = 0; x < state.cols; x++) {
          const ownerSlot = state.turf[y][x];
          if (ownerSlot !== null && state.fighters[ownerSlot]) {
            const owner = state.fighters[ownerSlot];
            const px = x * TILE_SIZE;
            const py = y * TILE_SIZE;
            ctx.fillStyle = owner.spec.turfColor;
            ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
            ctx.strokeStyle = owner.spec.primaryColor;
            ctx.lineWidth = 1.5;
            ctx.strokeRect(px + 3, py + 3, TILE_SIZE - 6, TILE_SIZE - 6);
          }
        }
      }
    }

    if (state.mode === 'king_of_hill' && state.hillZone) {
      const hz = state.hillZone;
      const zx = hz.minX * TILE_SIZE;
      const zy = hz.minY * TILE_SIZE;
      const zw = (hz.maxX - hz.minX + 1) * TILE_SIZE;
      const zh = (hz.maxY - hz.minY + 1) * TILE_SIZE;
      const pulse = 0.55 + Math.sin(timeSec * 5) * 0.2;

      let stroke = '#38BDF8';
      let fill = 'rgba(56, 189, 248, 0.14)';
      if (hz.contested) {
        stroke = '#F43F5E';
        fill = `rgba(244, 63, 94, ${0.14 + pulse * 0.12})`;
      } else if (hz.holderSlot !== null && state.fighters[hz.holderSlot]) {
        const holder = state.fighters[hz.holderSlot];
        stroke = holder.spec.primaryColor;
        fill = holder.spec.turfColor;
      }

      ctx.save();
      ctx.fillStyle = fill;
      ctx.fillRect(zx + 2, zy + 2, zw - 4, zh - 4);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 5]);
      ctx.strokeRect(zx + 3, zy + 3, zw - 6, zh - 6);
      ctx.setLineDash([]);

      ctx.fillStyle = '#FFFFFF';
      ctx.globalAlpha = 0.72;
      ctx.font = '800 11px "Outfit", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        hz.contested ? 'CONTESTED' : hz.holderSlot !== null ? 'HOLDING ZONE' : 'ENERGY ZONE',
        zx + zw / 2,
        zy + 16
      );
      ctx.restore();
    }
  }

  private drawBlocks(ctx: CanvasRenderingContext2D, state: ArenaState) {
    const theme = STADIUM_THEMES[state.stadiumTheme] ?? STADIUM_THEMES.grove;

    for (let y = 0; y < state.rows; y++) {
      for (let x = 0; x < state.cols; x++) {
        const tile = state.grid[y][x];
        if (tile === 'empty') continue;
        const px = x * TILE_SIZE;
        const py = y * TILE_SIZE;

        if (tile === 'wall' || tile === 'sudden_wall') {
          const isSudden = tile === 'sudden_wall';
          ctx.fillStyle = isSudden ? '#450A0A' : theme.wallDark;
          ctx.fillRect(px + 1, py + 1, TILE_SIZE - 2, TILE_SIZE - 2);
          ctx.fillStyle = isSudden ? '#991B1B' : theme.wallMid;
          ctx.fillRect(px + 3, py + 3, TILE_SIZE - 6, TILE_SIZE - 10);
          ctx.fillStyle = isSudden ? '#DC2626' : theme.wallTop;
          ctx.fillRect(px + 5, py + 5, TILE_SIZE - 10, 8);
          ctx.fillStyle = isSudden ? '#FCA5A5' : theme.wallRivet;
          ctx.fillRect(px + 7, py + 7, 3, 3);
          ctx.fillRect(px + TILE_SIZE - 10, py + 7, 3, 3);
        } else if (tile === 'crate') {
          ctx.fillStyle = theme.crateDark;
          ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          ctx.fillStyle = theme.crateMid;
          ctx.fillRect(px + 4, py + 4, TILE_SIZE - 8, TILE_SIZE - 10);
          ctx.fillStyle = theme.crateBand;
          ctx.fillRect(px + 4, py + TILE_SIZE / 2 - 3, TILE_SIZE - 8, 5);
          ctx.fillStyle = theme.crateClasp;
          ctx.strokeStyle = theme.crateBand;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(px + TILE_SIZE / 2, py + TILE_SIZE / 2 - 1, 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
    }
  }

  private drawPowerup(ctx: CanvasRenderingContext2D, item: PowerupItem, timeSec: number) {
    const cx = (item.gx + 0.5) * TILE_SIZE;
    const bob = Math.sin(timeSec * 4.5 + item.id) * 2.5;
    const cy = (item.gy + 0.5) * TILE_SIZE + bob;

    const palette: Record<PowerupItem['type'], { bg: string; rim: string; label: string }> = {
      bomb_up: { bg: '#1D4ED8', rim: '#93C5FD', label: '+B' },
      fire_up: { bg: '#EA580C', rim: '#FDE047', label: '+F' },
      speed_up: { bg: '#0284C7', rim: '#67E8F9', label: '⚡' },
      kick: { bg: '#4D7C0F', rim: '#BEF264', label: 'K' },
      throw: { bg: '#BE185D', rim: '#F9A8D4', label: 'T' },
      shield: { bg: '#0E7490', rim: '#A5F3FC', label: 'S' },
      mega_shard: { bg: '#CA8A04', rim: '#FEF08A', label: '★' },
      heal_berry: { bg: '#15803D', rim: '#86EFAC', label: '+♥' },
      curse: { bg: '#7F1D1D', rim: '#FCA5A5', label: '☠' },
    };

    const style = palette[item.type];
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(cx, (item.gy + 0.82) * TILE_SIZE, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (item.type === 'mega_shard') {
      // Glowing Mega Keystone diamond
      ctx.fillStyle = style.bg;
      ctx.strokeStyle = style.rim;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 16);
      ctx.lineTo(cx + 15, cy);
      ctx.lineTo(cx, cy + 16);
      ctx.lineTo(cx - 15, cy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = style.bg;
      ctx.strokeStyle = style.rim;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(cx - 14, cy - 14, 28, 28, 7);
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 13px "Outfit", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(style.label, cx, cy + 1);
    ctx.restore();
  }

  private drawBomb(ctx: CanvasRenderingContext2D, bomb: Bomb, timeSec: number) {
    const urgency = 1 - Math.max(0, bomb.fuse) / bomb.maxFuse;
    const pulse = 1 + Math.sin(timeSec * (10 + urgency * 18)) * (0.06 + urgency * 0.08);
    const arcLift = bomb.isThrown ? Math.sin(bomb.throwProgress * Math.PI) * 32 : 0;
    const cx = bomb.x * TILE_SIZE;
    const cy = bomb.y * TILE_SIZE - arcLift;

    ctx.save();
    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath();
    ctx.ellipse(bomb.x * TILE_SIZE, bomb.y * TILE_SIZE + 14, 14, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(cx, cy);
    ctx.scale(pulse, pulse);

    // Mega Bomb golden outer aura
    if (bomb.isMega) {
      ctx.strokeStyle = '#FDE047';
      ctx.fillStyle = 'rgba(253, 224, 71, 0.22)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    const topColors: Record<Bomb['element'], string> = {
      fire: '#EF4444',
      electric: '#EAB308',
      water: '#0EA5E9',
      grass: '#22C55E',
    };

    ctx.fillStyle = topColors[bomb.element];
    ctx.beginPath();
    ctx.arc(0, 0, 15, Math.PI, 0);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-15, 0);
    ctx.lineTo(15, 0);
    ctx.stroke();

    ctx.fillStyle =
      bomb.isMega
        ? '#FDE047'
        : urgency > 0.72 && Math.floor(timeSec * 16) % 2 === 0
        ? '#FEF08A'
        : '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(4, -15, 3 + urgency * 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawExplosions(ctx: CanvasRenderingContext2D, state: ArenaState) {
    const colors: Record<Bomb['element'], { outer: string; inner: string }> = {
      fire: { outer: '#EA580C', inner: '#FEF08A' },
      electric: { outer: '#EAB308', inner: '#E0F2FE' },
      water: { outer: '#0284C7', inner: '#BAE6FD' },
      grass: { outer: '#16A34A', inner: '#DCFCE7' },
    };

    for (const exp of state.explosions) {
      const ratio = Math.max(0, exp.timer / exp.maxTimer);
      const cx = (exp.gx + 0.5) * TILE_SIZE;
      const cy = (exp.gy + 0.5) * TILE_SIZE;
      const c = colors[exp.element];
      const pad = (1 - ratio) * 7;

      ctx.save();
      ctx.globalAlpha = Math.min(1, ratio * 1.4);
      ctx.fillStyle = c.outer;
      ctx.beginPath();
      ctx.roundRect(
        cx - TILE_SIZE * 0.46 + pad,
        cy - TILE_SIZE * 0.46 + pad,
        TILE_SIZE * 0.92 - pad * 2,
        TILE_SIZE * 0.92 - pad * 2,
        8
      );
      ctx.fill();

      ctx.fillStyle = c.inner;
      ctx.beginPath();
      ctx.roundRect(
        cx - TILE_SIZE * 0.26 + pad * 0.5,
        cy - TILE_SIZE * 0.26 + pad * 0.5,
        TILE_SIZE * 0.52 - pad,
        TILE_SIZE * 0.52 - pad,
        5
      );
      ctx.fill();
      ctx.restore();
    }
  }

  private drawBoss(ctx: CanvasRenderingContext2D, boss: BossEntity, timeSec: number) {
    const cx = boss.x * TILE_SIZE;
    const cy = boss.y * TILE_SIZE + Math.sin(timeSec * 3.5) * 2.5;
    const strideFrame: 0 | 1 = Math.floor(timeSec * 4) % 2 === 0 ? 0 : 1;

    ctx.save();
    if (!boss.alive && boss.koTimer > 0) {
      const k = boss.koTimer / 0.7;
      ctx.globalAlpha = k;
      ctx.translate(cx, cy);
      ctx.scale(k, k);
      ctx.translate(-cx, -cy);
    }

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
    ctx.beginPath();
    ctx.ellipse(boss.x * TILE_SIZE, boss.y * TILE_SIZE + 34, 38, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // Active attack windup telegraph ring
    if (boss.activeAttack && boss.windupTimer > 0) {
      const pct = 1 - boss.windupTimer / boss.maxWindup;
      ctx.strokeStyle = boss.activeAttack === 'shockwave' ? '#FB923C' : '#FACC15';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 48 + (1 - pct) * 24, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Phase 2 molten fury aura
    if (boss.phase === 2 && boss.alive) {
      ctx.strokeStyle = 'rgba(249, 115, 22, 0.75)';
      ctx.fillStyle = 'rgba(239, 68, 68, 0.18)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 44 + Math.sin(timeSec * 9) * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    const bossSprite = getBossPixelCanvas(boss.phase, strideFrame, boss.hitFlashTimer > 0);
    if (bossSprite) {
      ctx.imageSmoothingEnabled = false;
      const drawSize = 78;
      ctx.drawImage(bossSprite, cx - drawSize / 2, cy - drawSize / 2, drawSize, drawSize);
    }

    ctx.restore();
  }

  private drawWildEnemy(ctx: CanvasRenderingContext2D, e: WildEnemy, timeSec: number) {
    const cx = e.x * TILE_SIZE;
    const bob = e.alive ? Math.abs(Math.sin(e.walkPhase)) * 2.5 : 0;
    const cy = e.y * TILE_SIZE - bob;
    const strideFrame: 0 | 1 = e.alive && Math.sin(e.walkPhase) >= 0 ? 0 : 1;

    // Dasher aim telegraph laser line
    if (e.archetype === 'dasher' && e.telegraphTimer > 0 && e.dashDir && e.alive) {
      const dx = e.dashDir === 'right' ? 1 : e.dashDir === 'left' ? -1 : 0;
      const dy = e.dashDir === 'down' ? 1 : e.dashDir === 'up' ? -1 : 0;
      ctx.save();
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.85)';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + dx * TILE_SIZE * 3.4, cy + dy * TILE_SIZE * 3.4);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    if (!e.alive && e.koTimer > 0) {
      const k = e.koTimer / 0.4;
      ctx.globalAlpha = k;
      ctx.translate(cx, cy);
      ctx.scale(k, k);
      ctx.translate(-cx, -cy);
    }

    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath();
    ctx.ellipse(cx, e.y * TILE_SIZE + 14, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    const sprite = getWildEnemyPixelCanvas(e.archetype, e.facing, strideFrame, e.hitFlashTimer > 0);
    if (sprite) {
      ctx.imageSmoothingEnabled = false;
      const drawSize = 38;
      ctx.drawImage(sprite, cx - drawSize / 2, cy - drawSize / 2, drawSize, drawSize);
    }

    ctx.restore();

    if (e.alive && e.maxHp > 1) {
      const barY = e.y * TILE_SIZE - 25;
      for (let i = 0; i < e.maxHp; i++) {
        const px = cx - ((e.maxHp - 1) * 7) / 2 + i * 7;
        ctx.fillStyle = i < e.hp ? '#FB7185' : 'rgba(15,23,42,0.8)';
        ctx.beginPath();
        ctx.arc(px, barY, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  private drawPokemonFighter(
    ctx: CanvasRenderingContext2D,
    f: FighterEntity,
    state: ArenaState,
    timeSec: number
  ) {
    const cx = f.x * TILE_SIZE;
    const isMega = f.megaTimer > 0;
    const bob = f.alive ? Math.abs(Math.sin(f.walkPhase)) * 3.0 : 0;
    const cy = f.y * TILE_SIZE - bob - (isMega ? 3 : 0);
    const strideFrame: 0 | 1 = f.alive && Math.sin(f.walkPhase) >= 0 ? 0 : 1;

    ctx.save();
    if (f.invulnTimer > 0 && Math.floor(timeSec * 18) % 2 === 0 && f.alive) {
      ctx.globalAlpha = 0.45;
    }

    if (!f.alive && f.koTimer > 0) {
      const k = f.koTimer / 0.45;
      ctx.globalAlpha = k;
      ctx.translate(cx, cy);
      ctx.rotate((1 - k) * 1.4);
      ctx.scale(k, k);
      ctx.translate(-cx, -cy);
    }

    // Ground shadow + player/ally ring
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(cx, f.y * TILE_SIZE + 15, isMega ? 18 : 15, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    if (f.isPlayer && f.alive) {
      ctx.strokeStyle = isMega ? '#FDE047' : '#FACC15';
      ctx.lineWidth = isMega ? 3 : 2;
      ctx.beginPath();
      ctx.ellipse(cx, f.y * TILE_SIZE + 15, isMega ? 21 : 18, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (state.mode === 'boss_raid' && f.isAlly && f.alive) {
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(cx, f.y * TILE_SIZE + 15, 17, 7, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Mega Evolution golden/elemental pulsing aura
    if (isMega && f.alive) {
      const megaPulse = 25 + Math.sin(timeSec * 10) * 2.5;
      ctx.strokeStyle = '#FDE047';
      ctx.fillStyle = f.spec.glowColor;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(cx, cy, megaPulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Orbiting Mega Sparkles
      ctx.fillStyle = '#FEF08A';
      for (let i = 0; i < 4; i++) {
        const a = timeSec * 4.2 + (i * Math.PI) / 2;
        ctx.fillRect(
          cx + Math.cos(a) * (megaPulse + 2) - 1.5,
          cy + Math.sin(a) * (megaPulse + 2) - 1.5,
          3,
          3
        );
      }
    }

    ctx.translate(cx, cy);
    ctx.scale(f.squashX, f.squashY);

    const sprite = getFighterPixelCanvas(
      f.spec.id,
      isMega,
      f.facing,
      strideFrame,
      f.hitFlashTimer > 0
    );
    if (sprite) {
      ctx.imageSmoothingEnabled = false;
      const drawSize = isMega ? 50 : 40;
      ctx.drawImage(sprite, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
    }

    // Shield Barrier (Protect)
    if (f.shieldTimer > 0) {
      ctx.strokeStyle = '#67E8F9';
      ctx.fillStyle = 'rgba(103, 232, 249, 0.22)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, isMega ? 25 : 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Stun / Curse overhead ring
    if (f.stunTimer > 0 || f.curse) {
      const spin = timeSec * 6;
      ctx.fillStyle = f.curse ? '#C084FC' : '#FACC15';
      for (let i = 0; i < 3; i++) {
        const a = spin + (i * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 12, -24 + Math.sin(a) * 3, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();

    // Mini overhead HP pips
    if (f.alive) {
      const barY = f.y * TILE_SIZE - (isMega ? 34 : 29);
      for (let i = 0; i < f.maxHp; i++) {
        const px = cx - ((f.maxHp - 1) * 7) / 2 + i * 7;
        ctx.fillStyle =
          i < f.hp
            ? f.isPlayer || f.isAlly
              ? '#4ADE80'
              : '#F87171'
            : 'rgba(15, 23, 42, 0.75)';
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(px, barY, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
  }

  private drawGhostSpirit(ctx: CanvasRenderingContext2D, f: FighterEntity, timeSec: number) {
    const rx = CANVAS_WIDTH * 0.46;
    const ry = CANVAS_HEIGHT * 0.44;
    const gx = CANVAS_WIDTH / 2 + Math.cos(f.ghostAngle) * rx;
    const gy = CANVAS_HEIGHT / 2 + Math.sin(f.ghostAngle) * ry + Math.sin(timeSec * 4) * 5;

    ctx.save();
    ctx.globalAlpha = 0.78;
    ctx.fillStyle = 'rgba(168, 85, 247, 0.35)';
    ctx.beginPath();
    ctx.arc(gx, gy, 19, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#581C87';
    ctx.strokeStyle = '#E9D5FF';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(gx, gy, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(gx - 4, gy - 1, 2.5, 0, Math.PI * 2);
    ctx.arc(gx + 4, gy - 1, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
