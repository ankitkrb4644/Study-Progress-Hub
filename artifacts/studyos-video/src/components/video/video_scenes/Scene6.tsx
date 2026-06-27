import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { sceneTransitions } from '@/lib/video';

export function Scene6() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),
      setTimeout(() => setPhase(2), 1500),
      setTimeout(() => setPhase(3), 3000),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div className="absolute inset-0 flex items-center justify-center" {...sceneTransitions.perspectiveFlip}>
      
      <div className="absolute top-[15vh] w-full text-center z-20">
        <motion.h2 
          initial={{ opacity: 0, y: -30 }}
          animate={phase >= 1 ? { opacity: 1, y: 0 } : { opacity: 0, y: -30 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="text-[4vw] font-display font-bold leading-tight"
        >
          Never get stuck again.
        </motion.h2>
      </div>

      <div className="absolute top-[35vh] w-[45vw] z-10 flex flex-col gap-6">
        {/* User Message */}
        <motion.div 
          className="self-end max-w-[80%] bg-[var(--color-bg-light)] border border-white/10 p-6 rounded-2xl rounded-tr-sm"
          initial={{ opacity: 0, x: 20, scale: 0.9 }}
          animate={phase >= 1 ? { opacity: 1, x: 0, scale: 1 } : { opacity: 0, x: 20, scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25, delay: 0.5 }}
        >
          <p className="text-[1.5vw]">When should I use REST vs gRPC in a Microservices architecture?</p>
        </motion.div>

        {/* AI Typing Indicator */}
        <motion.div 
          className="self-start max-w-[80%] bg-primary/20 border border-primary/30 p-6 rounded-2xl rounded-tl-sm flex items-center gap-2"
          initial={{ opacity: 0 }}
          animate={phase >= 2 && phase < 3 ? { opacity: 1 } : { opacity: 0, display: 'none' }}
        >
          <motion.div className="w-2 h-2 rounded-full bg-primary" animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0 }} />
          <motion.div className="w-2 h-2 rounded-full bg-primary" animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} />
          <motion.div className="w-2 h-2 rounded-full bg-primary" animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} />
        </motion.div>

        {/* AI Reply */}
        <motion.div 
          className="self-start max-w-[80%] bg-gradient-to-br from-primary/20 to-secondary/10 border border-primary/30 p-6 rounded-2xl rounded-tl-sm"
          initial={{ opacity: 0, x: -20, scale: 0.9 }}
          animate={phase >= 3 ? { opacity: 1, x: 0, scale: 1 } : { opacity: 0, x: -20, scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <span className="font-bold text-[1vw] text-primary uppercase tracking-wider">AI Study Coach</span>
          </div>
          <p className="text-[1.5vw] text-white/90 leading-relaxed">
            Use REST for public APIs and browser clients — it's simple and widely supported. Choose gRPC for internal service-to-service calls where you need low latency and strong contracts. Let's map this to your project...
          </p>
        </motion.div>
      </div>

    </motion.div>
  );
}