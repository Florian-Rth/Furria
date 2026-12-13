import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { CSSObject, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC, PropsWithChildren } from 'react';
import { KkButton } from '../../../KkButton';
import { KkIcon } from '../../../KkIcon';
import type { KkPanelAction } from '../../../panel-action';
import { kkTokens } from '../../../tokens';
import {
  deskEyebrowPaint,
  deskPanelPaint,
  deskRulePaint,
  LIVE_DESK_HEAD_HEIGHT,
  LIVE_DESK_WIDE,
} from '../live-desk-paint';

const panelPaintOf =
  (fill: boolean) =>
  (theme: Theme): CSSObject => ({
    ...deskPanelPaint(theme),
    [theme.breakpoints.up(LIVE_DESK_WIDE)]: fill ? { flex: 1, minHeight: 0 } : { flexShrink: 0 },
  });

const headPaint = (theme: Theme): CSSObject => ({
  ...deskRulePaint(theme),
  flexShrink: 0,
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 1.5,
  minHeight: LIVE_DESK_HEAD_HEIGHT,
  pl: 2,
  pr: 1,
  borderBottomWidth: kkTokens.line.hair,
});

const FLUSH_LIST: CSSObject = {
  '& [data-kk-numbered-list]': {
    borderWidth: 0,
    borderRadius: 0,
    boxShadow: 'none',
    bgcolor: 'transparent',
  },
  '& [data-kk-numbered-list] > [data-kk-numbered-line]': {
    borderRadius: 0,
  },
  '& [data-kk-numbered-list] > [data-kk-numbered-line]:last-of-type': {
    borderBottomWidth: kkTokens.line.hair,
    borderBottomStyle: 'solid',
    borderBottomColor: 'divider',
  },
};

const bodyPaintOf =
  (fill: boolean, flush: boolean) =>
  (theme: Theme): CSSObject => ({
    minWidth: 0,
    ...(flush ? FLUSH_LIST : {}),
    [theme.breakpoints.up(LIVE_DESK_WIDE)]: fill
      ? { flex: 1, minHeight: 0, overflowY: 'auto', overscrollBehavior: 'contain' }
      : {},
  });

const NO_ACTIONS: readonly KkPanelAction[] = [];

interface KkLiveDeskPanelProps extends PropsWithChildren {
  label: string;
  meta?: string;
  actions?: readonly KkPanelAction[];
  fill?: boolean;
  flush?: boolean;
  landing?: string;
}

export const KkLiveDeskPanel: FC<KkLiveDeskPanelProps> = ({
  label,
  meta,
  actions = NO_ACTIONS,
  fill = false,
  flush = false,
  landing,
  children,
}) => {
  const metaPart =
    meta === undefined ? null : (
      <Typography
        component="span"
        noWrap
        sx={{ typography: 'caption', fontWeight: 700, color: 'text.secondary', pr: 1 }}
      >
        {meta}
      </Typography>
    );
  const actionParts = actions.map((action) => (
    <KkButton
      key={action.label}
      size="small"
      variant={action.emphasis === 'quiet' ? 'text' : 'outlined'}
      startIcon={action.icon === undefined ? undefined : <KkIcon name={action.icon} size="small" />}
      component={action.component}
      to={action.to}
      params={action.params}
      search={action.search}
      onClick={action.onClick}
      disabled={action.disabled}
      ariaLabel={action.ariaLabel}
    >
      {action.label}
    </KkButton>
  ));

  return (
    <Stack
      component="section"
      aria-label={label}
      data-kk-live-desk-panel
      data-kk-landing={landing}
      sx={panelPaintOf(fill)}
    >
      <Stack direction="row" sx={headPaint}>
        <Typography
          component="h2"
          variant="overline"
          sx={[deskEyebrowPaint, { minWidth: 0, whiteSpace: 'normal', lineHeight: 1.4, py: 1 }]}
        >
          {label}
        </Typography>
        <Stack direction="row" sx={{ alignItems: 'center', gap: 0.5, minWidth: 0 }}>
          {metaPart}
          {actionParts}
        </Stack>
      </Stack>
      <Box sx={bodyPaintOf(fill, flush)}>{children}</Box>
    </Stack>
  );
};
