import type { KkSwatch } from '@furria/ui/KkSwatchPicker';
import { KkSwatchPicker } from '@furria/ui/KkSwatchPicker';
import { KkText } from '@furria/ui/KkText';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { FOIL_LABEL, foilHeading } from '../template-copy';

interface ClothingFoilChoiceProps {
  swatches: readonly KkSwatch[];
  foilId: number;
  foilName: string;
  onChange: (plotFoilId: string) => void;
}

export const ClothingFoilChoice: FC<ClothingFoilChoiceProps> = ({
  swatches,
  foilId,
  foilName,
  onChange,
}) => {
  const heading = foilHeading(foilName);
  const value = String(foilId);

  return (
    <Stack sx={{ gap: 0.75 }}>
      <KkText variant="subtitle2">{heading}</KkText>
      <KkSwatchPicker label={FOIL_LABEL} swatches={swatches} value={value} onChange={onChange} />
    </Stack>
  );
};
