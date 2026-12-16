import { KkPanel } from '@furria/ui/KkPanel';
import { KkPanelSection } from '@furria/ui/KkPanelSection';
import type { FC } from 'react';
import { useGroupsQuery } from '@/features/groups/api';
import { useGroupPrintLogoCountsQuery } from '@/features/print-logos/api';
import { useClothingHubContext } from '../clothing-hub-context';
import { CLOTHING_HUB_SPOTS } from '../clothing-hub-help-copy';
import { GROUP_LOGOS_TITLE } from '../print-copy';
import { ClothingLogoGroupRow } from './ClothingLogoGroupRow';
import { ClothingPaneLoad } from './ClothingPaneLoad';

export const ClothingLogoGroupsSection: FC = () => {
  const hub = useClothingHubContext();
  const groups = useGroupsQuery(hub.allowed);
  const logos = useGroupPrintLogoCountsQuery(hub.allowed);
  const retry = (): void => {
    void groups.refetch();
    void logos.refetch();
  };
  const countOf = (groupId: number): number =>
    logos.data?.groups.find((group) => group.groupId === groupId)?.logoCount ?? 0;
  const rows = (groups.data?.groups ?? []).map((group) => (
    <ClothingLogoGroupRow
      key={group.groupId}
      groupId={group.groupId}
      name={group.name}
      tone={group.tone}
      logoCount={countOf(group.groupId)}
    />
  ));
  const failure = groups.error ?? logos.error;
  const body =
    groups.data === undefined || logos.data === undefined ? (
      <ClothingPaneLoad
        error={failure}
        retrying={groups.isFetching || logos.isFetching}
        onRetry={retry}
      />
    ) : (
      <KkPanel>{rows}</KkPanel>
    );

  return (
    <KkPanelSection title={GROUP_LOGOS_TITLE} landing={CLOTHING_HUB_SPOTS.groupLogos}>
      {body}
    </KkPanelSection>
  );
};
