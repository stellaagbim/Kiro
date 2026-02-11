import { useEffect, useRef } from 'react';

/**
 * Smooth drifting gradient blobs instead of particle dots.
 * Uses two large radial gradients that slowly orbit, creating
 * a subtle living-sky effect behind the content.
 */
export function AmbientBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const blobs = [
      { cx: 0.25, cy: 0.3, rx: 0.35, ry: 0.4, speed: 0.00012, phase: 0, color: [139, 92, 246] },    // violet
      { cx: 0.7, cy: 0.65, rx: 0.3, ry: 0.35, speed: 0.00015, phase: 2, color: [236, 72, 153] },     // pink
      { cx: 0.5, cy: 0.8, rx: 0.25, ry: 0.3, speed: 0.0001, phase: 4, color: [59, 130, 246] },       // blue
    ];

    let t = 0;

    const draw = () => {
      t++;
      ctx.clearRect(0, 0, w, h);

      for (const b of blobs) {
        const angle = t * b.speed + b.phase;
        const x = (b.cx + Math.sin(angle) * 0.12) * w;
        const y = (b.cy + Math.cos(angle * 0.7) * 0.08) * h;
        const radX = b.rx * w;
        const radY = b.ry * h;
        const radius = Math.max(radX, radY);

        const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
        const [r, g, bl] = b.color;
        grad.addColorStop(0, `rgba(${r},${g},${bl},0.07)`);
        grad.addColorStop(0.5, `rgba(${r},${g},${bl},0.03)`);
        grad.addColorStop(1, `rgba(${r},${g},${bl},0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(x, y, radX, radY, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      frameRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      aria-hidden="true"
    />
  );
}
