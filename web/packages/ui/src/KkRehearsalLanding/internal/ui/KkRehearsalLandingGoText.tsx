import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import type { KkIconName } from '../../../KkIcon';
import { KkIcon } from '../../../KkIcon';

const HINT_SHADE = 0.85;

interface KkRehearsalLandingGoTextProps {
  icon: KkIconName;
  label: string;
  hint: string | null;
}

export const KkRehearsalLandingGoText: FC<KkRehearsalLandingGoTextProps> = ({
  icon,
  label,
  hint,
}) => {
  const hintText =
    hint === null ? null : (
      <Typography variant="subtitle2" noWrap sx={{ ml: 'auto', opacity: HINT_SHADE }}>
        {hint}
      </Typography>
    );

  return (
    <>
      <KkIcon name={icon} />
      <Typography variant="h3" component="span" sx={{ textTransform: 'uppercase' }}>
        {label}
      </Typography>
      {hintText}
    </>
  );
};
