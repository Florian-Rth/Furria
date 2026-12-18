import { KkPlanDesk } from '@furria/ui/KkPlanDesk';
import type { FC } from 'react';
import { DESIGNER_LABEL } from '../free-design-copy';
import { ClothingFreeDesignCanvas } from './ClothingFreeDesignCanvas';
import { ClothingFreeDesignInspector } from './ClothingFreeDesignInspector';
import { ClothingFreeDesignRail } from './ClothingFreeDesignRail';
import { ClothingFreeDesignStatus } from './ClothingFreeDesignStatus';

export const ClothingFreeDesignDesk: FC = () => (
  <KkPlanDesk label={DESIGNER_LABEL}>
    <KkPlanDesk.Status>
      <ClothingFreeDesignStatus />
    </KkPlanDesk.Status>
    <KkPlanDesk.Rail>
      <ClothingFreeDesignRail />
    </KkPlanDesk.Rail>
    <KkPlanDesk.Canvas>
      <ClothingFreeDesignCanvas />
    </KkPlanDesk.Canvas>
    <KkPlanDesk.Inspector>
      <ClothingFreeDesignInspector />
    </KkPlanDesk.Inspector>
  </KkPlanDesk>
);
