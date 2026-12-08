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
      stateRef.current.textContent = "COPIED · PULSE";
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
      const baseColor = isDark ? "rgba(244, 244, 246, 0.17)" : "rgba(20, 20, 23, 0.15)";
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
      const cols = Math.floor((width - 40) / gap);
      const rows = Math.floor((height - 48) / gap);
      const startX = (width - (cols - 1) * gap) / 2;
      const startY = (height - (rows - 1) * gap) / 2;

      points = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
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
        wave.radius += 14;
        wave.alpha *= 0.945;
        if (wave.alpha < 0.02 || wave.radius > Math.hypot(width, height)) {
          wave.active = false;
        }
      }

      for (let i = 0; i < points.length; i++) {
        const pt = points[i];
        let tx = pt.ox;
        let ty = pt.oy;
        let targetEnergy = 0;

        if (!reducedMotion && pointerActiveRef.current) {
          const dx = pt.ox - pointer.x;
          const dy = pt.oy - pointer.y;
          const dist = Math.hypot(dx, dy);
          const radius = 128;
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
          if (band < 60 && dist > 0.1) {
            const wf = (1 - band / 60) * wave.alpha;
            tx += (dx / dist) * wf * 15;
            ty += (dy / dist) * wf * 15;
            targetEnergy = Math.max(targetEnergy, wf);
          }
        }

        // Critically damped spring integration
        pt.vx = (pt.vx + (tx - pt.x) * 0.22) * 0.72;
        pt.vy = (pt.vy + (ty - pt.y) * 0.22) * 0.72;
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.energy += (targetEnergy - pt.energy) * 0.2;

        ctx.save();
        ctx.translate(pt.x, pt.y);

        if (pt.energy > 0.07) {
          ctx.fillStyle = accent;
          ctx.strokeStyle = accent;
          ctx.globalAlpha = Math.min(1, 0.26 + pt.energy * 0.8);
        } else {
          ctx.fillStyle = baseColor;
          ctx.strokeStyle = baseColor;
          ctx.globalAlpha = 1;
        }

        if (pt.isCross) {
          const arm = 2.6 + pt.energy * 2.5;
          ctx.lineWidth = 1 + pt.energy * 0.6;
          ctx.beginPath();
          ctx.moveTo(-arm, 0);
          ctx.lineTo(arm, 0);
          ctx.moveTo(0, -arm);
          ctx.lineTo(0, arm);
          ctx.stroke();
        } else {
          const r = 1.15 + pt.energy * 1.5;
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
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
      if (stateRef.current && stateRef.current.textContent !== "COPIED · PULSE") {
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
      if (stateRef.current && stateRef.current.textContent !== "COPIED · PULSE") {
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

      {/* Subtle central calm veil so hero typography stays razor-legible over the full-screen lattice */}
      <div className="pp-hero-calm-veil absolute inset-0" />

      {/* Four-corner precision telemetry */}
      <div className="pp-tabular-nums absolute top-4 right-5 left-5 flex items-center justify-between font-mono text-[10px] tracking-[0.06em] text-assist/80 select-none sm:top-5 sm:right-6 sm:left-6">
        <span>FLUID LATTICE · @PALMPAY/UI</span>
        <span ref={coordsRef}>X:----&nbsp;&nbsp;Y:----</span>
      </div>

      <div className="pp-tabular-nums absolute right-5 bottom-4 left-5 flex items-center justify-between font-mono text-[10px] tracking-[0.06em] text-assist/80 select-none sm:right-6 sm:bottom-5 sm:left-6">
        <span className="inline-flex items-center gap-2">
          <span>SPRING 180MS</span>
          <span className="opacity-45">·</span>
          <span ref={stateRef}>IDLE</span>
        </span>
        {statusRight ? <span className="uppercase">{statusRight}</span> : null}
      </div>
    </div>
  );
}
