import { KkPrintStage } from '@furria/ui/KkPrintStage';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { BACK_LABEL, FRONT_LABEL, SIDE_LABEL } from '../clothing-copy';
import type { ClothingTemplatePage } from '../hooks/use-clothing-template-page';
import type { ClothingShopArticle } from '../schemas';
import { STAGE_LABEL } from '../template-copy';

const SIDE_LABELS = { front: FRONT_LABEL, back: BACK_LABEL } as const;
const STAGE_SPAN = { maxWidth: { xs: '17rem', md: '28rem' } } as const;
const SIDES_SPAN = { alignSelf: 'center' } as const;

interface ClothingTemplateStageProps {
  page: ClothingTemplatePage;
  article: ClothingShopArticle;
}

export const ClothingTemplateStage: FC<ClothingTemplateStageProps> = ({ page, article }) => {
  const areas = page.stageAreas.map((area) => [
    <KkPrintStage.Area key={`area-${area.printAreaId}`} rect={area.rect} label={area.name} />,
    <KkPrintStage.Ink
      key={`ink-${area.printAreaId}`}
      rect={area.rect}
      printBox={area.printBox}
      layers={area.ink}
    />,
  ]);

  return (
    <Stack sx={{ gap: 1.25, minWidth: 0 }}>
      <KkPrintStage sx={STAGE_SPAN}>
        <KkPrintStage.Picture
          silhouette={article.silhouette}
          colour={page.colourHex}
          image={page.photo}
          side={page.side}
          label={article.name}
        />
        <KkPrintStage.Overlay label={STAGE_LABEL}>{areas}</KkPrintStage.Overlay>
      </KkPrintStage>
      <KkPrintStage.Sides
        label={SIDE_LABEL}
        labels={SIDE_LABELS}
        side={page.side}
        onChange={page.pickSide}
        sx={SIDES_SPAN}
      />
    </Stack>
  );
};
