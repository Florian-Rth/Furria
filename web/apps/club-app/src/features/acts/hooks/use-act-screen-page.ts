import type { KkQuietScreenAction, KkScreenOrigin } from '@furria/ui/screen-declaration';
import { useNavigate } from '@tanstack/react-router';
import type { ActOriginSearch } from '@/features/acts/acts-origin';
import { originSearchOf } from '@/features/acts/acts-origin';
import { useSpotBehind } from '@/lib/use-spot-behind';
import { ACT_LANDING_LABEL } from '../act-page-copy';
import type { ActScreen } from '../act-screens';
import { actScreenPathOf } from '../act-screens';
import type { ActScreenAccess, ActStudioScreen } from '../act-studio';
import { actScreenAccessOf } from '../act-studio';
import { actPagePathOf, landingLinkOf, playerOriginOf } from '../acts-origin';
import type { ActScreenSearch } from '../schemas';
import type { ActLoad } from './use-act-load';
import { useActLoad } from './use-act-load';

export interface ActScreenPage {
  load: ActLoad;
  origin: KkScreenOrigin;
  actions: readonly [KkQuietScreenAction];
  access: ActScreenAccess | null;
  originSearch: ActOriginSearch;
  hubPath: string | null;
  practicePath: string | null;
  swap: (screen: ActScreen) => void;
}

export const useActScreenPage = (
  rawActId: string,
  search: ActScreenSearch,
  screen: ActStudioScreen,
): ActScreenPage => {
  const load = useActLoad(rawActId, search);
  const navigate = useNavigate();
  const behind = useSpotBehind();
  const { actId, name } = load;
  const originSearch = originSearchOf(search);
  const studio = load.query.data?.studio;
  const hubPath = actId === null ? null : actPagePathOf(actId);
  const swap = (target: ActScreen): void => {
    if (actId !== null) {
      void navigate({
        to: actScreenPathOf(actId, target),
        search: originSearch,
        replace: true,
        resetScroll: true,
      });
    }
  };
  const cardLink = actId === null ? undefined : landingLinkOf(actId, search);
  const cardAction: KkQuietScreenAction = {
    id: 'details',
    label: ACT_LANDING_LABEL,
    icon: 'info',
    link: cardLink,
    onSelect: () => {
      if (cardLink !== undefined) {
        void navigate({ ...cardLink, resetScroll: true });
      }
    },
  };

  return {
    load,
    origin: actId === null ? load.away : playerOriginOf(actId, search, behind, load.away, name),
    actions: [cardAction],
    access: studio === undefined ? null : actScreenAccessOf(studio, load.canEditStudio, screen),
    originSearch,
    hubPath,
    practicePath: actId === null ? null : actScreenPathOf(actId, { kind: 'practice' }),
    swap,
  };
};
