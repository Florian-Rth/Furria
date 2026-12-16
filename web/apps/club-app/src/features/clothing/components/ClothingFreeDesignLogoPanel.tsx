import { KkAlert } from '@furria/ui/KkAlert';
import { KkLogoPicker } from '@furria/ui/KkLogoPicker';
import { KkText } from '@furria/ui/KkText';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { useFreeDesignActions, useFreeDesignPanels } from '../free-design-context';
import { AREA_FULL_TEXT } from '../free-design-copy';
import {
  LOGO_LABEL,
  LOGO_UPLOAD_HINT,
  LOGO_UPLOAD_LABEL,
  LOGO_UPLOADING_LABEL,
  NO_LOGOS_TEXT,
} from '../template-copy';
import { ClothingLogoChoice } from './ClothingLogoChoice';

export const ClothingFreeDesignLogoPanel: FC = () => {
  const panels = useFreeDesignPanels();
  const actions = useFreeDesignActions();
  const logos = panels.logoChoices.map((choice) => (
    <ClothingLogoChoice
      key={choice.printLogoId}
      choice={choice}
      selected={false}
      onPick={actions.addLogo}
      onRemove={actions.askLogoHide}
    />
  ));
  const empty =
    panels.logoChoices.length === 0 ? (
      <KkText variant="body2" tone="secondary">
        {NO_LOGOS_TEXT}
      </KkText>
    ) : null;
  const full = panels.canAddLogo ? null : <KkAlert severity="info">{AREA_FULL_TEXT}</KkAlert>;
  const rejection =
    panels.uploadRejection === null ? null : (
      <KkAlert severity="error">{panels.uploadRejection}</KkAlert>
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
          busy={panels.uploading}
          onSelect={actions.chooseLogoFile}
        />
      </KkLogoPicker>
      {rejection}
      <KkText variant="caption" tone="secondary">
        {LOGO_UPLOAD_HINT}
      </KkText>
    </Stack>
  );
};
