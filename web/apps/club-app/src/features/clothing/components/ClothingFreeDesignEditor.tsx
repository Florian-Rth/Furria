import Box from '@mui/material/Box';
import type { FC } from 'react';
import { FreeDesignContext } from '../free-design-context';
import type { ClothingFreeDesignPage } from '../hooks/use-clothing-free-design-page';
import { LOGO_ACCEPT } from '../template-copy';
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
    <FreeDesignContext.Provider value={page}>
      {desk}
      <ClothingFreeDesignDrawer />
      <ClothingLogoHideDialog hide={page.logoHide} />
      <Box
        component="input"
        type="file"
        accept={LOGO_ACCEPT}
        ref={page.upload.fileInputRef}
        onChange={page.upload.onFileChosen}
        hidden
      />
    </FreeDesignContext.Provider>
  );
};
