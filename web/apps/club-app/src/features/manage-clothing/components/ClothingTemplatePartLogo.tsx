import { KkAlert } from '@furria/ui/KkAlert';
import { KkLogoPicker } from '@furria/ui/KkLogoPicker';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { PrintLogoLoad } from '@/features/print-logos/components/PrintLogoLoad';
import type { PrintLogoKeeping } from '@/features/print-logos/hooks/use-print-logo-keeper';
import { LOGO_ACCEPT, LOGO_UPLOADING } from '@/features/print-logos/print-logo-copy';
import { PART_LOGO_LABEL, PART_LOGO_UPLOAD } from '../print-copy';
import { ClothingTemplateLogoChoice } from './ClothingTemplateLogoChoice';

interface ClothingTemplatePartLogoProps {
  logos: PrintLogoKeeping;
  printLogoId: number | null;
  onPick: (printLogoId: number) => void;
}

export const ClothingTemplatePartLogo: FC<ClothingTemplatePartLogoProps> = ({
  logos,
  printLogoId,
  onPick,
}) => {
  if (logos.logos === null) {
    return <PrintLogoLoad error={logos.error} retrying={logos.retrying} onRetry={logos.retry} />;
  }

  const choices = logos.logos.map((logo) => (
    <ClothingTemplateLogoChoice
      key={logo.printLogoId}
      logo={logo}
      selected={logo.printLogoId === printLogoId}
      onPick={onPick}
    />
  ));
  const rejection =
    logos.rejection === null ? null : <KkAlert severity="error">{logos.rejection}</KkAlert>;

  return (
    <Stack sx={{ gap: 1.25, minWidth: 0 }}>
      <KkLogoPicker label={PART_LOGO_LABEL}>
        {choices}
        <KkLogoPicker.Add
          label={PART_LOGO_UPLOAD}
          busyLabel={LOGO_UPLOADING}
          busy={logos.uploading}
          onSelect={logos.chooseFile}
        />
      </KkLogoPicker>
      {rejection}
      <Box
        component="input"
        type="file"
        accept={LOGO_ACCEPT}
        ref={logos.fileInputRef}
        onChange={logos.onFileChosen}
        hidden
      />
    </Stack>
  );
};
