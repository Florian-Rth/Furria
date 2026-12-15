import { KkFontSample } from '@furria/ui/KkFontSample';
import type { FC } from 'react';
import { PLOT_FONT_FACES } from '@/features/clothing/plot-fonts';
import type { PlotFont } from '@/features/clothing/print-schemas';

interface ClothingFontPreviewProps {
  font: PlotFont;
  colourHex: string | null;
  sample: string;
}

export const ClothingFontPreview: FC<ClothingFontPreviewProps> = ({ font, colourHex, sample }) => {
  const face = PLOT_FONT_FACES[font];

  return (
    <KkFontSample family={face.family} weight={face.weight} ink={colourHex}>
      {sample}
    </KkFontSample>
  );
};
