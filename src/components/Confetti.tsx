import { useEffect, useRef } from 'react';

interface ConfettiProps {
  /** How long new confetti keeps falling, in ms. Pieces already in the air finish their fall. */
  duration?: number;
  /** Total number of pieces. */
  pieces?: number;
}

// Wipely brand palette (tailwind.config.js) plus a warm gold accent for the celebration.
const COLORS = ['#059669', '#10b981', '#34d399', '#a7f3d0', '#141A2E', '#fbbf24', '#ffffff'];

interface Piece {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  sway: number;
  swaySpeed: number;
  color: string;
  shape: 'rect' | 'circle';
  delay: number;
}

// One-shot confetti rain over the whole viewport, drawn on a single canvas
// (no library). It doesn't block clicks, removes itself when done, and is
// skipped entirely for visitors who prefer reduced motion.
const Confetti: React.FC<ConfettiProps> = ({ duration = 3500, pieces = 180 }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const rand = (min: number, max: number) => min + Math.random() * (max - min);
    // Fewer pieces on small screens so phones stay smooth.
    const count = width < 640 ? Math.round(pieces * 0.6) : pieces;

    const all: Piece[] = Array.from({ length: count }, () => ({
      x: rand(0, width),
      y: rand(-height * 0.3, -10),
      w: rand(6, 11),
      h: rand(8, 16),
      vx: rand(-0.6, 0.6),
      vy: rand(2.2, 4.2),
      rot: rand(0, Math.PI * 2),
      vrot: rand(-0.12, 0.12),
      sway: rand(0, Math.PI * 2),
      swaySpeed: rand(0.02, 0.05),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      shape: Math.random() < 0.25 ? 'circle' : 'rect',
      // Stagger launches across the duration so it rains rather than drops all at once.
      delay: rand(0, duration * 0.7),
    }));

    const start = performance.now();
    let frame = 0;

    const draw = (now: number) => {
      const elapsed = now - start;
      ctx.clearRect(0, 0, width, height);
      let alive = 0;

      for (const p of all) {
        if (elapsed < p.delay) {
          alive++;
          continue;
        }
        p.sway += p.swaySpeed;
        p.x += p.vx + Math.sin(p.sway) * 0.8;
        p.y += p.vy;
        p.rot += p.vrot;
        if (p.y > height + 20) continue;
        alive++;

        // Fade out over the last second so it never ends abruptly.
        const fadeStart = duration + 1000;
        ctx.globalAlpha = elapsed > fadeStart ? Math.max(0, 1 - (elapsed - fadeStart) / 1000) : 1;
        ctx.fillStyle = p.color;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Scaling Y by cos(rotation) gives the tumbling "flip" look.
          ctx.scale(1, Math.cos(p.rot * 2));
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }

      if (alive > 0 && elapsed < duration + 2000) {
        frame = requestAnimationFrame(draw);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, [duration, pieces]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
    />
  );
};

export default Confetti;
