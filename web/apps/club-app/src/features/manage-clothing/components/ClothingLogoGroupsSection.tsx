import { KkPanel } from '@furria/ui/KkPanel';
import { KkPanelSection } from '@furria/ui/KkPanelSection';
import type { FC } from 'react';
import { useGroupsQuery } from '@/features/groups/api';
import { useGroupPrintLogoCountsQuery, usePrintLogosQuery } from '@/features/print-logos/api';
import { useClothingHubContext } from '../clothing-hub-context';
import { CLOTHING_HUB_SPOTS } from '../clothing-hub-help-copy';
import { LOGOS_TITLE } from '../print-copy';
import { ClothingClubLogosRow } from './ClothingClubLogosRow';
import { ClothingLogoGroupRow } from './ClothingLogoGroupRow';
import { ClothingPaneLoad } from './ClothingPaneLoad';

const CLUB = { kind: 'club' } as const;

export const ClothingLogoGroupsSection: FC = () => {
  const hub = useClothingHubContext();
  const groups = useGroupsQuery(hub.allowed);
  const logos = useGroupPrintLogoCountsQuery(hub.allowed);
  const club = usePrintLogosQuery(CLUB, hub.allowed);
  const retry = (): void => {
    void groups.refetch();
    void logos.refetch();
    void club.refetch();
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
  const failure = groups.error ?? logos.error ?? club.error;
  const body =
    groups.data === undefined || logos.data === undefined || club.data === undefined ? (
      <ClothingPaneLoad
        error={failure}
        retrying={groups.isFetching || logos.isFetching || club.isFetching}
        onRetry={retry}
      />
    ) : (
      <KkPanel>
        <ClothingClubLogosRow logoCount={club.data.logos.length} />
        {rows}
      </KkPanel>
    );

  return (
    <KkPanelSection title={LOGOS_TITLE} landing={CLOTHING_HUB_SPOTS.groupLogos}>
      {body}
    </KkPanelSection>
  );
};
