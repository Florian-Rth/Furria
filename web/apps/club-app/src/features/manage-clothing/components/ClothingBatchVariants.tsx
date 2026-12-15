import { KkPanel } from '@furria/ui/KkPanel';
import { KkPanelSection } from '@furria/ui/KkPanelSection';
import { KkText } from '@furria/ui/KkText';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import type { BatchStage } from '../batch-stages';
import { NO_BATCH_VARIANTS } from '../clothing-hub-copy';
import type { BatchArticleGroup } from '../hooks/use-batch-pane';
import { ClothingBatchVariantRow } from './ClothingBatchVariantRow';

interface ClothingBatchVariantsProps {
  groups: readonly BatchArticleGroup[];
  stage: BatchStage;
}

export const ClothingBatchVariants: FC<ClothingBatchVariantsProps> = ({ groups, stage }) => {
  const showsReceived = stage === 'arrived';
  const sections = groups.map((group) => {
    const rows = group.variants.map((variant) => (
      <ClothingBatchVariantRow
        key={variant.clothingVariantId}
        variant={variant}
        showsReceived={showsReceived}
      />
    ));
    const list =
      rows.length === 0 ? (
        <KkText variant="body2" tone="secondary">
          {NO_BATCH_VARIANTS}
        </KkText>
      ) : (
        <KkPanel>{rows}</KkPanel>
      );

    return (
      <KkPanelSection key={group.clothingArticleId} title={group.name}>
        {list}
      </KkPanelSection>
    );
  });

  return <Stack sx={{ gap: 2, minWidth: 0 }}>{sections}</Stack>;
};
