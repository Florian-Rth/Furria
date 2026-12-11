import type { KkScreenOrigin } from '@furria/ui/screen-declaration';
import type { ActOriginSearch } from '@/features/acts/acts-origin';
import { actPagePathOf, landingOriginOf, originSearchOf } from '@/features/acts/acts-origin';
import type { ActLoad } from '@/features/acts/hooks/use-act-load';
import { useActLoad } from '@/features/acts/hooks/use-act-load';
import type { ActScreenSearch } from '@/features/acts/schemas';
import { useSpotHolding } from '../api';
import { seesSettingsOf } from '../rehearsal-access';
import type { SettingsSeats } from './use-settings-seats';
import { useSettingsSeats } from './use-settings-seats';
import type { SettingsSpread } from './use-settings-spread';
import { useSettingsSpread } from './use-settings-spread';

export interface RehearsalSettings {
  load: ActLoad;
  origin: KkScreenOrigin;
  originSearch: ActOriginSearch;
  landingPath: string | null;
  name: string;
  seats: SettingsSeats | null;
  spread: SettingsSpread;
}

export const useRehearsalSettings = (
  rawActId: string,
  search: ActScreenSearch,
): RehearsalSettings => {
  const load = useActLoad(rawActId, search);
  const { actId } = load;
  const data = load.query.data;
  const holding = useSpotHolding();
  const spread = useSettingsSpread(data, holding);
  const seats = useSettingsSeats(data, holding, spread.start);
  const viewer = data?.viewer ?? null;

  return {
    load,
    origin: actId === null ? load.away : landingOriginOf(actId, search, load.name),
    originSearch: originSearchOf(search),
    landingPath:
      actId !== null && viewer !== null && !seesSettingsOf(viewer) ? actPagePathOf(actId) : null,
    name: load.name,
    seats,
    spread,
  };
};
