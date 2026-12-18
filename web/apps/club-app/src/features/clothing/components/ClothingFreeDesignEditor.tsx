import Box from '@mui/material/Box';
import type { FC } from 'react';
import { LOGO_ACCEPT } from '@/features/print-logos/print-logo-copy';
import {
  FreeDesignActionsContext,
  FreeDesignPanelsContext,
  FreeDesignStageContext,
} from '../free-design-context';
import type { ClothingFreeDesignPage } from '../hooks/use-clothing-free-design-page';
import { ClothingFreeDesignDesk } from './ClothingFreeDesignDesk';
import { ClothingFreeDesignDrawer } from './ClothingFreeDesignDrawer';
import { ClothingFreeDesignTouchDesk } from './ClothingFreeDesignTouchDesk';
import { ClothingLogoHideDialog } from './ClothingLogoHideDialog';

interface ClothingFreeDesignEditorProps {
  page: ClothingFreeDesignPage;
}

export const ClothingFreeDesignEditor: FC<ClothingFreeDesignEditorProps> = ({ page }) => {
  const desk = page.isTouch ? <ClothingFreeDesignTouchDesk /> : <ClothingFreeDesignDesk />;

  return (
    <FreeDesignActionsContext.Provider value={page.actions}>
      <FreeDesignPanelsContext.Provider value={page.panels}>
        <FreeDesignStageContext.Provider value={page.stage}>
          {desk}
          <ClothingFreeDesignDrawer />
        </FreeDesignStageContext.Provider>
      </FreeDesignPanelsContext.Provider>
      <ClothingLogoHideDialog hide={page.logoHide} />
      <Box
        component="input"
        type="file"
        accept={LOGO_ACCEPT}
        ref={page.upload.fileInputRef}
        onChange={page.upload.onFileChosen}
        hidden
      />
    </FreeDesignActionsContext.Provider>
  );
};
