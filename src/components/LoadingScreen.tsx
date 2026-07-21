import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useIsMobile } from '@/hooks/use-mobile';

const LoadingScreen: React.FC = () => {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);
  const isMobile = useIsMobile();

  useEffect(() => {
    if (isMobile) {
      setVisible(false);
      return;
    }

    const interval = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          window.clearInterval(interval);
          window.setTimeout(() => setVisible(false), 220);
          return 100;
        }
        return Math.min(100, prev + Math.max(4, Math.floor(Math.random() * 16)));
      });
    }, 70);

    return () => window.clearInterval(interval);
  }, [isMobile]);

  if (isMobile) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, filter: 'blur(10px)' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950 text-white"
        >
          <div className="absolute inset-0 opacity-40">
            <div className="absolute left-1/4 top-1/4 h-80 w-80 rounded-full bg-premium-500/20 blur-3xl" />
            <div className="absolute bottom-1/4 right-1/4 h-80 w-80 rounded-full bg-rose-400/15 blur-3xl" />
          </div>

          <div className="relative flex w-full max-w-md flex-col items-center px-6 text-center">
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: [0.7, 1.08, 1], opacity: 1 }}
              transition={{ duration: 1.1, ease: 'easeOut' }}
              className="mb-8 flex h-24 w-24 items-center justify-center rounded-[28px] bg-white text-slate-950 shadow-[0_22px_60px_rgba(255,255,255,0.12)]"
            >
              <img src="/logo.png" alt="OheBRO" className="h-16 w-16 rounded-[22px] object-cover" />
            </motion.div>

            <motion.h1
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.45 }}
              className="text-3xl font-black tracking-tight sm:text-4xl"
            >
              OheBRO
            </motion.h1>
            <p className="mt-2 text-sm text-white/60">
              Loading a premium shopping experience...
            </p>

            <div className="mt-8 h-2 w-full overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-premium-400 via-premium-500 to-rose-400"
                style={{ width: `${progress}%` }}
                transition={{ ease: 'easeInOut' }}
              />
            </div>
            <p className="mt-3 text-xs font-medium tracking-[0.3em] text-white/45">
              {Math.min(progress, 100)}%
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LoadingScreen;
