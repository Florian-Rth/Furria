import { KkText } from '@furria/ui/KkText';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { useFreeDesignActions, useFreeDesignPanels } from '../free-design-context';
import { RASTER_LOGO_NOTE } from '../free-design-copy';
import type { FreeSelection } from '../hooks/use-clothing-free-design-page';
import { ClothingFoilChoice } from './ClothingFoilChoice';
import { ClothingFreeDesignLayerSteps } from './ClothingFreeDesignLayerSteps';
import { ClothingFreeDesignLayerTools } from './ClothingFreeDesignLayerTools';
import { ClothingFreeDesignTextFields } from './ClothingFreeDesignTextFields';

interface ClothingFreeDesignLayerPanelProps {
  layer: FreeSelection;
}

export const ClothingFreeDesignLayerPanel: FC<ClothingFreeDesignLayerPanelProps> = ({ layer }) => {
  const panels = useFreeDesignPanels();
  const actions = useFreeDesignActions();
  const heading =
    layer.text !== null && layer.fontKey !== null ? (
      <ClothingFreeDesignTextFields text={layer.text} fontKey={layer.fontKey} />
    ) : (
      <KkText variant="subtitle1">{layer.name}</KkText>
    );
  const foilName = actions.foilNameOf(layer.plotFoilId);
  const foil =
    layer.needsFoil && layer.plotFoilId !== null ? (
      <ClothingFoilChoice
        swatches={panels.foilSwatches}
        foilId={layer.plotFoilId}
        foilName={foilName}
        onChange={actions.setFoil}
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
