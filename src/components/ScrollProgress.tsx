import { motion, useScroll, useSpring } from 'framer-motion';
import { useMotionOk } from './motion';

export default function ScrollProgress() {
  const ok = useMotionOk();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });
  if (!ok) return null;
  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-gradient-to-r from-electric via-violet to-teal"
    />
  );
}
