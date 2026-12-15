import { KkButton } from '@furria/ui/KkButton';
import { KkIcon } from '@furria/ui/KkIcon';
import { KkText } from '@furria/ui/KkText';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { FREE_DESIGN_ENTRY_LABEL, TEMPLATE_ENTRY_LABEL } from '../free-design-copy';
import { PERSONALISE_LABEL } from '../template-copy';

const TEMPLATE_ICON = <KkIcon name="edit" />;
const FREE_ICON = <KkIcon name="shapes" />;
const HALF = { xs: 6 } as const;
const WHOLE = { xs: 12 } as const;
const FILL = { width: '100%' } as const;

interface ClothingPersonaliseEntryProps {
  withTemplate: (() => void) | null;
  freely: (() => void) | null;
}

export const ClothingPersonaliseEntry: FC<ClothingPersonaliseEntryProps> = ({
  withTemplate,
  freely,
}) => {
  if (withTemplate === null && freely === null) {
    return null;
  }

  const span = withTemplate !== null && freely !== null ? HALF : WHOLE;
  const template =
    withTemplate === null ? null : (
      <Grid size={span}>
        <KkButton variant="outlined" startIcon={TEMPLATE_ICON} onClick={withTemplate} sx={FILL}>
          {TEMPLATE_ENTRY_LABEL}
        </KkButton>
      </Grid>
    );
  const free =
    freely === null ? null : (
      <Grid size={span}>
        <KkButton variant="outlined" startIcon={FREE_ICON} onClick={freely} sx={FILL}>
          {FREE_DESIGN_ENTRY_LABEL}
        </KkButton>
      </Grid>
    );

  return (
    <Stack sx={{ gap: 1 }}>
      <KkText variant="subtitle2">{PERSONALISE_LABEL}</KkText>
      <Grid container spacing={1}>
        {template}
        {free}
      </Grid>
    </Stack>
  );
};
