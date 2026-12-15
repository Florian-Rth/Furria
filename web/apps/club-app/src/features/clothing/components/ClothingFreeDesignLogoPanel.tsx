import { KkAlert } from '@furria/ui/KkAlert';
import { KkLogoPicker } from '@furria/ui/KkLogoPicker';
import { KkText } from '@furria/ui/KkText';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { useFreeDesignContext } from '../free-design-context';
import { AREA_FULL_TEXT } from '../free-design-copy';
import {
  LOGO_LABEL,
  LOGO_UPLOAD_HINT,
  LOGO_UPLOAD_LABEL,
  LOGO_UPLOADING_LABEL,
  NO_LOGOS_TEXT,
} from '../template-copy';
import { ClothingFreeLogoChoice } from './ClothingFreeLogoChoice';

export const ClothingFreeDesignLogoPanel: FC = () => {
  const page = useFreeDesignContext();
  const logos = page.logoChoices.map((choice) => (
    <ClothingFreeLogoChoice
      key={choice.printLogoId}
      choice={choice}
      onPick={page.addLogo}
      onRemove={page.logoHide.ask}
    />
  ));
  const empty =
    page.logoChoices.length === 0 ? (
      <KkText variant="body2" tone="secondary">
        {NO_LOGOS_TEXT}
      </KkText>
    ) : null;
  const full = page.canAddLogo ? null : <KkAlert severity="info">{AREA_FULL_TEXT}</KkAlert>;
  const rejection =
    page.upload.rejection === null ? null : (
      <KkAlert severity="error">{page.upload.rejection}</KkAlert>
    );

  return (
    <Stack sx={{ gap: 1.25, minWidth: 0 }}>
      {full}
      {empty}
      <KkLogoPicker label={LOGO_LABEL}>
        {logos}
        <KkLogoPicker.Add
          label={LOGO_UPLOAD_LABEL}
          busyLabel={LOGO_UPLOADING_LABEL}
          busy={page.upload.uploading}
          onSelect={page.upload.chooseFile}
        />
      </KkLogoPicker>
      {rejection}
      <KkText variant="caption" tone="secondary">
        {LOGO_UPLOAD_HINT}
      </KkText>
    </Stack>
  );
};
