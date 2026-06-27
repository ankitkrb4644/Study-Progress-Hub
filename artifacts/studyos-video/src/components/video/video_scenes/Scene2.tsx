import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { sceneTransitions } from '@/lib/video';

export function Scene2() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 400),
      setTimeout(() => setPhase(2), 1200),
      setTimeout(() => setPhase(3), 2500),
      setTimeout(() => setPhase(4), 5000),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div className="absolute inset-0 flex items-center justify-center" {...sceneTransitions.clipPolygon}>
      <div className="absolute left-[10vw] top-[50%] -translate-y-1/2 max-w-[30vw] z-20">
        <motion.h2 
          initial={{ opacity: 0, x: -50 }}
          animate={phase >= 1 ? { opacity: 1, x: 0 } : { opacity: 0, x: -50 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="text-[4.5vw] font-display font-bold leading-tight mb-4"
        >
          Know exactly<br/>where you stand.
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, x: -30 }}
          animate={phase >= 2 ? { opacity: 1, x: 0 } : { opacity: 0, x: -30 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
          className="text-[1.5vw] text-white/60"
        >
          AI-driven Productivity Score
        </motion.p>
      </div>

      <div className="absolute right-[15vw] top-[50%] -translate-y-1/2 z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.5, rotate: -90 }}
          animate={phase >= 2 ? { opacity: 1, scale: 1, rotate: 0 } : { opacity: 0, scale: 0.5, rotate: -90 }}
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          className="relative w-[30vw] h-[30vw]"
        >
          {/* Outer glow */}
          <div className="absolute inset-0 rounded-full bg-primary/20 blur-3xl animate-pulse" />
          
          {/* Gauge Background */}
          <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
            
            {/* Animated Gauge Fill */}
            <motion.circle 
              cx="50" cy="50" r="45" fill="none" stroke="url(#score-grad)" strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray="283"
              initial={{ strokeDashoffset: 283 }}
              animate={phase >= 3 ? { strokeDashoffset: 283 * (1 - 0.98) } : { strokeDashoffset: 283 }}
              transition={{ duration: 2, ease: [0.16, 1, 0.3, 1] }}
            />
            <defs>
              <linearGradient id="score-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="var(--color-primary)" />
                <stop offset="100%" stopColor="var(--color-success)" />
              </linearGradient>
            </defs>
          </svg>

          {/* Center Content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={phase >= 3 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.5, delay: 1 }}
              className="text-[8vw] font-display font-bold leading-none tracking-tighter bg-clip-text text-transparent bg-gradient-to-br from-white to-white/70"
            >
              98
            </motion.div>
            <motion.div
              initial={{ opacity: 0 }}
              animate={phase >= 3 ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: 0.5, delay: 1.2 }}
              className="text-[1.2vw] font-bold text-success tracking-widest uppercase mt-2"
            >
              Mastery
            </motion.div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}