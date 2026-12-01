import type { KkScreenOrigin } from '@furria/ui/screen-declaration';
import type { ActOriginSearch } from '@/features/acts/acts-origin';
import { actPagePathOf, landingOriginOf, originSearchOf } from '@/features/acts/acts-origin';
import type { ActLoad } from '@/features/acts/hooks/use-act-load';
import { useActLoad } from '@/features/acts/hooks/use-act-load';
import type { ActScreenSearch } from '@/features/acts/schemas';
import { useActMutations } from '@/features/running-order/api';
import { usePlansRunningOrder } from '@/features/running-order/hooks/use-plans-running-order';
import { useSpotHolding } from '../api';
import { seesSettingsOf } from '../rehearsal-access';
import type { SettingsName } from './use-settings-name';
import { useSettingsName } from './use-settings-name';
import type { SettingsSeats } from './use-settings-seats';
import { useSettingsSeats } from './use-settings-seats';
import type { SettingsSpread } from './use-settings-spread';
import { useSettingsSpread } from './use-settings-spread';

export interface SettingsArchive {
  archived: boolean;
  busy: boolean;
  toggle: () => void;
}

export interface RehearsalSettings {
  load: ActLoad;
  origin: KkScreenOrigin;
  originSearch: ActOriginSearch;
  landingPath: string | null;
  name: string;
  nameFlow: SettingsName;
  rename: SettingsName | null;
  seats: SettingsSeats | null;
  spread: SettingsSpread;
  archive: SettingsArchive | null;
}

export const useRehearsalSettings = (
  rawActId: string,
  search: ActScreenSearch,
): RehearsalSettings => {
  const load = useActLoad(rawActId, search);
  const { actId, act } = load;
  const data = load.query.data;
  const plans = usePlansRunningOrder();
  const mutations = useActMutations();
  const holding = useSpotHolding();
  const nameFlow = useSettingsName(act, mutations.update);
  const spread = useSettingsSpread(data, holding);
  const seats = useSettingsSeats(data, holding, spread.start);
  const viewer = data?.viewer ?? null;
  const archived = act?.archived === true;
  const renames = viewer?.canEditSettings === true && !archived && act?.closed !== true;
  const archive: SettingsArchive | null =
    act === null || viewer?.canEditSettings !== true
      ? null
      : {
          archived,
          busy: mutations.archive.isPending,
          toggle: () => {
            mutations.archive.mutate({
              actId: act.actId,
              name: act.name,
              archived: !archived,
              offersWithdrawal: !archived && plans,
            });
          },
        };

  return {
    load,
    origin: actId === null ? load.away : landingOriginOf(actId, search, load.name),
    originSearch: originSearchOf(search),
    landingPath:
      actId !== null && viewer !== null && !seesSettingsOf(viewer) ? actPagePathOf(actId) : null,
    name: load.name,
    nameFlow,
    rename: renames ? nameFlow : null,
    seats,
    spread,
    archive,
  };
};
