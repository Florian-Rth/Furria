import { KkAlert } from '@furria/ui/KkAlert';
import { KkRetryAlert } from '@furria/ui/KkRetryAlert';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { useFreeDesignContext } from '../free-design-context';
import { NO_FOILS_TEXT } from '../free-design-copy';
import { FONTS_FAILED_TEXT, QUOTE_FAILED_TEXT } from '../template-copy';

export const ClothingFreeDesignAlerts: FC = () => {
  const page = useFreeDesignContext();
  const noFoils =
    page.foilSwatches.length === 0 ? <KkAlert severity="info">{NO_FOILS_TEXT}</KkAlert> : null;
  const fonts = page.fontsFailed ? (
    <KkRetryAlert message={FONTS_FAILED_TEXT} retrying={false} onRetry={page.retryFonts} />
  ) : null;
  const refusal =
    page.quoteRefusal === null ? null : <KkAlert severity="error">{page.quoteRefusal}</KkAlert>;
  const quote = page.quoteFailed ? (
    <KkRetryAlert
      message={QUOTE_FAILED_TEXT}
      retrying={page.quoteRetrying}
      onRetry={page.retryQuote}
    />
  ) : null;

  if (noFoils === null && fonts === null && refusal === null && quote === null) {
    return null;
  }

  return (
    <Stack sx={{ gap: 1 }}>
      {noFoils}
      {fonts}
      {refusal}
      {quote}
    </Stack>
  );
};
