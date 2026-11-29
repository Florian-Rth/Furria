import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { redInk } from '../../../internal/red-ink';
import type { RehearsalRouteLink } from '../../../internal/rehearsal-link';
import { rehearsalReach } from '../../../internal/rehearsal-paint';
import { rowDividerTop } from '../../../internal/row-divider';
import type { KkIconName } from '../../../KkIcon';
import { KkIcon } from '../../../KkIcon';
import { kkTokens } from '../../../tokens';

export type KkRehearsalPracticeMenuTone = 'plain' | 'danger';

interface KkRehearsalPracticeMenuRowProps {
  label: string;
  icon: KkIconName;
  value?: string | null;
  tone?: KkRehearsalPracticeMenuTone;
  link?: RehearsalRouteLink;
  onSelect?: () => void;
}

export const KkRehearsalPracticeMenuRow: FC<KkRehearsalPracticeMenuRowProps> = ({
  label,
  icon,
  value = null,
  tone = 'plain',
  link,
  onSelect,
}) => {
  const shown =
    value === null ? null : (
      <Typography
        component="span"
        variant="body2"
        noWrap
        sx={{ minWidth: 0, ml: 'auto', fontWeight: 700, color: 'text.secondary' }}
      >
        {value}
      </Typography>
    );

  return (
    <ButtonBase
      {...link}
      onClick={onSelect}
      data-tone={tone}
      sx={[
        rehearsalReach,
        (theme) => ({
          ...rowDividerTop,
          width: '100%',
          minHeight: kkTokens.tapTarget,
          justifyContent: 'flex-start',
          gap: 1.75,
          py: 1.5,
          '&[data-tone="danger"]': redInk(theme),
          '&[data-tone="danger"] svg': { color: 'inherit' },
        }),
      ]}
    >
      <KkIcon name={icon} sx={{ color: 'text.secondary' }} />
      <Typography
        component="span"
        variant="subtitle1"
        noWrap
        sx={{ fontWeight: 700, color: 'inherit' }}
      >
        {label}
      </Typography>
      {shown}
    </ButtonBase>
  );
};
