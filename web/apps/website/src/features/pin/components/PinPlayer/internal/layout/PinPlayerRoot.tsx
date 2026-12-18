import Box from '@mui/material/Box';
import type { FC, PropsWithChildren } from 'react';
import type { PinFilmSnapshot } from '../../../../engine/film/film-store';
import type { PinFilmFacet } from '../../../../engine/pin-engine';
import { PIN_LAYERS } from '../../../../pin-layers';
import { FilmPlayerContext } from '../logic/film-player-context';
import { useFilmPeek } from '../logic/use-film-peek';
import { useFilmPlayerRoot } from '../logic/use-film-player-root';
import { PinGateWashLazy } from '../ui/PinGateWashLazy';
import { PinPlayerVeil } from '../ui/PinPlayerVeil';
import { PinTopScrim } from '../ui/PinTopScrim';

interface PinPlayerRootProps extends PropsWithChildren {
  film: PinFilmFacet;
  snapshot: PinFilmSnapshot;
  revealed: boolean;
  exploring: boolean;
}

export const PinPlayerRoot: FC<PinPlayerRootProps> = ({
  film,
  snapshot,
  revealed,
  exploring,
  children,
}) => {
  const context = useFilmPlayerRoot(film, snapshot, revealed, exploring);
  const actionLive = snapshot.actionLive ? 'true' : 'false';
  const stop = snapshot.stopKind ?? 'none';
  const gate = snapshot.gate ?? 'none';
  const counting = snapshot.counting ? 'true' : 'false';
  const peek = useFilmPeek(snapshot.mode) ? 'true' : 'false';

  return (
    <FilmPlayerContext.Provider value={context}>
      <Box
        data-pin-mode={snapshot.mode}
        data-pin-chrome={snapshot.chrome}
        data-pin-action-live={actionLive}
        data-pin-stop={stop}
        data-pin-gate={gate}
        data-pin-ladder={snapshot.ladder}
        data-pin-counting={counting}
        data-pin-peek={peek}
        sx={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <PinGateWashLazy />
        <PinTopScrim />
        <Box
          sx={{ position: 'absolute', inset: 0, zIndex: PIN_LAYERS.player, pointerEvents: 'none' }}
        >
          <PinPlayerVeil />
          {children}
        </Box>
      </Box>
    </FilmPlayerContext.Provider>
  );
};
