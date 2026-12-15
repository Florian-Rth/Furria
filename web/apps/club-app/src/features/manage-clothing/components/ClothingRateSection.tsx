import { KkFactRow } from '@furria/ui/KkFactRow';
import { KkPanel } from '@furria/ui/KkPanel';
import { KkPanelSection } from '@furria/ui/KkPanelSection';
import type { FC } from 'react';
import { useClothingHubContext } from '../clothing-hub-context';
import { CLOTHING_HUB_SPOTS } from '../clothing-hub-help-copy';
import { useClothingSettingsQuery } from '../print-api';
import { RATE_TITLE, rateLineOf } from '../print-copy';
import { ClothingPaneLoad } from './ClothingPaneLoad';

export const ClothingRateSection: FC = () => {
  const hub = useClothingHubContext();
  const query = useClothingSettingsQuery(hub.allowed);
  const retry = (): void => {
    void query.refetch();
  };
  const selected = hub.pane?.kind === 'printRate';
  const body =
    query.data === undefined ? (
      <ClothingPaneLoad error={query.error} retrying={query.isFetching} onRetry={retry} />
    ) : (
      <KkPanel>
        <KkFactRow
          title={RATE_TITLE}
          span={rateLineOf(query.data.printRateCentsPerCm)}
          highlight={selected}
          onSelect={hub.openPrintRate}
        />
      </KkPanel>
    );

  return (
    <KkPanelSection title={RATE_TITLE} landing={CLOTHING_HUB_SPOTS.printRate}>
      {body}
    </KkPanelSection>
  );
};
