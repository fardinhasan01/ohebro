import React from 'react';
import { ArrowUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useThrottledScroll } from '@/hooks/useThrottledScroll';
import { useIsMobile } from '@/hooks/use-mobile';

const BackToTop = () => {
  const isMobile = useIsMobile();
  const visible = useThrottledScroll(400, !isMobile);

  if (isMobile) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.2 }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-20 right-4 z-40 w-11 h-11 rounded-full bg-brand-green text-white shadow-lg shadow-green-500/30 flex items-center justify-center md:bottom-8 hover:scale-105 active:scale-95 transition-transform"
          aria-label="Back to top"
        >
          <ArrowUp className="w-5 h-5" />
        </motion.button>
      )}
    </AnimatePresence>
  );
};

export default BackToTop;
