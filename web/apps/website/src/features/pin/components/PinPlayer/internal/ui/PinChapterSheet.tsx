import { KK_DARK_SCHEME_ATTRIBUTE } from '@furria/ui/theme';
import CloseIcon from '@mui/icons-material/Close';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { PIN_CHAPTER_SHEET_COPY } from '../../../../pin-sheet-copy';
import { useFilmChapters } from '../logic/use-film-chapters';
import { PinChapterRow } from './PinChapterRow';

const darkScheme = { [KK_DARK_SCHEME_ATTRIBUTE]: '' };
const TITLE_ID = 'pin-chapter-sheet-title';

export const PinChapterSheet: FC = () => {
  const sheet = useFilmChapters();

  return (
    <Dialog
      {...darkScheme}
      fullScreen
      open={sheet.open}
      onClose={sheet.onClose}
      aria-labelledby={TITLE_ID}
      slotProps={{ paper: { sx: { bgcolor: 'background.default', backgroundImage: 'none' } } }}
    >
      <Stack
        sx={(theme) => ({
          height: '100%',
          width: '100%',
          maxWidth: theme.spacing(80),
          mx: 'auto',
          color: 'text.primary',
          pt: `env(safe-area-inset-top)`,
          pb: `env(safe-area-inset-bottom)`,
        })}
      >
        <Stack
          direction="row"
          sx={{ alignItems: 'center', justifyContent: 'space-between', px: 2, py: 1 }}
        >
          <Typography id={TITLE_ID} variant="h2" component="h2">
            {PIN_CHAPTER_SHEET_COPY.title}
          </Typography>
          <Button
            color="inherit"
            startIcon={<CloseIcon />}
            onClick={sheet.onClose}
            sx={(theme) => ({ minHeight: theme.spacing(6), typography: 'subtitle1' })}
          >
            {PIN_CHAPTER_SHEET_COPY.close}
          </Button>
        </Stack>
        <Stack
          component="nav"
          sx={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            overscrollBehavior: 'contain',
            px: 1,
            gap: 0.5,
          }}
        >
          {sheet.rows.map((row) => (
            <PinChapterRow key={row.key} row={row} />
          ))}
        </Stack>
        <Stack sx={{ px: 2, py: 1.5, alignItems: 'center' }}>
          <Button
            color="inherit"
            onClick={sheet.onEnd}
            sx={(theme) => ({
              minHeight: theme.spacing(7),
              px: 3,
              typography: 'subtitle1',
              textDecoration: 'underline',
              textUnderlineOffset: theme.spacing(0.5),
            })}
          >
            {PIN_CHAPTER_SHEET_COPY.toEnd}
          </Button>
        </Stack>
      </Stack>
    </Dialog>
  );
};
