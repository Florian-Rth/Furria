import { KkText } from '@furria/ui/KkText';
import type { FC } from 'react';
import { useClothingHubContext } from '../clothing-hub-context';
import { usePlotFoilsQuery } from '../print-api';
import { FOIL_GONE, FOIL_PANE_TITLE, NEW_FOIL } from '../print-copy';
import { ClothingFoilForm } from './ClothingFoilForm';
import { ClothingPaneFrame } from './ClothingPaneFrame';
import { ClothingPaneLoad } from './ClothingPaneLoad';

interface ClothingFoilPaneProps {
  plotFoilId: number | null;
}

export const ClothingFoilPane: FC<ClothingFoilPaneProps> = ({ plotFoilId }) => {
  const hub = useClothingHubContext();
  const query = usePlotFoilsQuery(hub.allowed);
  const retry = (): void => {
    void query.refetch();
  };
  const title = plotFoilId === null ? NEW_FOIL : FOIL_PANE_TITLE;

  if (query.data === undefined) {
    return (
      <ClothingPaneFrame icon="shapes" title={title}>
        <ClothingPaneLoad error={query.error} retrying={query.isFetching} onRetry={retry} />
      </ClothingPaneFrame>
    );
  }

  const { foils } = query.data;
  const foil = foils.find((candidate) => candidate.plotFoilId === plotFoilId) ?? null;
  const nextSortOrder = foils.reduce((highest, held) => Math.max(highest, held.sortOrder), 0) + 1;

  if (plotFoilId !== null && (foil === null || foil.isRetired)) {
    return (
      <ClothingPaneFrame icon="shapes" title={title}>
        <KkText variant="body2" tone="secondary">
          {FOIL_GONE}
        </KkText>
      </ClothingPaneFrame>
    );
  }

  return (
    <ClothingPaneFrame icon="shapes" title={foil?.name ?? title}>
      <ClothingFoilForm foil={foil} nextSortOrder={nextSortOrder} />
    </ClothingPaneFrame>
  );
};
