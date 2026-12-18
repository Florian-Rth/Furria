import { KkButton } from '@furria/ui/KkButton';
import { KkFormSection } from '@furria/ui/KkFormSection';
import { KkText } from '@furria/ui/KkText';
import type { FC } from 'react';
import { NO_VARIANTS, SAVE_VARIANTS_LABEL, VARIANTS_TITLE } from '../clothing-hub-copy';
import { CLOTHING_HUB_SPOTS } from '../clothing-hub-help-copy';
import { useVariantsEditor } from '../hooks/use-variants-editor';
import type { ManagedClothingArticle } from '../schemas';
import { ClothingNewColour } from './ClothingNewColour';
import { ClothingNewSize } from './ClothingNewSize';
import { ClothingVariantMatrix } from './ClothingVariantMatrix';
import { ClothingVariantSizes } from './ClothingVariantSizes';

interface ClothingVariantsEditorProps {
  article: ManagedClothingArticle;
}

export const ClothingVariantsEditor: FC<ClothingVariantsEditorProps> = ({ article }) => {
  const editor = useVariantsEditor(article);
  const empty =
    editor.colourRows.length === 0 || editor.sizes.length === 0 ? (
      <KkText variant="body2" tone="secondary">
        {NO_VARIANTS}
      </KkText>
    ) : null;

  return (
    <KkFormSection title={VARIANTS_TITLE} landing={CLOTHING_HUB_SPOTS.variants}>
      {empty}
      <ClothingVariantMatrix editor={editor} />
      <ClothingVariantSizes editor={editor} />
      <ClothingNewColour editor={editor} />
      <ClothingNewSize editor={editor} />
      <KkButton
        variant="contained"
        disabled={!editor.canSave}
        loading={editor.saving}
        onClick={editor.save}
      >
        {SAVE_VARIANTS_LABEL}
      </KkButton>
    </KkFormSection>
  );
};
