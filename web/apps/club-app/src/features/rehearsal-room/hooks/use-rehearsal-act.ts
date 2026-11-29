import type { RehearsalModel } from '@furria/studio/rehearsal-model';
import { rehearsalModelOf } from '@furria/studio/rehearsal-model';
import { useNavigate } from '@tanstack/react-router';
import type { ActOriginSearch } from '@/features/acts/acts-origin';
import { originSearchOf } from '@/features/acts/acts-origin';
import type { ActLoad } from '@/features/acts/hooks/use-act-load';
import { useActLoad } from '@/features/acts/hooks/use-act-load';
import type { ActScreenSearch } from '@/features/acts/schemas';
import { usePracticePosition } from '../api';
import { editableOf } from '../rehearsal-access';
import type { RehearsalLink } from '../rehearsal-links';
import { editorAtStepLinkOf, editorLinkOf, practiceLinkOf } from '../rehearsal-links';

export interface RehearsalAct {
  load: ActLoad;
  actId: number | null;
  model: RehearsalModel | null;
  editable: boolean;
  origin: ActOriginSearch;
  go: (link: RehearsalLink, replace: boolean) => void;
  practiseFrom: ((stepId: number) => void) | null;
  openEditor: (stepId: number | null) => void;
}

export const useRehearsalAct = (rawActId: string, search: ActScreenSearch): RehearsalAct => {
  const load = useActLoad(rawActId, search);
  const navigate = useNavigate();
  const { actId, viewerId } = load;
  const data = load.query.data;
  const studio = data?.studio ?? null;
  const model = studio === null ? null : rehearsalModelOf(studio, viewerId);
  const origin = originSearchOf(search);
  const savePosition = usePracticePosition(actId, viewerId);

  const go = (link: RehearsalLink, replace: boolean): void => {
    void navigate({
      to: link.to,
      params: link.params,
      search: link.search,
      replace,
      resetScroll: link.resetScroll ?? true,
    });
  };
  const practise = (practisedActId: number, stepId: number): void => {
    savePosition(stepId);
    go(practiceLinkOf(practisedActId, origin), false);
  };

  return {
    load,
    actId,
    model,
    editable: data === undefined ? false : editableOf(data.act, data.viewer),
    origin,
    go,
    practiseFrom:
      actId === null || model?.practisable !== true
        ? null
        : (stepId) => {
            practise(actId, stepId);
          },
    openEditor: (stepId) => {
      if (actId !== null) {
        go(
          stepId === null ? editorLinkOf(actId, origin) : editorAtStepLinkOf(actId, stepId, origin),
          false,
        );
      }
    },
  };
};
