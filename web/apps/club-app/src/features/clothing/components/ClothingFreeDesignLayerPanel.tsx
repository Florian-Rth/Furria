import { KkText } from '@furria/ui/KkText';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import type { FreeLayer } from '../free-design';
import { useFreeDesignContext } from '../free-design-context';
import { RASTER_LOGO_NOTE } from '../free-design-copy';
import { ClothingFoilChoice } from './ClothingFoilChoice';
import { ClothingFreeDesignLayerSteps } from './ClothingFreeDesignLayerSteps';
import { ClothingFreeDesignLayerTools } from './ClothingFreeDesignLayerTools';
import { ClothingFreeDesignTextFields } from './ClothingFreeDesignTextFields';

interface ClothingFreeDesignLayerPanelProps {
  layer: FreeLayer;
}

export const ClothingFreeDesignLayerPanel: FC<ClothingFreeDesignLayerPanelProps> = ({ layer }) => {
  const page = useFreeDesignContext();
  const row = page.layerRows.find((entry) => entry.id === layer.id);
  const heading =
    layer.kind === 'text' ? (
      <ClothingFreeDesignTextFields layer={layer} />
    ) : (
      <KkText variant="subtitle1">{row?.name ?? ''}</KkText>
    );
  const foil =
    page.selectedNeedsFoil && layer.plotFoilId !== null ? (
      <ClothingFoilChoice
        swatches={page.foilSwatches}
        foilId={layer.plotFoilId}
        foilName={page.foilNameOf(layer.plotFoilId)}
        onChange={page.setFoil}
      />
    ) : (
      <KkText variant="body2" tone="secondary">
        {RASTER_LOGO_NOTE}
      </KkText>
    );

  return (
    <Stack sx={{ gap: 2.5, minWidth: 0 }}>
      {heading}
      {foil}
      <ClothingFreeDesignLayerSteps layer={layer} />
      <ClothingFreeDesignLayerTools layer={layer} />
    </Stack>
  );
};
