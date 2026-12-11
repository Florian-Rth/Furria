import { AnimatePresence, motion } from 'motion/react';
import type { FC, ReactNode, Ref } from 'react';
import { useReducedMotion } from '../../../internal/use-reduced-motion';
import { NAV_AT_REST, NAV_SUNKEN, navGlide } from '../logic/nav-motion';

const LIVE_KEY = 'live';

interface KkShellLiveProps {
  shown: boolean;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

export const KkShellLive: FC<KkShellLiveProps> = ({ shown, ref, children }) => {
  const reducedMotion = useReducedMotion();
  const glide = navGlide(reducedMotion);

  const slot = shown ? (
    <motion.div
      key={LIVE_KEY}
      ref={ref}
      data-kk-shell-live
      initial={NAV_SUNKEN}
      animate={NAV_AT_REST}
      exit={NAV_SUNKEN}
      transition={glide}
    >
      {children}
    </motion.div>
  ) : null;

  return <AnimatePresence initial={false}>{slot}</AnimatePresence>;
};
