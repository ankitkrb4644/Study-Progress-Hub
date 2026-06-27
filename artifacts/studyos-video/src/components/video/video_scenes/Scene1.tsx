import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { sceneTransitions } from '@/lib/video';

export function Scene1() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),
      setTimeout(() => setPhase(2), 2000),
      setTimeout(() => setPhase(3), 3500),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div className="absolute inset-0 flex items-center justify-center" {...sceneTransitions.zoomThrough}>
      <div className="text-center relative z-10 w-full px-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={phase >= 1 && phase < 2 ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 1.1, y: -20 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 flex items-center justify-center"
        >
          <h2 className="text-[4vw] font-medium tracking-tight text-white/80">
            The exam is coming.
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8, filter: 'blur(10px)' }}
          animate={phase >= 2 ? { opacity: 1, scale: 1, filter: 'blur(0px)' } : { opacity: 0, scale: 0.8, filter: 'blur(10px)' }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 flex flex-col items-center justify-center"
        >
          <div className="flex items-center gap-6 mb-4">
            <div className="w-[6vw] h-[6vw] rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-[0_0_40px_rgba(99,102,241,0.5)]">
              <svg className="w-[3vw] h-[3vw] text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h1 className="text-[8vw] font-display font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white to-white/70">
              StudyOS
            </h1>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}