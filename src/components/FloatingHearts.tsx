import React, { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface HeartItem {
  id: number;
  x: number;
  y: number;
  scale: number;
  color: string;
}

interface FloatingHeartsProps {
  triggerCount: number;
  clickCoordinates?: { x: number; y: number } | null;
}

export const FloatingHearts: React.FC<FloatingHeartsProps> = ({ triggerCount, clickCoordinates }) => {
  const [hearts, setHearts] = useState<HeartItem[]>([]);

  useEffect(() => {
    if (triggerCount === 0) return;

    // Generate coordinates if not provided (e.g. user clicked the generic button)
    const x = clickCoordinates ? clickCoordinates.x : 100 + Math.random() * 80;
    const y = clickCoordinates ? clickCoordinates.y : 200 + Math.random() * 100;
    
    const colors = ['#EC8B06', '#F2A902', '#E66D0B', '#EF4444', '#F43F5E'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    const newHeart: HeartItem = {
      id: Date.now() + Math.random(),
      x,
      y,
      scale: 0.6 + Math.random() * 0.8,
      color: randomColor,
    };

    setHearts((prev) => [...prev, newHeart]);

    // Cleanup after animation completes
    const timer = setTimeout(() => {
      setHearts((prev) => prev.filter((h) => h.id !== newHeart.id));
    }, 1500);

    return () => clearTimeout(timer);
  }, [triggerCount, clickCoordinates]);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-30">
      <AnimatePresence>
        {hearts.map((heart) => (
          <motion.div
            key={heart.id}
            initial={{ opacity: 0.9, scale: 0.3, x: heart.x, y: heart.y }}
            animate={{
              opacity: 0,
              scale: heart.scale * 1.5,
              y: heart.y - 150 - Math.random() * 100,
              x: heart.x + (Math.random() - 0.5) * 80,
              rotate: (Math.random() - 0.5) * 60,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.4, ease: 'easeOut' }}
            className="absolute"
          >
            <Heart
              className="w-8 h-8 drop-shadow-lg"
              fill={heart.color}
              stroke="none"
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
