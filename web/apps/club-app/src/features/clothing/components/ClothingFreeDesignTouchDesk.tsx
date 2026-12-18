import { KkPlanTouch } from '@furria/ui/KkPlanTouch';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { DESIGNER_LABEL } from '../free-design-copy';
import { ClothingFreeDesignAlerts } from './ClothingFreeDesignAlerts';
import { ClothingFreeDesignCanvas } from './ClothingFreeDesignCanvas';
import { ClothingFreeDesignFloatBar } from './ClothingFreeDesignFloatBar';
import { ClothingFreeDesignTouchDock } from './ClothingFreeDesignTouchDock';
import { ClothingFreeDesignTouchTop } from './ClothingFreeDesignTouchTop';
import { ClothingFreeDesignTray } from './ClothingFreeDesignTray';

export const ClothingFreeDesignTouchDesk: FC = () => (
  <KkPlanTouch label={DESIGNER_LABEL}>
    <KkPlanTouch.Top>
      <Stack sx={{ gap: 1 }}>
        <ClothingFreeDesignTouchTop />
        <ClothingFreeDesignAlerts />
      </Stack>
    </KkPlanTouch.Top>
    <KkPlanTouch.Canvas>
      <ClothingFreeDesignCanvas />
      <ClothingFreeDesignFloatBar />
      <ClothingFreeDesignTray />
    </KkPlanTouch.Canvas>
    <KkPlanTouch.Dock>
      <ClothingFreeDesignTouchDock />
    </KkPlanTouch.Dock>
  </KkPlanTouch>
);
