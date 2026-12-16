import { KkAlert } from '@furria/ui/KkAlert';
import { KkChoiceChips } from '@furria/ui/KkChoiceChips';
import { KkRetryAlert } from '@furria/ui/KkRetryAlert';
import { KkText } from '@furria/ui/KkText';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { LOGO_ACCEPT } from '@/features/print-logos/print-logo-copy';
import type { ClothingTemplatePage } from '../hooks/use-clothing-template-page';
import type { ClothingShopArticle } from '../schemas';
import {
  FONTS_FAILED_TEXT,
  GARMENT_LABEL,
  QUOTE_FAILED_TEXT,
  TEMPLATE_LABEL,
} from '../template-copy';
import { ClothingArticlePickers } from './ClothingArticlePickers';
import { ClothingLogoHideDialog } from './ClothingLogoHideDialog';
import { ClothingRestoreNoticeAlert } from './ClothingRestoreNoticeAlert';
import { ClothingTemplateSlot } from './ClothingTemplateSlot';
import { ClothingTemplateStage } from './ClothingTemplateStage';

const HALF = { xs: 12, md: 6 } as const;
const STAGE_COLUMN = {
  position: { md: 'sticky' },
  top: { md: 16 },
  alignSelf: 'flex-start',
} as const;

interface ClothingTemplateBodyProps {
  page: ClothingTemplatePage;
  article: ClothingShopArticle;
}

export const ClothingTemplateBody: FC<ClothingTemplateBodyProps> = ({ page, article }) => {
  const slots = page.slots.map((slot) => (
    <ClothingTemplateSlot key={slot.placement} slot={slot} page={page} />
  ));
  const refusal =
    page.quoteRefusal === null ? null : <KkAlert severity="error">{page.quoteRefusal}</KkAlert>;
  const fontsFailure = page.fontsFailed ? (
    <KkRetryAlert message={FONTS_FAILED_TEXT} retrying={false} onRetry={page.retryFonts} />
  ) : null;
  const quoteFailure = page.quoteFailed ? (
    <KkRetryAlert
      message={QUOTE_FAILED_TEXT}
      retrying={page.quoteRetrying}
      onRetry={page.retryQuote}
    />
  ) : null;
  const rejection =
    page.upload.rejection === null ? null : (
      <KkAlert severity="error">{page.upload.rejection}</KkAlert>
    );

  return (
    <Grid container columnSpacing={4} rowSpacing={2.5}>
      <Grid size={HALF} sx={STAGE_COLUMN}>
        <ClothingTemplateStage page={page} article={article} />
      </Grid>
      <Grid size={HALF}>
        <Stack sx={{ gap: 3, minWidth: 0 }}>
          <Stack sx={{ gap: 1 }}>
            <KkText variant="subtitle2">{TEMPLATE_LABEL}</KkText>
            <KkChoiceChips
              label={TEMPLATE_LABEL}
              choices={page.templateChoices}
              value={page.templateId}
              onChange={page.pickTemplate}
            />
          </Stack>
          <ClothingRestoreNoticeAlert
            notice={page.restoreNotice}
            onDismiss={page.dismissRestoreNotice}
          />
          {slots}
          {fontsFailure}
          {rejection}
          {refusal}
          {quoteFailure}
          <Stack sx={{ gap: 1.5 }}>
            <KkText variant="subtitle2">{GARMENT_LABEL}</KkText>
            <ClothingArticlePickers page={page} />
          </Stack>
        </Stack>
        <Box
          component="input"
          type="file"
          accept={LOGO_ACCEPT}
          ref={page.upload.fileInputRef}
          onChange={page.upload.onFileChosen}
          hidden
        />
      </Grid>
      <ClothingLogoHideDialog hide={page.logoHide} />
    </Grid>
  );
};
