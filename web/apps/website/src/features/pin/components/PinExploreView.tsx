import type { Theme } from '@mui/material/styles';
import type { FC } from 'react';
import type { PinEngine } from '../engine/pin-engine';
import { useExploreLock } from '../hooks/use-explore-lock';
import { PinExplore } from './PinExplore/PinExplore';

const CLOSE_SX = (theme: Theme) => ({
  position: 'absolute',
  top: `calc(env(safe-area-inset-top) + ${theme.spacing(1.5)})`,
  right: `calc(env(safe-area-inset-right) + ${theme.spacing(1.5)})`,
});

const BAR_SX = (theme: Theme) => ({
  position: 'absolute',
  left: '50%',
  bottom: 0,
  transform: 'translateX(-50%)',
  width: `min(100%, ${theme.spacing(70)})`,
  px: 3,
  pb: `calc(env(safe-area-inset-bottom) + ${theme.spacing(3)})`,
});

interface PinExploreViewProps {
  engine: PinEngine;
}

export const PinExploreView: FC<PinExploreViewProps> = ({ engine }) => {
  const layerRef = useExploreLock(engine);

  return (
    <PinExplore engine={engine} layerRef={layerRef}>
      <PinExplore.Surface />
      <PinExplore.Close sx={CLOSE_SX} />
      <PinExplore.Bar sx={BAR_SX} />
    </PinExplore>
  );
};
