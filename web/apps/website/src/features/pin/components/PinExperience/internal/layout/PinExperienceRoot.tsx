import { KK_DARK_SCHEME_ATTRIBUTE } from '@furria/ui/theme';
import Box from '@mui/material/Box';
import type { FC, PropsWithChildren, ReactNode } from 'react';
import type { PinEngineHandle } from '../../../../hooks/use-pin-engine';
import { PIN_GOLD_HAIRLINE, PIN_GOLD_VARIABLE } from '../../../../pin-palette';
import { PinExperienceContext } from '../logic/pin-experience-context';
import { usePinExperienceRoot } from '../logic/use-pin-experience-root';
import { PinLoadVeil } from '../ui/PinLoadVeil';
import { PinPartLabels } from '../ui/PinPartLabels';
import { PinScrim } from '../ui/PinScrim';
import { PinStageLayer } from './PinStageLayer';
import { PinStillsLayerLazy } from './PinStillsLayerLazy';

const darkScheme = { [KK_DARK_SCHEME_ATTRIBUTE]: '' };

interface PinExperienceRootProps extends PropsWithChildren {
  handle: PinEngineHandle;
  explore: ReactNode;
  stills?: boolean;
}

const PAGE_SX = {
  position: 'absolute',
  inset: 0,
  transition: 'opacity 0.45s ease',
  '&[inert]': { opacity: 0, pointerEvents: 'none' },
} as const;

export const PinExperienceRoot: FC<PinExperienceRootProps> = ({
  handle,
  explore,
  stills = false,
  children,
}) => {
  const { context, rootRef } = usePinExperienceRoot(handle);
  const loading = !stills && handle.snapshot.phase === 'loading';
  const stage = stills ? <PinStillsLayerLazy /> : <PinStageLayer />;
  const { exploring } = handle.snapshot;
  const exploreLayer = exploring ? explore : null;

  return (
    <PinExperienceContext.Provider value={context}>
      <Box
        ref={rootRef}
        component="main"
        {...darkScheme}
        sx={{
          position: 'fixed',
          inset: 0,
          height: '100dvh',
          touchAction: 'manipulation',
          isolation: 'isolate',
          color: 'text.primary',
          [PIN_GOLD_VARIABLE]: PIN_GOLD_HAIRLINE,
        }}
      >
        {stage}
        <PinScrim />
        <PinPartLabels />
        <Box inert={exploring} sx={PAGE_SX}>
          {children}
        </Box>
        {exploreLayer}
        <PinLoadVeil visible={loading} />
      </Box>
    </PinExperienceContext.Provider>
  );
};
