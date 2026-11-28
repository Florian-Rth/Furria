import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Stack from '@mui/material/Stack';
import type { CSSObject, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC, ReactNode } from 'react';
import type { RehearsalRouteLink } from '../../../internal/rehearsal-link';
import { rehearsalReach } from '../../../internal/rehearsal-paint';
import { kkTokens } from '../../../tokens';
import { thumbFrame } from '../steps-paint';

const ROW_HEIGHT = 7.75;
const NUMBER_WIDTH = 3.5;

export type StepsRowState = 'rest' | 'latest';

interface KkRehearsalStepsRowProps {
  number: number;
  title: string;
  meta: string;
  mark: string | null;
  figure: ReactNode;
  state: StepsRowState;
  latestLabel: string;
  link: RehearsalRouteLink;
}

export const KkRehearsalStepsRow: FC<KkRehearsalStepsRowProps> = ({
  number,
  title,
  meta,
  mark,
  figure,
  state,
  latestLabel,
  link,
}) => {
  const latest = state === 'latest';
  const markText =
    mark === null ? null : (
      <Box component="span" sx={{ color: 'warning.dark', fontWeight: 800 }}>
        {` · ${mark}`}
      </Box>
    );
  const latestTag = latest ? (
    <Typography variant="caption" sx={{ fontWeight: 800, color: 'info.main' }}>
      {latestLabel}
    </Typography>
  ) : null;
  const latestBar = (theme: Theme): CSSObject =>
    !latest
      ? {}
      : {
          '&::before': {
            content: '""',
            position: 'absolute',
            left: 0,
            top: theme.spacing(1.25),
            bottom: theme.spacing(1.25),
            width: kkTokens.line.page,
            borderRadius: `0 ${kkTokens.radius.bar}px ${kkTokens.radius.bar}px 0`,
            backgroundColor: (theme.vars ?? theme).palette.info.main,
          },
        };

  return (
    <Box component="li">
      <ButtonBase
        {...link}
        sx={[
          rehearsalReach,
          (theme) => ({
            position: 'relative',
            width: '100%',
            minHeight: theme.spacing(ROW_HEIGHT),
            justifyContent: 'flex-start',
            gap: 1.5,
            pl: 1.25,
            pr: 1.5,
            ...latestBar(theme),
          }),
        ]}
      >
        <Box sx={thumbFrame}>{figure}</Box>
        <Typography
          variant="h4"
          component="span"
          sx={(theme) => ({
            width: theme.spacing(NUMBER_WIDTH),
            flexShrink: 0,
            textAlign: 'right',
            fontVariantNumeric: 'tabular-nums',
          })}
        >
          {number}
        </Typography>
        <Stack component="span" sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography variant="subtitle2" component="span" noWrap sx={{ fontWeight: 800 }}>
            {title}
          </Typography>
          <Typography
            variant="caption"
            component="span"
            noWrap
            sx={{ fontWeight: 600, color: 'text.secondary' }}
          >
            {meta}
            {markText}
          </Typography>
        </Stack>
        {latestTag}
      </ButtonBase>
    </Box>
  );
};
