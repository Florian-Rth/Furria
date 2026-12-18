import { toImageSource } from '@furria/ui/image-source';
import { KkAlert } from '@furria/ui/KkAlert';
import { KkButton } from '@furria/ui/KkButton';
import { KkPrintStage } from '@furria/ui/KkPrintStage';
import { KkText } from '@furria/ui/KkText';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { NEUTRAL_COLOUR_HEX, SAVE_LABEL } from '../clothing-hub-copy';
import { CLOTHING_HUB_SPOTS } from '../clothing-hub-help-copy';
import { usePrintAreasEditor } from '../hooks/use-print-areas-editor';
import { printBoxOf } from '../print-area-draft';
import {
  PRINT_AREA_ADD,
  PRINT_AREAS_FULL,
  PRINT_AREAS_NONE,
  PRINT_AREAS_STAGE_LABEL,
  SIDE_LABELS,
  SIDES_LABEL,
} from '../print-copy';
import type { ManagedClothingArticle } from '../schemas';
import { ClothingPrintAreaCard } from './ClothingPrintAreaCard';

const SQUARE = 1;
const STAGE_SIZES = '(min-width: 900px) 40vw, 90vw';

interface ClothingPrintAreasEditorProps {
  article: ManagedClothingArticle;
}

export const ClothingPrintAreasEditor: FC<ClothingPrintAreasEditorProps> = ({ article }) => {
  const editor = usePrintAreasEditor(article);
  const photo = editor.side === 'front' ? article.frontPhoto : article.backPhoto;
  const image = toImageSource(photo?.picture ?? null, SQUARE, STAGE_SIZES);
  const colour =
    article.variants.find((variant) => variant.isActive)?.colourHex ?? NEUTRAL_COLOUR_HEX;
  const shapes = editor.areas.map((control) => (
    <KkPrintStage.Area
      key={control.area.key}
      rect={control.area.rect}
      label={control.area.name}
      selected={control.selected}
      printBox={printBoxOf(control.area)}
      onSelect={control.select}
      onChange={control.moveRect}
    />
  ));
  const cards = editor.areas.map((control) => (
    <ClothingPrintAreaCard key={control.area.key} control={control} />
  ));
  const empty =
    editor.areas.length === 0 ? (
      <KkText variant="body2" tone="secondary">
        {PRINT_AREAS_NONE}
      </KkText>
    ) : null;
  const full = editor.canAdd ? null : (
    <KkText variant="caption" tone="secondary">
      {PRINT_AREAS_FULL}
    </KkText>
  );
  const error =
    editor.error === undefined ? null : <KkAlert severity="error">{editor.error}</KkAlert>;

  return (
    <Stack data-kk-landing={CLOTHING_HUB_SPOTS.printAreas} sx={{ gap: 2, minWidth: 0 }}>
      <KkPrintStage.Sides
        label={SIDES_LABEL}
        labels={SIDE_LABELS}
        side={editor.side}
        onChange={editor.chooseSide}
      />
      <KkPrintStage>
        <KkPrintStage.Picture
          silhouette={article.silhouette}
          colour={colour}
          image={image}
          side={editor.side}
          label={article.name}
        />
        <KkPrintStage.Overlay label={PRINT_AREAS_STAGE_LABEL} editable>
          {shapes}
        </KkPrintStage.Overlay>
      </KkPrintStage>
      {empty}
      {cards}
      <KkButton
        variant="outlined"
        disabled={!editor.canAdd}
        onClick={editor.add}
        sx={{ alignSelf: 'flex-start' }}
      >
        {PRINT_AREA_ADD}
      </KkButton>
      {full}
      {error}
      <KkButton
        variant="contained"
        disabled={!editor.dirty}
        loading={editor.saving}
        onClick={editor.save}
      >
        {SAVE_LABEL}
      </KkButton>
    </Stack>
  );
};
