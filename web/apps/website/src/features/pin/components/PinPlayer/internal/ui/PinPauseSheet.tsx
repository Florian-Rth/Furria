import { KkBottomDrawer } from '@furria/ui/KkBottomDrawer';
import FirstPageIcon from '@mui/icons-material/FirstPage';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import ReplayIcon from '@mui/icons-material/Replay';
import ViewListIcon from '@mui/icons-material/ViewListOutlined';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { PIN_PAUSE_COPY } from '../../../../pin-sheet-copy';
import { useFilmPauseSheet } from '../logic/use-film-pause-sheet';
import { PinSheetLinkRow } from './PinSheetLinkRow';
import { PinSheetRow } from './PinSheetRow';

export const PinPauseSheet: FC = () => {
  const sheet = useFilmPauseSheet();

  return (
    <KkBottomDrawer
      open={sheet.open}
      label={PIN_PAUSE_COPY.label}
      closeLabel={PIN_PAUSE_COPY.close}
      onClose={sheet.onResume}
    >
      <Stack
        sx={(theme) => ({
          gap: 0.5,
          px: 2,
          pt: 1,
          pb: `calc(${theme.spacing(3)} + env(safe-area-inset-bottom))`,
          width: '100%',
          maxWidth: theme.spacing(70),
          mx: 'auto',
        })}
      >
        <PinSheetRow
          primary
          icon={<PlayArrowIcon />}
          label={PIN_PAUSE_COPY.resume}
          onClick={sheet.onResume}
        />
        <PinSheetRow
          icon={<ReplayIcon />}
          label={PIN_PAUSE_COPY.replayScene}
          onClick={sheet.onReplayScene}
        />
        <PinSheetRow
          icon={<ViewListIcon />}
          label={PIN_PAUSE_COPY.chapters}
          onClick={sheet.onChapters}
        />
        <PinSheetRow
          icon={<FirstPageIcon />}
          label={sheet.startOverLabel}
          onClick={sheet.onStartOver}
        />
        <PinSheetLinkRow label={PIN_PAUSE_COPY.website} />
      </Stack>
    </KkBottomDrawer>
  );
};
