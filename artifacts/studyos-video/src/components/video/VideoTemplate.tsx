import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVideoPlayer } from '@/lib/video';
import { Scene1 } from './video_scenes/Scene1';
import { Scene2 } from './video_scenes/Scene2';
import { Scene3 } from './video_scenes/Scene3';
import { Scene4 } from './video_scenes/Scene4';
import { Scene5 } from './video_scenes/Scene5';
import { Scene6 } from './video_scenes/Scene6';
import { Scene7 } from './video_scenes/Scene7';

export const SCENE_DURATIONS: Record<string, number> = {
  intro: 4000,
  score: 6000,
  plan: 6500,
  focus: 6500,
  data: 7000,
  coach: 7000,
  outro: 5000,
};

const SCENE_COMPONENTS: Record<string, React.ComponentType> = {
  intro: Scene1,
  score: Scene2,
  plan: Scene3,
  focus: Scene4,
  data: Scene5,
  coach: Scene6,
  outro: Scene7,
};

const SCENE_START_SEC: Record<string, number> = (() => {
  const out: Record<string, number> = {};
  let cumulativeMs = 0;
  for (const [key, ms] of Object.entries(SCENE_DURATIONS)) {
    out[key] = cumulativeMs / 1000;
    cumulativeMs += ms;
  }
  return out;
})();

const bgGlowPos = [
  { x: '50vw', y: '50vh', scale: 1, opacity: 0.3 },
  { x: '70vw', y: '30vh', scale: 1.5, opacity: 0.4 },
  { x: '20vw', y: '60vh', scale: 1.2, opacity: 0.3 },
  { x: '50vw', y: '50vh', scale: 0.8, opacity: 0.2 },
  { x: '80vw', y: '80vh', scale: 1.4, opacity: 0.4 },
  { x: '30vw', y: '40vh', scale: 1.1, opacity: 0.3 },
  { x: '50vw', y: '50vh', scale: 1.5, opacity: 0.5 },
];

const AUDIO_SEEK_EPSILON_SEC = 0.18;

export default function VideoTemplate({
  durations = SCENE_DURATIONS,
  loop = true,
  muted = false,
  onSceneChange,
}: {
  durations?: Record<string, number>;
  loop?: boolean;
  muted?: boolean;
  onSceneChange?: (sceneKey: string) => void;
} = {}) {
  const { currentScene, currentSceneKey } = useVideoPlayer({ durations, loop });
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    onSceneChange?.(currentSceneKey);
  }, [currentSceneKey, onSceneChange]);

  const baseSceneKey = currentSceneKey.replace(/_r[12]$/, '');
  const sceneIndex = Object.keys(SCENE_DURATIONS).indexOf(baseSceneKey);
  const SceneComponent = SCENE_COMPONENTS[baseSceneKey];

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.45;
    const targetTime = SCENE_START_SEC[baseSceneKey] ?? 0;
    if (Math.abs(audio.currentTime - targetTime) > AUDIO_SEEK_EPSILON_SEC) {
      audio.currentTime = targetTime;
    }
    audio.play().catch(() => {});
  }, [currentSceneKey, baseSceneKey, muted]);

  return (
    <>
      <div className="w-full h-screen overflow-hidden relative bg-[var(--color-bg-dark)] font-body text-white">
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: 'linear-gradient(var(--color-primary) 1px, transparent 1px), linear-gradient(90deg, var(--color-primary) 1px, transparent 1px)',
              backgroundSize: '40px 40px'
            }}
          />
          <motion.div
            className="absolute w-[800px] h-[800px] rounded-full blur-[120px] -translate-x-1/2 -translate-y-1/2"
            style={{ background: 'var(--color-primary)' }}
            animate={bgGlowPos[sceneIndex]}
            transition={{ duration: 2, ease: [0.16, 1, 0.3, 1] }}
          />
          <motion.div
            className="absolute w-[600px] h-[600px] rounded-full blur-[100px] -translate-x-1/2 -translate-y-1/2"
            style={{ background: 'var(--color-secondary)' }}
            animate={{
              x: bgGlowPos[(sceneIndex + 1) % bgGlowPos.length].x,
              y: bgGlowPos[(sceneIndex + 1) % bgGlowPos.length].y,
              scale: bgGlowPos[(sceneIndex + 1) % bgGlowPos.length].scale * 0.8,
              opacity: bgGlowPos[sceneIndex].opacity * 0.8
            }}
            transition={{ duration: 2.5, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>

        <AnimatePresence mode="popLayout">
          {SceneComponent && <SceneComponent key={currentSceneKey} />}
        </AnimatePresence>
      </div>
      <audio
        ref={audioRef}
        src={`${import.meta.env.BASE_URL}audio/bg_music.mp3`}
        preload="auto"
        autoPlay
        muted={muted}
      />
    </>
  );
}
