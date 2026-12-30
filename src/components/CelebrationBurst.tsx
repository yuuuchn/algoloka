import React, { useEffect, useMemo } from 'react';

interface CelebrationBurstProps {
  /** Increment this number to trigger a new burst */
  trigger: number;
  onComplete?: () => void;
}

const COLORS = ['#0284C7', '#38BDF8', '#10B981', '#F59E0B', '#6366F1', '#F43F5E'];

/**
 * Lightweight zero-dependency CSS confetti burst for quiz/module milestones.
 * Respects prefers-reduced-motion automatically via CSS.
 */
export const CelebrationBurst: React.FC<CelebrationBurstProps> = ({ trigger, onComplete }) => {
  const pieces = useMemo(() => {
    if (trigger <= 0) return [];
    return Array.from({ length: 28 }, (_, i) => {
      const angle = (Math.PI * 2 * i) / 28 + (Math.random() - 0.5) * 0.35;
      const distance = 90 + Math.random() * 190;
      const x = Math.round(Math.cos(angle) * distance);
      const y = Math.round(Math.sin(angle) * distance + 140);
      const rot = Math.round((Math.random() - 0.5) * 720);
      const dur = (1.1 + Math.random() * 0.65).toFixed(2) + 's';
      const delay = Math.round(Math.random() * 140) + 'ms';
      const color = COLORS[i % COLORS.length];
      const round = i % 3 === 0;
      return { id: `${trigger}-${i}`, x, y, rot, dur, delay, color, round };
    });
  }, [trigger]);

  useEffect(() => {
    if (trigger <= 0) return;
    const timer = window.setTimeout(() => {
      onComplete?.();
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [trigger, onComplete]);

  if (trigger <= 0 || pieces.length === 0) return null;

  return (
    <div aria-hidden="true" className="fixed inset-0 pointer-events-none z-[80] overflow-hidden">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={
            {
              backgroundColor: p.color,
              borderRadius: p.round ? '9999px' : '2px',
              '--cf-x': `${p.x}px`,
              '--cf-y': `${p.y}px`,
              '--cf-rot': `${p.rot}deg`,
              '--cf-dur': p.dur,
              '--cf-delay': p.delay,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
};
