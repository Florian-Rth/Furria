import { KkButton } from '@furria/ui/KkButton';
import type { FC } from 'react';
import { useClothingHubContext } from '../clothing-hub-context';
import { usePlotFoilRestore } from '../print-api';
import { FOIL_RESTORE } from '../print-copy';

interface ClothingFoilRestoreProps {
  plotFoilId: number;
}

export const ClothingFoilRestore: FC<ClothingFoilRestoreProps> = ({ plotFoilId }) => {
  const hub = useClothingHubContext();
  const restore = usePlotFoilRestore();
  const openFoil = (): void => {
    hub.openFoil(plotFoilId);
  };
  const run = (): void => {
    void restore.mutateAsync(plotFoilId).then(openFoil, () => undefined);
  };

  return (
    <KkButton variant="outlined" size="small" loading={restore.isPending} onClick={run}>
      {FOIL_RESTORE}
    </KkButton>
  );
};
