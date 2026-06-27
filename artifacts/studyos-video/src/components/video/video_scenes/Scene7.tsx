import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { sceneTransitions } from '@/lib/video';

export function Scene7() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),
      setTimeout(() => setPhase(2), 2000),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div className="absolute inset-0 flex items-center justify-center bg-black" {...sceneTransitions.morphExpand}>
      
      <div className="text-center z-20 w-full px-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={phase >= 1 && phase < 2 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.1, display: 'none' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 flex items-center justify-center"
        >
          <h2 className="text-[5vw] font-display font-bold tracking-tight text-white leading-tight">
            Study Smarter.<br/>
            <span className="text-white/50">Track Everything.</span><br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Ace It.</span>
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={phase >= 2 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 flex flex-col items-center justify-center"
        >
          <div className="flex items-center gap-6 mb-8">
            <div className="w-[8vw] h-[8vw] rounded-[2vw] bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-[0_0_80px_rgba(99,102,241,0.6)]">
              <svg className="w-[4vw] h-[4vw] text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h1 className="text-[10vw] font-display font-bold tracking-tighter text-white">
              StudyOS
            </h1>
          </div>
          <div className="px-8 py-4 rounded-full bg-white/10 border border-white/20 backdrop-blur-md text-[1.5vw] font-bold uppercase tracking-widest text-white/80">
            Download Now
          </div>
        </motion.div>
      </div>

    </motion.div>
  );
}