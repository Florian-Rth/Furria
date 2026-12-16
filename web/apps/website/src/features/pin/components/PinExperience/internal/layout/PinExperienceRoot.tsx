import { KK_DARK_SCHEME_ATTRIBUTE } from '@furria/ui/theme';
import Box from '@mui/material/Box';
import type { FC, PropsWithChildren, ReactNode } from 'react';
import type { PinEngineHandle } from '../../../../hooks/use-pin-engine';
import { PIN_GOLD_HAIRLINE, PIN_GOLD_VARIABLE } from '../../../../pin-palette';
import { PinExperienceContext } from '../logic/pin-experience-context';
import { usePinExperienceRoot } from '../logic/use-pin-experience-root';
import { PinActRail } from '../ui/PinActRail';
import { PinLoadVeil } from '../ui/PinLoadVeil';
import { PinPartLabels } from '../ui/PinPartLabels';
import { PinScrim } from '../ui/PinScrim';
import { PinStageLayer } from './PinStageLayer';

const darkScheme = { [KK_DARK_SCHEME_ATTRIBUTE]: '' };

interface PinExperienceRootProps extends PropsWithChildren {
  handle: PinEngineHandle;
  explore: ReactNode;
}

const PAGE_SX = {
  transition: 'opacity 0.45s ease',
  '&[inert]': { opacity: 0, pointerEvents: 'none' },
};

export const PinExperienceRoot: FC<PinExperienceRootProps> = ({ handle, explore, children }) => {
  const { context, rootRef } = usePinExperienceRoot(handle);
  const loading = handle.snapshot.phase === 'loading';
  const { exploring } = handle.snapshot;
  const exploreLayer = exploring ? explore : null;

  return (
    <PinExperienceContext.Provider value={context}>
      <Box
        ref={rootRef}
        component="main"
        {...darkScheme}
        sx={{
          position: 'relative',
          isolation: 'isolate',
          color: 'text.primary',
          [PIN_GOLD_VARIABLE]: PIN_GOLD_HAIRLINE,
        }}
      >
        <PinStageLayer />
        <PinScrim />
        <PinPartLabels />
        <Box inert={exploring} sx={PAGE_SX}>
          {children}
          <PinActRail />
        </Box>
        {exploreLayer}
        <PinLoadVeil visible={loading} />
      </Box>
    </PinExperienceContext.Provider>
  );
};
