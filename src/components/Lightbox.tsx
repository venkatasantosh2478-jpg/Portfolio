import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export interface Shot { src: string; caption: string }

export default function Lightbox({ shots, index, onClose, onIndex }: { shots: Shot[]; index: number | null; onClose: () => void; onIndex: (i: number) => void }) {
  useEffect(() => {
    if (index === null) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onIndex((index + 1) % shots.length);
      if (e.key === 'ArrowLeft') onIndex((index - 1 + shots.length) % shots.length);
    };
    window.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', k);
      document.body.style.overflow = '';
    };
  }, [index, shots.length, onClose, onIndex]);

  return (
    <AnimatePresence>
      {index !== null && (
        <motion.div role="dialog" aria-modal="true" aria-label="Screenshot viewer" className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-black/90 p-4 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <button onClick={onClose} aria-label="Close viewer" className="absolute right-4 top-4 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20">
            <X />
          </button>
          {shots.length > 1 && (
            <>
              <button onClick={(e) => { e.stopPropagation(); onIndex((index - 1 + shots.length) % shots.length); }} aria-label="Previous screenshot" className="absolute left-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"><ChevronLeft /></button>
              <button onClick={(e) => { e.stopPropagation(); onIndex((index + 1) % shots.length); }} aria-label="Next screenshot" className="absolute right-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"><ChevronRight /></button>
            </>
          )}
          <motion.img key={shots[index].src} src={shots[index].src} alt={shots[index].caption} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} onClick={(e) => e.stopPropagation()} className="max-h-[78vh] max-w-full rounded-xl object-contain shadow-2xl" />
          <p className="mt-4 max-w-2xl text-center text-sm text-white/80">{shots[index].caption}</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
