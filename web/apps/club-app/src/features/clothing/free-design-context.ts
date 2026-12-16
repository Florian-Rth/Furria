import { createContext, useContext } from 'react';
import type {
  FreeDesignActions,
  FreeDesignPanels,
  FreeDesignStage,
} from './hooks/use-clothing-free-design-page';

export const FreeDesignStageContext = createContext<FreeDesignStage | null>(null);
export const FreeDesignPanelsContext = createContext<FreeDesignPanels | null>(null);
export const FreeDesignActionsContext = createContext<FreeDesignActions | null>(null);

const OUTSIDE = 'must be used inside the free designer.';

export const useFreeDesignStage = (): FreeDesignStage => {
  const stage = useContext(FreeDesignStageContext);

  if (stage === null) {
    throw new Error(`useFreeDesignStage ${OUTSIDE}`);
  }

  return stage;
};

export const useFreeDesignPanels = (): FreeDesignPanels => {
  const panels = useContext(FreeDesignPanelsContext);

  if (panels === null) {
    throw new Error(`useFreeDesignPanels ${OUTSIDE}`);
  }

  return panels;
};

export const useFreeDesignActions = (): FreeDesignActions => {
  const actions = useContext(FreeDesignActionsContext);

  if (actions === null) {
    throw new Error(`useFreeDesignActions ${OUTSIDE}`);
  }

  return actions;
};
