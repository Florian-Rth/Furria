import { KkAlert } from '@furria/ui/KkAlert';
import { KkButton } from '@furria/ui/KkButton';
import { KkFormSection } from '@furria/ui/KkFormSection';
import { KkPanel } from '@furria/ui/KkPanel';
import { KkText } from '@furria/ui/KkText';
import { KkTextField } from '@furria/ui/KkTextField';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { ChangeEvent, FC } from 'react';
import { usePrintLogoKeeper } from '../hooks/use-print-logo-keeper';
import {
  LOGO_ACCEPT,
  LOGO_NAME_HINT,
  LOGO_NAME_LABEL,
  LOGO_NAME_MAX,
  LOGO_UPLOAD,
  LOGO_UPLOADING,
  NO_LOGOS,
  PRINT_LOGO_SPOTS,
} from '../print-logo-copy';
import type { PrintLogoOwner } from '../requests';
import { PrintLogoLoad } from './PrintLogoLoad';
import { PrintLogoRow } from './PrintLogoRow';

interface PrintLogoKeeperProps {
  owner: PrintLogoOwner;
}

export const PrintLogoKeeper: FC<PrintLogoKeeperProps> = ({ owner }) => {
  const keeper = usePrintLogoKeeper(owner);
  const changeName = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    keeper.setName(event.target.value);
  };
  const rows = (keeper.logos ?? []).map((logo) => (
    <PrintLogoRow
      key={logo.printLogoId}
      logo={logo}
      hiding={keeper.hidingId === logo.printLogoId}
      onHide={keeper.hide}
    />
  ));
  const list =
    keeper.logos === null ? (
      <PrintLogoLoad error={keeper.error} retrying={keeper.retrying} onRetry={keeper.retry} />
    ) : keeper.logos.length === 0 ? (
      <KkText variant="body2" tone="secondary">
        {NO_LOGOS}
      </KkText>
    ) : (
      <KkPanel>{rows}</KkPanel>
    );
  const rejection =
    keeper.rejection === null ? null : <KkAlert severity="error">{keeper.rejection}</KkAlert>;
  const uploadLabel = keeper.uploading ? LOGO_UPLOADING : LOGO_UPLOAD;

  return (
    <Stack sx={{ gap: 2.5, minWidth: 0 }}>
      {list}
      <KkFormSection title={LOGO_UPLOAD} landing={PRINT_LOGO_SPOTS.upload}>
        <KkTextField
          name="print-logo-name"
          label={LOGO_NAME_LABEL}
          value={keeper.name}
          onChange={changeName}
          maxLength={LOGO_NAME_MAX}
          helperText={LOGO_NAME_HINT}
        />
        {rejection}
        <KkButton variant="outlined" loading={keeper.uploading} onClick={keeper.chooseFile}>
          {uploadLabel}
        </KkButton>
        <Box
          component="input"
          type="file"
          accept={LOGO_ACCEPT}
          ref={keeper.fileInputRef}
          onChange={keeper.onFileChosen}
          hidden
        />
      </KkFormSection>
    </Stack>
  );
};
