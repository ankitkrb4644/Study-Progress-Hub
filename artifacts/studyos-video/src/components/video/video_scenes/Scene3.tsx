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

  const subjects = [
    { title: 'Java & Spring Boot', progress: 82, color: 'from-primary to-primary/70', badge: 'Study', time: '2h 00m' },
    { title: 'DSA', progress: 67, color: 'from-warning to-warning/70', badge: 'Practice', time: '1h 30m' },
    { title: 'Postman API', progress: 54, color: 'from-success to-success/70', badge: 'Revision', time: '45m' },
    { title: 'Microservices', progress: 38, color: 'from-secondary to-secondary/70', badge: 'Study', time: '1h 00m' },
    { title: 'AI / ML', progress: 21, color: 'from-primary to-secondary', badge: 'New', time: '30m' },
  ];

  return (
    <motion.div className="absolute inset-0 flex items-center justify-center" {...sceneTransitions.slideLeft}>

      {/* Left: Title */}
      <div className="absolute left-[8vw] top-[50%] -translate-y-1/2 max-w-[26vw] z-20">
        <motion.h2
          initial={{ opacity: 0, x: -50 }}
          animate={phase >= 1 ? { opacity: 1, x: 0 } : { opacity: 0, x: -50 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="text-[4vw] font-display font-bold leading-tight mb-4"
        >
          Plan your<br/>attack.
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, x: -30 }}
          animate={phase >= 2 ? { opacity: 1, x: 0 } : { opacity: 0, x: -30 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
          className="text-[1.4vw] text-white/50"
        >
          Track every subject.<br/>Never fall behind.
        </motion.p>
      </div>

      {/* Right: Subject tracker */}
      <div className="absolute right-[8vw] top-[50%] -translate-y-1/2 w-[50vw] z-10 flex flex-col gap-3">
        {subjects.map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: 60 }}
            animate={phase >= 2 ? { opacity: 1, x: 0 } : { opacity: 0, x: 60 }}
            transition={{ type: 'spring', stiffness: 280, damping: 26, delay: phase >= 2 ? i * 0.1 : 0 }}
            className="bg-[var(--color-bg-light)] border border-white/10 rounded-2xl px-6 py-4 flex items-center gap-4 shadow-xl"
          >
            {/* Badge */}
            <span className="shrink-0 px-3 py-1 rounded-full text-[0.85vw] font-bold bg-white/10 text-white/70 w-[6.5vw] text-center">
              {s.badge}
            </span>

            {/* Title */}
            <span className="flex-1 text-[1.3vw] font-bold truncate">{s.title}</span>

            {/* Progress bar */}
            <div className="w-[14vw] h-2 bg-white/5 rounded-full overflow-hidden shrink-0">
              <motion.div
                className={`h-full rounded-full bg-gradient-to-r ${s.color}`}
                initial={{ width: '0%' }}
                animate={phase >= 3 ? { width: `${s.progress}%` } : { width: '0%' }}
                transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.4 + i * 0.12 }}
              />
            </div>

            {/* Percent */}
            <motion.span
              className="shrink-0 text-[1vw] font-mono text-white/50 w-[3vw] text-right"
              initial={{ opacity: 0 }}
              animate={phase >= 3 ? { opacity: 1 } : { opacity: 0 }}
              transition={{ delay: 0.8 + i * 0.12 }}
            >
              {s.progress}%
            </motion.span>

            {/* Time */}
            <span className="shrink-0 text-[1vw] text-white/40 font-mono w-[4vw] text-right">{s.time}</span>
          </motion.div>
        ))}
      </div>

    </motion.div>
  );
}
