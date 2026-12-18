import { KkButton } from '@furria/ui/KkButton';
import { KkIcon } from '@furria/ui/KkIcon';
import type { FC } from 'react';
import { usePlotDownload } from '../hooks/use-plot-download';
import type { PlotBundle } from '../plot-requests';

const ZIP_ICON = <KkIcon name="zip" size="small" />;

interface ClothingPlotFilesButtonProps {
  bundle: PlotBundle;
  label: string;
}

export const ClothingPlotFilesButton: FC<ClothingPlotFilesButtonProps> = ({ bundle, label }) => {
  const download = usePlotDownload(bundle);

  return (
    <KkButton
      variant="outlined"
      startIcon={ZIP_ICON}
      loading={download.busy}
      onClick={download.start}
    >
      {label}
    </KkButton>
  );
};
