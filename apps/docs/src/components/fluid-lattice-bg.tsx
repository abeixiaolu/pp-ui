"use client";

import { useEffect, useRef } from "react";

interface LatticePoint {
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  energy: number;
  isCross: boolean;
}

export interface FluidLatticeBgProps {
  /** Increment to trigger a radial spring shockwave from viewport center. */
  pulseCount: number;
  /** Optional bottom-right subtle telemetry label (e.g. active theme). */
  statusRight?: string;
}

export function FluidLatticeBg({ pulseCount, statusRight }: FluidLatticeBgProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const coordsRef = useRef<HTMLSpanElement>(null);
  const stateRef = useRef<HTMLSpanElement>(null);
  const waveRef = useRef({ active: false, radius: 0, alpha: 0 });
  const pointerActiveRef = useRef(false);
  const pulseTimerRef = useRef<number | null>(null);
  const prevPulseCountRef = useRef(pulseCount);

  useEffect(() => {
    if (pulseCount === prevPulseCountRef.current) {
      return;
    }
    prevPulseCountRef.current = pulseCount;

    waveRef.current.active = true;
    waveRef.current.radius = 0;
    waveRef.current.alpha = 1;

    if (stateRef.current) {
      stateRef.current.textContent = "PULSE · ACTIVE";
    }
    if (pulseTimerRef.current !== null) {
      window.clearTimeout(pulseTimerRef.current);
    }
    pulseTimerRef.current = window.setTimeout(() => {
      if (stateRef.current) {
        stateRef.current.textContent = pointerActiveRef.current ? "TRACKING" : "IDLE";
      }
    }, 1150);
  }, [pulseCount]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let gridCols = 0;
    let gridRows = 0;
    let points: LatticePoint[] = [];
    const pointer = { x: -9999, y: -9999 };
    let rafId = 0;

    const resolveColors = () => {
      const root = document.documentElement;
      const styles = getComputedStyle(root);
      const accent = styles.getPropertyValue("--pp-primary").trim() || "#6A35FF";
      const isDark =
        root.classList.contains("dark") ||
        (!root.classList.contains("light") &&
          window.matchMedia("(prefers-color-scheme: dark)").matches);
      const baseColor = isDark ? "rgba(244, 244, 248, 0.14)" : "rgba(15, 23, 42, 0.12)";
      return { accent, baseColor };
    };

    let colors = resolveColors();

    const buildGrid = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const gap = width < 640 ? 28 : 34;
      gridCols = Math.max(2, Math.floor((width - 40) / gap));
      gridRows = Math.max(2, Math.floor((height - 48) / gap));
      const startX = (width - (gridCols - 1) * gap) / 2;
      const startY = (height - (gridRows - 1) * gap) / 2;

      points = [];
      for (let r = 0; r < gridRows; r++) {
        for (let c = 0; c < gridCols; c++) {
          points.push({
            ox: startX + c * gap,
            oy: startY + r * gap,
            x: startX + c * gap,
            y: startY + r * gap,
            vx: 0,
            vy: 0,
            energy: 0,
            isCross: (r + c) % 4 === 0,
          });
        }
      }
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      const { accent, baseColor } = colors;
      const cx = width * 0.5;
      const cy = height * 0.5;
      const wave = waveRef.current;

      if (wave.active) {
        wave.radius += 15;
        wave.alpha *= 0.948;
        if (wave.alpha < 0.02 || wave.radius > Math.hypot(width, height)) {
          wave.active = false;
        }
      }

      // Update spring physics first so filament connections use current positions
      for (let i = 0; i < points.length; i++) {
        const pt = points[i];
        let tx = pt.ox;
        let ty = pt.oy;
        let targetEnergy = 0;

        if (!reducedMotion && pointerActiveRef.current) {
          const dx = pt.ox - pointer.x;
          const dy = pt.oy - pointer.y;
          const dist = Math.hypot(dx, dy);
          const radius = 148;
          if (dist < radius && dist > 0.1) {
            const f = (1 - dist / radius) ** 2;
            tx += (dx / dist) * f * 13;
            ty += (dy / dist) * f * 13;
            targetEnergy = Math.max(targetEnergy, f);
          }
        }

        if (!reducedMotion && wave.active) {
          const dx = pt.ox - cx;
          const dy = pt.oy - cy;
          const dist = Math.hypot(dx, dy);
          const band = Math.abs(dist - wave.radius);
          if (band < 68 && dist > 0.1) {
            const wf = (1 - band / 68) * wave.alpha;
            tx += (dx / dist) * wf * 15;
            ty += (dy / dist) * wf * 15;
            targetEnergy = Math.max(targetEnergy, wf);
          }
        }

        pt.vx = (pt.vx + (tx - pt.x) * 0.22) * 0.72;
        pt.vy = (pt.vy + (ty - pt.y) * 0.22) * 0.72;
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.energy += (targetEnergy - pt.energy) * 0.2;
      }

      // Draw O(1) energized constellation filaments between neighboring nodes
      ctx.strokeStyle = accent;
      ctx.lineWidth = 0.85;
      for (let r = 0; r < gridRows; r++) {
        for (let c = 0; c < gridCols; c++) {
          const idx = r * gridCols + c;
          const pt = points[idx];
          if (pt.energy < 0.08) continue;

          if (c + 1 < gridCols) {
            const right = points[idx + 1];
            const pairEnergy = Math.min(pt.energy, right.energy);
            if (pairEnergy > 0.06) {
              ctx.globalAlpha = Math.min(0.38, pairEnergy * 0.45);
              ctx.beginPath();
              ctx.moveTo(pt.x, pt.y);
              ctx.lineTo(right.x, right.y);
              ctx.stroke();
            }
          }

          if (r + 1 < gridRows) {
            const down = points[idx + gridCols];
            const pairEnergy = Math.min(pt.energy, down.energy);
            if (pairEnergy > 0.06) {
              ctx.globalAlpha = Math.min(0.38, pairEnergy * 0.45);
              ctx.beginPath();
              ctx.moveTo(pt.x, pt.y);
              ctx.lineTo(down.x, down.y);
              ctx.stroke();
            }
          }
        }
      }

      // Draw lattice glyphs
      for (let i = 0; i < points.length; i++) {
        const pt = points[i];
        ctx.save();
        ctx.translate(pt.x, pt.y);

        if (pt.energy > 0.06) {
          ctx.fillStyle = accent;
          ctx.strokeStyle = accent;
          ctx.globalAlpha = Math.min(1, 0.24 + pt.energy * 0.82);
        } else {
          ctx.fillStyle = baseColor;
          ctx.strokeStyle = baseColor;
          ctx.globalAlpha = 1;
        }

        if (pt.isCross) {
          const arm = 2.5 + pt.energy * 2.6;
          ctx.lineWidth = 1 + pt.energy * 0.65;
          ctx.beginPath();
          ctx.moveTo(-arm, 0);
          ctx.lineTo(arm, 0);
          ctx.moveTo(0, -arm);
          ctx.lineTo(0, arm);
          ctx.stroke();
        } else {
          const rad = 1.1 + pt.energy * 1.55;
          ctx.beginPath();
          ctx.arc(0, 0, rad, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }
    };

    const tick = () => {
      drawFrame();
      rafId = window.requestAnimationFrame(tick);
    };

    const handlePointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointerActiveRef.current = true;
      if (coordsRef.current) {
        const x = String(Math.max(0, Math.round(e.clientX))).padStart(4, "0");
        const y = String(Math.max(0, Math.round(e.clientY))).padStart(4, "0");
        coordsRef.current.textContent = `X:${x}  Y:${y}`;
      }
      if (stateRef.current && stateRef.current.textContent !== "PULSE · ACTIVE") {
        stateRef.current.textContent = "TRACKING";
      }
    };

    const handlePointerLeave = () => {
      pointerActiveRef.current = false;
      pointer.x = -9999;
      pointer.y = -9999;
      if (coordsRef.current) {
        coordsRef.current.textContent = "X:----  Y:----";
      }
      if (stateRef.current && stateRef.current.textContent !== "PULSE · ACTIVE") {
        stateRef.current.textContent = "IDLE";
      }
    };

    const handleResize = () => {
      buildGrid();
      if (reducedMotion) {
        drawFrame();
      }
    };

    const observer = new MutationObserver(() => {
      colors = resolveColors();
      if (reducedMotion) {
        drawFrame();
      }
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-pp-theme"],
    });

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleSchemeChange = () => {
      colors = resolveColors();
      if (reducedMotion) {
        drawFrame();
      }
    };
    mediaQuery.addEventListener("change", handleSchemeChange);

    buildGrid();
    window.addEventListener("resize", handleResize);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", handlePointerLeave);
    window.addEventListener("blur", handlePointerLeave);

    if (reducedMotion) {
      drawFrame();
    } else {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
      }
      observer.disconnect();
      mediaQuery.removeEventListener("change", handleSchemeChange);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", handlePointerMove);
      document.documentElement.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("blur", handlePointerLeave);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <canvas ref={canvasRef} className="block h-full w-full" />

      {/* Atmospheric brand aura + calm readability veil */}
      <div className="pp-hero-calm-veil absolute inset-0" />

      {/* Bottom precision telemetry bar */}
      <div className="pp-tabular-nums absolute right-5 bottom-3.5 left-5 hidden items-center justify-between font-mono text-[10px] tracking-[0.06em] text-assist/75 select-none sm:right-7 sm:bottom-4 sm:left-7 md:flex">
        <span className="inline-flex items-center gap-2">
          <span className="size-1.5 rounded-full bg-primary/75" />
          <span>FLUID LATTICE · SPRING 180MS</span>
          <span className="opacity-45">·</span>
          <span ref={stateRef}>IDLE</span>
        </span>
        <span className="inline-flex items-center gap-3">
          <span ref={coordsRef}>X:----&nbsp;&nbsp;Y:----</span>
          {statusRight ? (
            <>
              <span className="opacity-45">·</span>
              <span className="uppercase">{statusRight}</span>
            </>
          ) : null}
        </span>
      </div>
    </div>
  );
}
