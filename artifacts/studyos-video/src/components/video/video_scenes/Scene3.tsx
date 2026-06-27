import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { sceneTransitions } from '@/lib/video';

export function Scene3() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 400),
      setTimeout(() => setPhase(2), 1000),
      setTimeout(() => setPhase(3), 1600),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  const cards = [
    { type: 'Study', title: 'Java & Spring Boot', time: '2h 00m', color: 'bg-primary' },
    { type: 'Practice', title: 'DSA Mock Test', time: '1h 30m', color: 'bg-warning' },
    { type: 'Revision', title: 'Microservices', time: '45m', color: 'bg-success' },
  ];

  return (
    <motion.div className="absolute inset-0 flex items-center justify-center" {...sceneTransitions.slideLeft}>
      
      {/* Title */}
      <div className="absolute top-[15vh] w-full text-center z-20">
        <motion.h2 
          initial={{ opacity: 0, y: -30 }}
          animate={phase >= 1 ? { opacity: 1, y: 0 } : { opacity: 0, y: -30 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="text-[4vw] font-display font-bold leading-tight"
        >
          Plan your attack.
        </motion.h2>
      </div>

      {/* Cards container */}
      <div className="absolute top-[35vh] w-full flex justify-center gap-6 px-12 z-10 perspective-[1200px]">
        {cards.map((card, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 100, rotateX: 30 }}
            animate={phase >= 2 ? { opacity: 1, y: 0, rotateX: 0 } : { opacity: 0, y: 100, rotateX: 30 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25, delay: phase >= 2 ? i * 0.15 : 0 }}
            className="w-[22vw] bg-[var(--color-bg-light)] border border-white/10 rounded-3xl p-6 shadow-2xl relative overflow-hidden"
          >
            <div className={`absolute top-0 left-0 w-full h-1 ${card.color}`} />
            <div className="flex justify-between items-start mb-8">
              <span className={`px-3 py-1 rounded-full text-[0.9vw] font-bold ${card.color}/20 text-white`}>
                {card.type}
              </span>
              <span className="text-[1vw] text-white/50 font-mono">{card.time}</span>
            </div>
            <h3 className="text-[1.8vw] font-bold mb-6">{card.title}</h3>
            
            {/* Progress bar */}
            <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
              <motion.div 
                className={`h-full ${card.color}`}
                initial={{ width: '0%' }}
                animate={phase >= 3 ? { width: i === 0 ? '100%' : i === 1 ? '60%' : '30%' } : { width: '0%' }}
                transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1], delay: 0.5 + (i * 0.2) }}
              />
            </div>
          </motion.div>
        ))}
      </div>
      
    </motion.div>
  );
}