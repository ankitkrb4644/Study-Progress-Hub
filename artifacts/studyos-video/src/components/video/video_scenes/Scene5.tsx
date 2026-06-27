import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { sceneTransitions } from '@/lib/video';

export function Scene5() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),
      setTimeout(() => setPhase(2), 1200),
      setTimeout(() => setPhase(3), 2000),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  const heatSquares = Array.from({ length: 14 * 5 }).map((_, i) => {
    // Generate a random intensity pattern that looks like a heatmap
    const intensity = Math.random() > 0.6 ? Math.floor(Math.random() * 4) + 1 : 0;
    return intensity;
  });

  const getHeatColor = (intensity: number) => {
    switch(intensity) {
      case 4: return 'bg-primary shadow-[0_0_15px_rgba(99,102,241,0.6)]';
      case 3: return 'bg-primary/80';
      case 2: return 'bg-primary/50';
      case 1: return 'bg-primary/30';
      default: return 'bg-white/5';
    }
  };

  return (
    <motion.div className="absolute inset-0 flex items-center justify-center" {...sceneTransitions.wipe}>
      
      <div className="absolute left-[10vw] top-[50%] -translate-y-1/2 max-w-[35vw] z-20">
        <motion.h2 
          initial={{ opacity: 0, x: -50 }}
          animate={phase >= 1 ? { opacity: 1, x: 0 } : { opacity: 0, x: -50 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="text-[4.5vw] font-display font-bold leading-tight mb-6"
        >
          See your<br/>consistency.
        </motion.h2>
      </div>

      <div className="absolute right-[10vw] top-[50%] -translate-y-1/2 w-[40vw] z-10 bg-[var(--color-bg-light)] p-8 rounded-3xl border border-white/10 shadow-2xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={phase >= 2 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          className="mb-8"
        >
          <h3 className="text-white/60 text-[1.2vw] font-bold uppercase tracking-wider mb-4">Study Streak</h3>
          <div className="grid grid-cols-[repeat(14,minmax(0,1fr))] gap-2">
            {heatSquares.map((intensity, i) => (
              <motion.div 
                key={i}
                className={`w-full aspect-square rounded-sm ${getHeatColor(intensity)}`}
                initial={{ opacity: 0, scale: 0 }}
                animate={phase >= 3 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0 }}
                transition={{ duration: 0.3, delay: phase >= 3 ? (i % 14) * 0.05 + Math.random() * 0.2 : 0 }}
              />
            ))}
          </div>
        </motion.div>

        {/* Bar chart */}
        <div className="h-[15vh] flex items-end justify-between gap-4 mt-8 border-b border-white/10 pb-4">
          {[40, 60, 45, 80, 50, 95, 75].map((height, i) => (
            <div key={i} className="w-full flex justify-center h-full items-end">
              <motion.div 
                className="w-full bg-gradient-to-t from-secondary to-primary rounded-t-lg relative group"
                initial={{ height: 0 }}
                animate={phase >= 3 ? { height: `${height}%` } : { height: 0 }}
                transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 1 + i * 0.1 }}
              />
            </div>
          ))}
        </div>
      </div>

    </motion.div>
  );
}