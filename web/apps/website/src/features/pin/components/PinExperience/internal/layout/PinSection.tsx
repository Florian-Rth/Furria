import Box from '@mui/material/Box';
import type { FC, PropsWithChildren } from 'react';
import { PIN_LAYERS } from '../../../../pin-layers';
import type { PinSectionId } from '../../../../pin-sections';
import { usePinSection } from '../logic/use-pin-section';

interface PinSectionProps extends PropsWithChildren {
  id: PinSectionId;
  lengthInScreens?: number;
}

const heightOf = (lengthInScreens: number | undefined): string =>
  lengthInScreens === undefined ? 'auto' : `${lengthInScreens * 100}lvh`;

export const PinSection: FC<PinSectionProps> = ({ id, lengthInScreens, children }) => {
  const sectionRef = usePinSection(id);
  const height = heightOf(lengthInScreens);

  return (
    <Box
      ref={sectionRef}
      component="section"
      data-pin-section={id}
      data-present="false"
      sx={{ position: 'relative', zIndex: PIN_LAYERS.content, height }}
    >
      {children}
    </Box>
  );
};
