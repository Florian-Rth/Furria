import Box from '@mui/material/Box';
import type { FC, PropsWithChildren, Ref } from 'react';
import type { PinEngine } from '../../../../engine/pin-engine';
import { PIN_EXPLORE_COPY } from '../../../../pin-content';
import { PIN_LAYERS } from '../../../../pin-layers';
import { PinExploreContext } from '../logic/pin-explore-context';

interface PinExploreRootProps extends PropsWithChildren {
  engine: PinEngine;
  layerRef?: Ref<HTMLDivElement>;
}

export const PinExploreRoot: FC<PinExploreRootProps> = ({ engine, layerRef, children }) => (
  <PinExploreContext.Provider value={engine}>
    <Box
      ref={layerRef}
      role="dialog"
      aria-modal
      aria-label={PIN_EXPLORE_COPY.dialogLabel}
      tabIndex={-1}
      sx={{
        position: 'fixed',
        inset: 0,
        zIndex: PIN_LAYERS.explore,
        outline: 'none',
        '@keyframes pin-explore-in': { from: { opacity: 0 }, to: { opacity: 1 } },
        animation: 'pin-explore-in 0.5s ease-out both',
        '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
      }}
    >
      {children}
    </Box>
  </PinExploreContext.Provider>
);
