import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import type { RehearsalRouteLink } from '../../../internal/rehearsal-link';
import { rehearsalReach } from '../../../internal/rehearsal-paint';
import { rowDividerTop } from '../../../internal/row-divider';
import type { KkIconName } from '../../../KkIcon';
import { KkIcon } from '../../../KkIcon';
import { kkTokens } from '../../../tokens';

interface KkRehearsalPracticeMenuRowProps {
  label: string;
  icon: KkIconName;
  link?: RehearsalRouteLink;
  onSelect?: () => void;
}

export const KkRehearsalPracticeMenuRow: FC<KkRehearsalPracticeMenuRowProps> = ({
  label,
  icon,
  link,
  onSelect,
}) => (
  <ButtonBase
    {...link}
    onClick={onSelect}
    sx={[
      rehearsalReach,
      {
        ...rowDividerTop,
        width: '100%',
        minHeight: kkTokens.tapTarget,
        justifyContent: 'flex-start',
        gap: 1.75,
        py: 1.5,
      },
    ]}
  >
    <KkIcon name={icon} sx={{ color: 'text.secondary' }} />
    <Typography component="span" variant="subtitle1" sx={{ fontWeight: 700 }}>
      {label}
    </Typography>
  </ButtonBase>
);
