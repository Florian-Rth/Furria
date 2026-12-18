import Box from '@mui/material/Box';
import type { FC, PropsWithChildren } from 'react';
import { PIN_LAYERS } from '../../../../pin-layers';
import type { PinSectionId } from '../../../../pin-sections';
import { usePinSection } from '../logic/use-pin-section';

interface PinSectionProps extends PropsWithChildren {
  id: PinSectionId;
}

export const PinSection: FC<PinSectionProps> = ({ id, children }) => {
  const sectionRef = usePinSection(id);

  return (
    <Box
      ref={sectionRef}
      component="section"
      data-pin-section={id}
      data-present="false"
      sx={{ position: 'absolute', inset: 0, zIndex: PIN_LAYERS.content, pointerEvents: 'none' }}
    >
      {children}
    </Box>
  );
};
