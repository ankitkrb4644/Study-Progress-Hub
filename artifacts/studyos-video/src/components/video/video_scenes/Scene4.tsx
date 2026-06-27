import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { sceneTransitions } from '@/lib/video';

export function Scene4() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),
      setTimeout(() => setPhase(2), 1500),
      setTimeout(() => setPhase(3), 3000),
      setTimeout(() => setPhase(4), 5500),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div className="absolute inset-0 flex items-center justify-center bg-[#050508]" {...sceneTransitions.zoomThrough}>
      
      {/* Intense Vignette */}
      <motion.div 
        className="absolute inset-0 pointer-events-none z-30"
        initial={{ opacity: 0 }}
        animate={phase >= 2 ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 1 }}
        style={{ background: 'radial-gradient(circle, transparent 20%, #000 80%)' }}
      />

      <div className="absolute top-[15vh] w-full text-center z-20">
        <motion.h2 
          initial={{ opacity: 0, y: -30 }}
          animate={phase >= 1 ? { opacity: 1, y: 0 } : { opacity: 0, y: -30 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="text-[4vw] font-display font-bold leading-tight text-white/90"
        >
          Unbroken focus.
        </motion.h2>
      </div>

      <div className="relative z-10 flex flex-col items-center">
        {/* Massive Clock */}
        <motion.div 
          className="text-[16vw] font-mono font-bold tracking-tighter leading-none"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={phase >= 2 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        >
          <motion.span
            animate={phase >= 3 ? { opacity: [1, 0.8, 1] } : {}}
            transition={{ repeat: Infinity, duration: 1 }}
          >
            25
          </motion.span>
          <span className="text-primary mx-2">:</span>
          <motion.span
            initial={{ opacity: 1 }}
            animate={phase >= 3 ? { opacity: [1, 0, 1] } : {}}
            transition={{ repeat: Infinity, duration: 1 }}
          >
            00
          </motion.span>
        </motion.div>

        {/* Ring animating */}
        <motion.div 
          className="absolute inset-0 -m-[4vw] rounded-full border border-primary/20"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={phase >= 2 ? { scale: 1, opacity: 1 } : { scale: 0.8, opacity: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
        <motion.div 
          className="absolute inset-0 -m-[8vw] rounded-full border border-primary/5"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={phase >= 2 ? { scale: 1.2, opacity: 1 } : { scale: 0.8, opacity: 0 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
        />
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={phase >= 2 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="mt-[4vw] px-6 py-2 rounded-full bg-primary/20 text-primary font-bold tracking-widest uppercase text-[1vw] border border-primary/30"
        >
          Pomodoro Active
        </motion.div>
      </div>

    </motion.div>
  );
}