import { KkPanel } from '@furria/ui/KkPanel';
import { KkPanelSection } from '@furria/ui/KkPanelSection';
import { KkText } from '@furria/ui/KkText';
import type { FC } from 'react';
import { useClothingHubContext } from '../clothing-hub-context';
import { CLOTHING_HUB_SPOTS } from '../clothing-hub-help-copy';
import { usePlotFoilsQuery } from '../print-api';
import { FOILS_TITLE, NEW_FOIL, NO_FOILS } from '../print-copy';
import { ClothingFoilRow } from './ClothingFoilRow';
import { ClothingPaneLoad } from './ClothingPaneLoad';

export const ClothingFoilsSection: FC = () => {
  const hub = useClothingHubContext();
  const query = usePlotFoilsQuery(hub.allowed);
  const retry = (): void => {
    void query.refetch();
  };
  const foils = query.data?.foils ?? [];
  const rows = foils.map((foil) => <ClothingFoilRow key={foil.plotFoilId} foil={foil} />);
  const list =
    foils.length === 0 ? (
      <KkText variant="body2" tone="secondary">
        {NO_FOILS}
      </KkText>
    ) : (
      <KkPanel>{rows}</KkPanel>
    );
  const body =
    query.data === undefined ? (
      <ClothingPaneLoad error={query.error} retrying={query.isFetching} onRetry={retry} />
    ) : (
      list
    );
  const action = { label: NEW_FOIL, icon: 'add' as const, onClick: hub.openNewFoil };

  return (
    <KkPanelSection title={FOILS_TITLE} action={action} landing={CLOTHING_HUB_SPOTS.foils}>
      {body}
    </KkPanelSection>
  );
};
