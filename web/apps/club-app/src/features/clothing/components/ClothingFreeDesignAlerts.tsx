import { KkAlert } from '@furria/ui/KkAlert';
import { KkRetryAlert } from '@furria/ui/KkRetryAlert';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { useFreeDesignActions, useFreeDesignPanels } from '../free-design-context';
import { NO_FOILS_TEXT } from '../free-design-copy';
import { FONTS_FAILED_TEXT, QUOTE_FAILED_TEXT } from '../template-copy';
import { ClothingRestoreNoticeAlert } from './ClothingRestoreNoticeAlert';

export const ClothingFreeDesignAlerts: FC = () => {
  const panels = useFreeDesignPanels();
  const actions = useFreeDesignActions();
  const restored =
    panels.restoreNotice === null ? null : (
      <ClothingRestoreNoticeAlert
        notice={panels.restoreNotice}
        onDismiss={actions.dismissRestoreNotice}
      />
    );
  const noFoils =
    panels.foilSwatches.length === 0 ? <KkAlert severity="info">{NO_FOILS_TEXT}</KkAlert> : null;
  const fonts = panels.fontsFailed ? (
    <KkRetryAlert message={FONTS_FAILED_TEXT} retrying={false} onRetry={actions.retryFonts} />
  ) : null;
  const refusal =
    panels.quoteRefusal === null ? null : <KkAlert severity="error">{panels.quoteRefusal}</KkAlert>;
  const quote = panels.quoteFailed ? (
    <KkRetryAlert
      message={QUOTE_FAILED_TEXT}
      retrying={panels.quoteRetrying}
      onRetry={actions.retryQuote}
    />
  ) : null;

  if (
    restored === null &&
    noFoils === null &&
    fonts === null &&
    refusal === null &&
    quote === null
  ) {
    return null;
  }

  return (
    <Stack sx={{ gap: 1 }}>
      {restored}
      {noFoils}
      {fonts}
      {refusal}
      {quote}
    </Stack>
  );
};
