import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';
import type { RehearsalLayerPlace } from './rehearsal-picture';
import { placePaintOf } from './rehearsal-picture';

interface KkRehearsalLayerProps extends PropsWithChildren {
  place: RehearsalLayerPlace;
}

const INSET_ROOM = 0.75;

export const KkRehearsalLayer: FC<KkRehearsalLayerProps> = ({ place, children }) => {
  const hidden = place === 'off';
  const room = place === 'inset' ? INSET_ROOM : 0;

  return (
    <Stack
      aria-hidden={hidden}
      data-kk-rehearsal-layer={place}
      sx={(theme) => ({
        position: 'absolute',
        justifyContent: 'center',
        containerType: 'size',
        p: room,
        ...placePaintOf(place, theme),
      })}
    >
      {children}
    </Stack>
  );
};
