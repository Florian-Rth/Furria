import { KkLogoPicker } from '@furria/ui/KkLogoPicker';
import { KkText } from '@furria/ui/KkText';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import type { DesignLogoChoice } from '../design-garment';
import type { TemplateSlotView } from '../hooks/use-clothing-template-page';
import {
  LOGO_LABEL,
  LOGO_UPLOAD_HINT,
  LOGO_UPLOAD_LABEL,
  LOGO_UPLOADING_LABEL,
  NO_LOGOS_TEXT,
} from '../template-copy';
import { ClothingLogoChoice } from './ClothingLogoChoice';

interface ClothingLogoChoicesProps {
  slot: TemplateSlotView;
  choices: readonly DesignLogoChoice[];
  uploading: boolean;
  onRemove: (printLogoId: number) => void;
}

export const ClothingLogoChoices: FC<ClothingLogoChoicesProps> = ({
  slot,
  choices,
  uploading,
  onRemove,
}) => {
  const logos = choices.map((choice) => (
    <ClothingLogoChoice
      key={choice.printLogoId}
      choice={choice}
      selected={choice.printLogoId === slot.printLogoId}
      onPick={slot.pickLogo}
      onRemove={onRemove}
    />
  ));
  const empty =
    choices.length === 0 ? (
      <KkText variant="body2" tone="secondary">
        {NO_LOGOS_TEXT}
      </KkText>
    ) : null;

  return (
    <Stack sx={{ gap: 1.25, minWidth: 0 }}>
      {empty}
      <KkLogoPicker label={LOGO_LABEL}>
        {logos}
        <KkLogoPicker.Add
          label={LOGO_UPLOAD_LABEL}
          busyLabel={LOGO_UPLOADING_LABEL}
          busy={uploading}
          onSelect={slot.upload}
        />
      </KkLogoPicker>
      <KkText variant="caption" tone="secondary">
        {LOGO_UPLOAD_HINT}
      </KkText>
    </Stack>
  );
};
