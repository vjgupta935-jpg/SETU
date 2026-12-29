import { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

interface ParticleNode {
  x: number;
  y: number;
  baseVx: number;
  baseVy: number;
  vx: number;
  vy: number;
  radius: number;
  isAmber: boolean;
}

interface PulseWave {
  x: number;
  y: number;
  radius: number;
  alpha: number;
}

interface TrailPoint {
  x: number;
  y: number;
}

export function CursorBackground() {
  const { theme } = useTheme();
  const themeRef = useRef(theme);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const glowOrbRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isCoarsePointer =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(pointer: coarse)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let animId = 0;

    const startX = width * 0.44;
    const startY = height * 0.38;

    const pointer = {
      targetX: startX,
      targetY: startY,
      x: startX,
      y: startY,
      vx: 0,
      vy: 0,
      active: !isCoarsePointer,
      hasMoved: false,
    };

    const TRAIL_LENGTH = 12;
    const trail: TrailPoint[] = Array.from({ length: TRAIL_LENGTH }, () => ({
      x: startX,
      y: startY,
    }));

    const pulses: PulseWave[] = [];
    let nodes: ParticleNode[] = [];

    const createNodes = (w: number, h: number) => {
      const count = w < 768 ? 22 : 44;
      const list: ParticleNode[] = [];
      for (let i = 0; i < count; i += 1) {
        const seedX = ((i * 83 + 29) % 101) / 101;
        const seedY = ((i * 47 + 17) % 97) / 97;
        const angle = (i * 2.13) % (Math.PI * 2);
        const speed = 0.22;
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed;
        list.push({
          x: seedX * w,
          y: seedY * h,
          baseVx: vx,
          baseVy: vy,
          vx,
          vy,
          radius: i % 5 === 0 ? 2.4 : 1.5,
          isAmber: i % 4 === 0,
        });
      }
      return list;
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      nodes = createNodes(width, height);
    };

    resize();

    const updateGlowTransform = (x: number, y: number, active: boolean) => {
      const orb = glowOrbRef.current;
      if (!orb) return;
      orb.style.transform = `translate3d(${(x - 360).toFixed(1)}px, ${(y - 360).toFixed(1)}px, 0)`;
      orb.style.opacity = active ? '1' : '0.45';
    };

    // Batch blueprint grid into 3 concentric alpha bands to minimize canvas draw calls at 60fps+
    const drawRevealedBlueprintGrid = (
      cx: number,
      cy: number,
      amberRgb: string,
      isDark: boolean,
    ) => {
      const radius = 250;
      const cell = 44;
      const startGridX = Math.max(0, Math.floor((cx - radius) / cell) * cell);
      const endGridX = Math.min(width, Math.ceil((cx + radius) / cell) * cell);
      const startGridY = Math.max(0, Math.floor((cy - radius) / cell) * cell);
      const endGridY = Math.min(height, Math.ceil((cy + radius) / cell) * cell);

      const bands = [
        { maxDist: radius * 0.35, alpha: isDark ? 0.2 : 0.22 },
        { maxDist: radius * 0.7, alpha: isDark ? 0.12 : 0.13 },
        { maxDist: radius, alpha: isDark ? 0.055 : 0.065 },
      ];

      ctx.lineWidth = 0.85;

      for (let b = 0; b < bands.length; b += 1) {
        const minDist = b === 0 ? 0 : bands[b - 1].maxDist;
        const maxDist = bands[b].maxDist;
        ctx.strokeStyle = `rgba(${amberRgb}, ${bands[b].alpha})`;
        ctx.beginPath();

        for (let gx = startGridX; gx <= endGridX; gx += cell) {
          const dx = Math.abs(gx - cx);
          if (dx < minDist || dx > maxDist) continue;
          const span = Math.sqrt(Math.max(0, radius * radius - dx * dx));
          ctx.moveTo(gx, Math.max(0, cy - span));
          ctx.lineTo(gx, Math.min(height, cy + span));
        }

        for (let gy = startGridY; gy <= endGridY; gy += cell) {
          const dy = Math.abs(gy - cy);
          if (dy < minDist || dy > maxDist) continue;
          const span = Math.sqrt(Math.max(0, radius * radius - dy * dy));
          ctx.moveTo(Math.max(0, cx - span), gy);
          ctx.lineTo(Math.min(width, cx + span), gy);
        }

        ctx.stroke();
      }
    };

    const draw = (dt: number, stepPhysics: boolean) => {
      const isDark = themeRef.current === 'dark';
      const slateRgb = isDark ? '148, 163, 184' : '51, 65, 85';
      const amberRgb = isDark ? '245, 158, 11' : '180, 83, 9';
      const steelRgb = isDark ? '56, 189, 248' : '3, 105, 161';

      ctx.clearRect(0, 0, width, height);

      if (stepPhysics) {
        const followEase = 1 - Math.pow(0.75, dt);
        const prevX = pointer.x;
        const prevY = pointer.y;
        pointer.x += (pointer.targetX - pointer.x) * followEase;
        pointer.y += (pointer.targetY - pointer.y) * followEase;
        pointer.vx = pointer.x - prevX;
        pointer.vy = pointer.y - prevY;

        updateGlowTransform(pointer.x, pointer.y, pointer.active);

        // Update silky comet trail chain
        const chainEase = 1 - Math.pow(0.48, dt);
        trail[0].x = pointer.x;
        trail[0].y = pointer.y;
        for (let i = 1; i < TRAIL_LENGTH; i += 1) {
          trail[i].x += (trail[i - 1].x - trail[i].x) * chainEase;
          trail[i].y += (trail[i - 1].y - trail[i].y) * chainEase;
        }
      }

      // 1. Cursor-revealed architectural blueprint grid
      if (pointer.active && !isCoarsePointer) {
        drawRevealedBlueprintGrid(pointer.x, pointer.y, amberRgb, isDark);
      }

      const magnetRadius = 250;
      const linkDist = 155;

      // 2. Step drifting constellation + magnetic pull
      if (stepPhysics) {
        const relaxEase = 1 - Math.pow(0.95, dt);
        for (const n of nodes) {
          if (pointer.active && pointer.hasMoved) {
            const dx = pointer.x - n.x;
            const dy = pointer.y - n.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 18 && dist < magnetRadius) {
              const pull = (1 - dist / magnetRadius) * 0.055 * dt;
              n.vx += (dx / dist) * pull;
              n.vy += (dy / dist) * pull;
            }
          }

          n.vx += (n.baseVx - n.vx) * relaxEase;
          n.vy += (n.baseVy - n.vy) * relaxEase;
          n.x += n.vx * dt;
          n.y += n.vy * dt;

          if (n.x < 0) n.x = width;
          if (n.x > width) n.x = 0;
          if (n.y < 0) n.y = height;
          if (n.y > height) n.y = 0;
        }
      }

      // 3. Draw ambient network edges (single batched path for soft background connections)
      ctx.strokeStyle = `rgba(${slateRgb}, ${isDark ? 0.1 : 0.11})`;
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          if (dx * dx + dy * dy < linkDist * linkDist) {
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
          }
        }
      }
      ctx.stroke();

      // 4. Draw cursor magnetic filaments
      if (pointer.active) {
        for (const a of nodes) {
          const pd = Math.hypot(a.x - pointer.x, a.y - pointer.y);
          if (pd < magnetRadius) {
            const strength = 1 - pd / magnetRadius;
            const filamentAlpha = strength * (isDark ? 0.5 : 0.45);
            ctx.strokeStyle = a.isAmber
              ? `rgba(${amberRgb}, ${filamentAlpha.toFixed(3)})`
              : `rgba(${steelRgb}, ${(filamentAlpha * 0.9).toFixed(3)})`;
            ctx.lineWidth = 0.8 + strength * 1.1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }

      // 5. Draw nodes with proximity brightness boost
      for (const n of nodes) {
        const pd = pointer.active ? Math.hypot(n.x - pointer.x, n.y - pointer.y) : magnetRadius;
        const boost = pd < magnetRadius ? 1 - pd / magnetRadius : 0;
        const alpha = (isDark ? 0.34 : 0.32) + boost * 0.58;
        ctx.fillStyle = n.isAmber
          ? `rgba(${amberRgb}, ${alpha.toFixed(3)})`
          : `rgba(${slateRgb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius + boost * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // 6. Draw smooth silky tapered cursor ribbon trail
      if (pointer.active && !isCoarsePointer && pointer.hasMoved) {
        const speed = Math.hypot(pointer.vx, pointer.vy);
        const tailSpan = Math.hypot(
          trail[0].x - trail[TRAIL_LENGTH - 1].x,
          trail[0].y - trail[TRAIL_LENGTH - 1].y,
        );
        if (tailSpan > 2 || speed > 0.25) {
          for (let i = 0; i < TRAIL_LENGTH - 1; i += 1) {
            const p0 = trail[i];
            const p1 = trail[i + 1];
            const t = 1 - i / (TRAIL_LENGTH - 1);
            ctx.strokeStyle =
              i < TRAIL_LENGTH * 0.55
                ? `rgba(${amberRgb}, ${(t * (isDark ? 0.52 : 0.46)).toFixed(3)})`
                : `rgba(${steelRgb}, ${(t * (isDark ? 0.4 : 0.36)).toFixed(3)})`;
            ctx.lineWidth = Math.max(0.6, t * 3.2);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
        }
      }

      // 7. Draw click shockwave ripples (primary amber wave + crisp secondary steel ring)
      for (let i = pulses.length - 1; i >= 0; i -= 1) {
        const p = pulses[i];
        ctx.strokeStyle = `rgba(${amberRgb}, ${p.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.stroke();

        if (p.radius > 16) {
          ctx.strokeStyle = `rgba(${steelRgb}, ${(p.alpha * 0.6).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * 0.65, 0, Math.PI * 2);
          ctx.stroke();
        }

        if (stepPhysics) {
          p.radius += 4.6 * dt;
          p.alpha *= Math.pow(0.92, dt);
          if (p.alpha < 0.02) {
            pulses.splice(i, 1);
          }
        }
      }

      // 8. Draw precision dual-ring crosshair reticle
      if (pointer.active && !isCoarsePointer) {
        const speedBoost = Math.min(8, Math.hypot(pointer.vx, pointer.vy) * 0.45);
        const innerR = 14 + speedBoost * 0.35;
        const outerR = 26 + speedBoost * 0.7;

        ctx.strokeStyle = `rgba(${amberRgb}, ${isDark ? 0.58 : 0.54})`;
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, innerR, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(${slateRgb}, ${isDark ? 0.3 : 0.32})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, outerR, 0, Math.PI * 2);
        ctx.stroke();

        // Subtle calibrated axis ticks on outer reticle
        ctx.strokeStyle = `rgba(${amberRgb}, ${isDark ? 0.45 : 0.42})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pointer.x - outerR - 4, pointer.y);
        ctx.lineTo(pointer.x - outerR + 3, pointer.y);
        ctx.moveTo(pointer.x + outerR - 3, pointer.y);
        ctx.lineTo(pointer.x + outerR + 4, pointer.y);
        ctx.moveTo(pointer.x, pointer.y - outerR - 4);
        ctx.lineTo(pointer.x, pointer.y - outerR + 3);
        ctx.moveTo(pointer.x, pointer.y + outerR - 3);
        ctx.lineTo(pointer.x, pointer.y + outerR + 4);
        ctx.stroke();

        ctx.fillStyle = `rgba(${amberRgb}, ${isDark ? 0.96 : 0.9})`;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    let prevNow = performance.now();
    let lastActivityNow = prevNow;
    let lastAmbientDrawNow = prevNow;

    const tick = (now: number) => {
      if (document.hidden || prefersReducedMotion) return;

      const isActivelyAnimating =
        now - lastActivityNow < 850 ||
        pulses.length > 0 ||
        Math.hypot(pointer.targetX - pointer.x, pointer.targetY - pointer.y) > 0.6;

      if (isActivelyAnimating || now - lastAmbientDrawNow >= 48) {
        const elapsed = now - prevNow;
        prevNow = now;
        lastAmbientDrawNow = now;
        const dt = Math.min(Math.max(elapsed / 16.667, 0.25), 3.0);
        draw(dt, true);
      }

      animId = window.requestAnimationFrame(tick);
    };

    if (prefersReducedMotion) {
      updateGlowTransform(pointer.x, pointer.y, false);
      draw(1, false);
    } else {
      updateGlowTransform(pointer.x, pointer.y, pointer.active);
      draw(1, false);
      animId = window.requestAnimationFrame(tick);
    }

    const onPointerMove = (e: PointerEvent) => {
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      pointer.active = true;
      pointer.hasMoved = true;
      lastActivityNow = performance.now();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      const isDark = themeRef.current === 'dark';
      lastActivityNow = performance.now();
      pulses.push({
        x: e.clientX,
        y: e.clientY,
        radius: 10,
        alpha: isDark ? 0.68 : 0.62,
      });
      if (pulses.length > 6) {
        pulses.shift();
      }
    };

    const onMouseLeaveWindow = () => {
      pointer.active = false;
    };

    const onVisibilityChange = () => {
      if (!document.hidden && !prefersReducedMotion) {
        prevNow = performance.now();
        window.cancelAnimationFrame(animId);
        animId = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('mouseleave', onMouseLeaveWindow, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('resize', resize, { passive: true });

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('mouseleave', onMouseLeaveWindow);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div
      data-testid="cursor-background"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Compositor-only translated radial aura orb (zero CSS gradient repaint per frame) */}
      <div
        ref={glowOrbRef}
        className="cursor-aura-orb pointer-events-none absolute top-0 left-0 h-[720px] w-[720px] rounded-full will-change-transform transition-opacity duration-300"
      />

      {/* Single unified 60fps interactive canvas: batched grid + silky ribbon trail + magnetic filaments + reticle */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
