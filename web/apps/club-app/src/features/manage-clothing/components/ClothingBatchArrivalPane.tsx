import { KkAlert } from '@furria/ui/KkAlert';
import { KkButton } from '@furria/ui/KkButton';
import { KkPanel } from '@furria/ui/KkPanel';
import { KkPanelSection } from '@furria/ui/KkPanelSection';
import { KkText } from '@furria/ui/KkText';
import type { FC } from 'react';
import {
  ARRIVAL_SUBMIT,
  ARRIVAL_TITLE,
  BATCH_NOT_ORDERED,
  NO_ARRIVAL_VARIANTS,
} from '../clothing-hub-copy';
import { useArrivalPane } from '../hooks/use-arrival-pane';
import { ClothingArrivalConfirm } from './ClothingArrivalConfirm';
import { ClothingArrivalRow } from './ClothingArrivalRow';
import { ClothingPaneFrame } from './ClothingPaneFrame';
import { ClothingPaneLoad } from './ClothingPaneLoad';

interface ClothingBatchArrivalPaneProps {
  clothingBatchId: number;
}

export const ClothingBatchArrivalPane: FC<ClothingBatchArrivalPaneProps> = ({
  clothingBatchId,
}) => {
  const pane = useArrivalPane(clothingBatchId);
  const { batch } = pane;

  if (batch === undefined) {
    return (
      <ClothingPaneFrame icon="inbox" title={ARRIVAL_TITLE}>
        <ClothingPaneLoad error={pane.error} retrying={pane.retrying} onRetry={pane.retry} />
      </ClothingPaneFrame>
    );
  }

  if (batch.state !== 'ordered') {
    return (
      <ClothingPaneFrame icon="inbox" title={ARRIVAL_TITLE} context={batch.title}>
        <KkText variant="body2" tone="secondary">
          {BATCH_NOT_ORDERED}
        </KkText>
      </ClothingPaneFrame>
    );
  }

  const sections = pane.groups.map((group) => {
    const rows = group.rows.map((row) => (
      <ClothingArrivalRow
        key={row.variant.clothingVariantId}
        row={row}
        onChange={pane.setReceived}
      />
    ));

    return (
      <KkPanelSection key={group.clothingArticleId} title={group.name}>
        <KkPanel>{rows}</KkPanel>
      </KkPanelSection>
    );
  });
  const empty =
    pane.groups.length === 0 ? (
      <KkText variant="body2" tone="secondary">
        {NO_ARRIVAL_VARIANTS}
      </KkText>
    ) : null;
  const rejection =
    pane.rejection === null ? null : <KkAlert severity="error">{pane.rejection}</KkAlert>;

  return (
    <ClothingPaneFrame icon="inbox" title={ARRIVAL_TITLE} context={batch.title}>
      {empty}
      {sections}
      {rejection}
      <KkButton
        variant="contained"
        size="large"
        disabled={!pane.canSubmit}
        loading={pane.submitting}
        onClick={pane.ask}
      >
        {ARRIVAL_SUBMIT}
      </KkButton>
      <ClothingArrivalConfirm pane={pane} />
    </ClothingPaneFrame>
  );
};
