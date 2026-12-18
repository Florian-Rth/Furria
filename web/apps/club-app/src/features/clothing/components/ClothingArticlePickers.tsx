import { KkSizePicker } from '@furria/ui/KkSizePicker';
import { KkSwatchPicker } from '@furria/ui/KkSwatchPicker';
import { KkText } from '@furria/ui/KkText';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { COLOUR_LABEL, colourHeading, SIZE_LABEL, SIZE_MUTED_LABEL } from '../clothing-copy';
import type { ClothingArticlePage } from '../hooks/use-clothing-article-page';

type VariantPicking = Pick<
  ClothingArticlePage,
  'swatches' | 'colourName' | 'pickColour' | 'sizes' | 'size' | 'pickSize'
>;

interface ClothingArticlePickersProps {
  page: VariantPicking;
}

export const ClothingArticlePickers: FC<ClothingArticlePickersProps> = ({ page }) => {
  const colourTitle = page.colourName === null ? COLOUR_LABEL : colourHeading(page.colourName);

  return (
    <Stack sx={{ gap: 2.5 }}>
      <Stack sx={{ gap: 0.75 }}>
        <KkText variant="subtitle2">{colourTitle}</KkText>
        <KkSwatchPicker
          label={COLOUR_LABEL}
          swatches={page.swatches}
          value={page.colourName}
          onChange={page.pickColour}
        />
      </Stack>
      <Stack sx={{ gap: 1 }}>
        <KkText variant="subtitle2">{SIZE_LABEL}</KkText>
        <KkSizePicker
          label={SIZE_LABEL}
          sizes={page.sizes}
          mutedLabel={SIZE_MUTED_LABEL}
          value={page.size}
          onChange={page.pickSize}
        />
      </Stack>
    </Stack>
  );
};
