import React, { useEffect, useRef } from 'react';
import { BUBBLE_BOT_SPRITE_SRC } from './bubbleBotSprite';

/**
 * React-adapted Bubble Bot character.
 * Preserves the sprite-sheet animation, cursor-tracking eyes, and blinking
 * from bubble-bot.js, while respecting prefers-reduced-motion, pausing when
 * hidden, and cleaning up all listeners and animation frames on unmount.
 */
export default function BubbleBotAvatar({ size = 56, active = true, className = '' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return undefined;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const px = Math.round(size * dpr);
    cv.width = px;
    cv.height = px;
    const g = cv.getContext('2d');
    if (!g) return undefined;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let still = motionQuery.matches;

    const handleMotionChange = (e) => {
      still = e.matches;
      if (still) {
        cv.style.transform = 'none';
      }
    };
    motionQuery.addEventListener?.('change', handleMotionChange);

    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let nextBlink = 2000;
    let blinkStart = -999;
    let rafId = null;
    let disposed = false;

    const look = (e) => {
      if (!active || still) return;
      const r = cv.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(d / 250, 1) / d;
      tx = dx * k;
      ty = dy * k;
    };

    const resetLook = () => {
      tx = 0;
      ty = 0;
    };

    if (active) {
      window.addEventListener('pointermove', look, { passive: true });
      window.addEventListener('pointerdown', look, { passive: true });
      document.documentElement.addEventListener('mouseleave', resetLook);
    }

    const img = new Image();
    const draw = (t) => {
      if (disposed) return;

      x += (tx - x) * 0.14;
      y += (ty - y) * 0.14;

      let i = still ? 0 : Math.floor(t / 90) % 58;
      if (i > 29) i = 58 - i;

      g.clearRect(0, 0, px, px);
      g.drawImage(img, (i % 6) * 256, Math.floor(i / 6) * 256, 256, 256, 0, 0, px, px);

      if (!still && t > nextBlink) {
        blinkStart = t;
        nextBlink = t + 2500 + Math.random() * 3000;
      }
      const b = (t - blinkStart) / 160;
      const open = !still && b >= 0 && b < 1 ? Math.max(0.1, Math.abs(1 - 2 * b)) : 1;

      const u = px / 2;
      const w = u * 0.093;
      const h = u * 0.205 * open;
      g.fillStyle = '#fff';
      g.shadowColor = 'rgba(255,255,255,.8)';
      g.shadowBlur = u * 0.04;

      [-0.17, 0.185].forEach((ex) => {
        const cx = u + u * (ex + x * 0.2);
        const cy = u + u * (-0.05 + y * 0.18);
        const rad = Math.min(w, h) / 2;
        g.beginPath();
        g.moveTo(cx - w / 2 + rad, cy - h / 2);
        g.arcTo(cx + w / 2, cy - h / 2, cx + w / 2, cy + h / 2, rad);
        g.arcTo(cx + w / 2, cy + h / 2, cx - w / 2, cy + h / 2, rad);
        g.arcTo(cx - w / 2, cy + h / 2, cx - w / 2, cy - h / 2, rad);
        g.arcTo(cx - w / 2, cy - h / 2, cx + w / 2, cy - h / 2, rad);
        g.fill();
      });
      g.shadowBlur = 0;

      if (!still && active) {
        cv.style.transform = `translate(${x * 4}px, ${y * 4 + Math.sin(t / 700) * 2.5}px) rotate(${x * 5}deg)`;
        rafId = requestAnimationFrame(draw);
      }
    };

    img.onload = () => {
      if (disposed) return;
      if (active) {
        rafId = requestAnimationFrame(draw);
      }
    };
    img.src = BUBBLE_BOT_SPRITE_SRC;

    return () => {
      disposed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', look);
      window.removeEventListener('pointerdown', look);
      document.documentElement.removeEventListener('mouseleave', resetLook);
      motionQuery.removeEventListener?.('change', handleMotionChange);
    };
  }, [size, active]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{ width: `${size}px`, height: `${size}px`, display: 'block', pointerEvents: 'none' }}
    />
  );
}
