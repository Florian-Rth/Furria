import type { FC } from 'react';
import { useFreeDesignContext } from '../free-design-context';
import type { FreePanel } from '../hooks/use-clothing-free-design-page';
import { ClothingFreeDesignGarmentPanel } from './ClothingFreeDesignGarmentPanel';
import { ClothingFreeDesignLayerPanel } from './ClothingFreeDesignLayerPanel';
import { ClothingFreeDesignLayersPanel } from './ClothingFreeDesignLayersPanel';
import { ClothingFreeDesignLogoPanel } from './ClothingFreeDesignLogoPanel';
import { ClothingFreeDesignShapePanel } from './ClothingFreeDesignShapePanel';

interface ClothingFreeDesignPanelProps {
  panel: FreePanel;
}

export const ClothingFreeDesignPanel: FC<ClothingFreeDesignPanelProps> = ({ panel }) => {
  const page = useFreeDesignContext();
  const selected = page.editor.selected;

  switch (panel) {
    case 'layer':
      return selected === null ? (
        <ClothingFreeDesignLayersPanel />
      ) : (
        <ClothingFreeDesignLayerPanel layer={selected} />
      );
    case 'logo':
      return <ClothingFreeDesignLogoPanel />;
    case 'shape':
      return <ClothingFreeDesignShapePanel />;
    case 'layers':
      return <ClothingFreeDesignLayersPanel />;
    case 'garment':
      return <ClothingFreeDesignGarmentPanel />;
  }
};
