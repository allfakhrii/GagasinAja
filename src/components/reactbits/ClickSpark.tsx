import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface Spark {
  id: number;
  x: number;
  y: number;
  color: string;
}

const BRAND_COLORS = ['#2563EB', '#14B8A6', '#F59E0B', '#F43F5E'];

export function ClickSpark({ children, className }: { children: React.ReactNode; className?: string }) {
  const [sparks, setSparks] = useState<Spark[]>([]);

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now() + Math.random();
    const color = BRAND_COLORS[Math.floor(Math.random() * BRAND_COLORS.length)];
    setSparks((prev) => [...prev.slice(-5), { id, x, y, color }]);
    setTimeout(() => {
      setSparks((prev) => prev.filter((s) => s.id !== id));
    }, 520);
  };

  return (
    <div onClick={handleClick} className={`relative ${className ?? ''}`}>
      {children}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <AnimatePresence>
          {sparks.map((spark) => (
            <div
              key={spark.id}
              style={{ left: spark.x, top: spark.y }}
              className="absolute -translate-x-1/2 -translate-y-1/2"
            >
              {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, idx) => {
                const rad = (angle * Math.PI) / 180;
                const dist = 24;
                return (
                  <motion.span
                    key={angle}
                    initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                    animate={{
                      x: Math.cos(rad) * dist,
                      y: Math.sin(rad) * dist,
                      opacity: 0,
                      scale: 0.2,
                    }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                    style={{
                      backgroundColor: BRAND_COLORS[idx % BRAND_COLORS.length] || spark.color,
                    }}
                    className="absolute block h-1.5 w-1.5 rounded-full"
                  />
                );
              })}
            </div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
