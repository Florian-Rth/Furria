import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';
import type { StepLayerPlace } from '../picture-places';
import { placePaintOf } from '../picture-places';

interface KkRehearsalStepLayerProps extends PropsWithChildren {
  place: StepLayerPlace;
}

const INSET_ROOM = 0.75;

export const KkRehearsalStepLayer: FC<KkRehearsalStepLayerProps> = ({ place, children }) => {
  const hidden = place === 'off';
  const room = place === 'inset' ? INSET_ROOM : 0;

  return (
    <Stack
      aria-hidden={hidden}
      data-kk-rehearsal-layer={place}
      sx={(theme) => ({
        position: 'absolute',
        justifyContent: 'center',
        p: room,
        ...placePaintOf(place, theme),
      })}
    >
      {children}
    </Stack>
  );
};
