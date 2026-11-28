import type { KkScreenActions, KkScreenOrigin } from '@furria/ui/screen-declaration';
import { useMyActsQuery } from '@/features/acts/api';
import type { ActLoad } from '@/features/acts/hooks/use-act-load';
import type { ActScreenSearch } from '@/features/acts/schemas';
import type { LandingView } from '../landing-view';
import { landingViewOf } from '../landing-view';
import { editActionOf, editorLinkOf, practiceLinkOf, stepsLinkOf } from '../rehearsal-links';
import { rememberedStepIdOf } from '../rehearsal-memory';
import { useRehearsalAct } from './use-rehearsal-act';

export interface RehearsalLanding {
  load: ActLoad;
  origin: KkScreenOrigin;
  view: LandingView | null;
  editable: boolean;
  past: boolean;
  actions: KkScreenActions | undefined;
  practiseFrom: ((stepId: number) => void) | null;
}

export const useRehearsalLanding = (
  rawActId: string,
  search: ActScreenSearch,
): RehearsalLanding => {
  const rehearsal = useRehearsalAct(rawActId, search);
  const { load, actId, model, editable, origin } = rehearsal;
  const data = load.query.data;
  const myAct = useMyActsQuery().data?.acts.find((candidate) => candidate.actId === actId) ?? null;
  const view =
    data === undefined || actId === null
      ? null
      : landingViewOf({
          act: data.act,
          editable,
          model,
          myAct,
          rememberedStepId: rememberedStepIdOf(actId, load.viewerId),
          links: {
            practice: practiceLinkOf(actId, origin),
            editor: editorLinkOf(actId, origin),
            steps: stepsLinkOf(actId, origin),
          },
        });
  const openEditor = (): void => {
    rehearsal.openEditor(null);
  };

  return {
    load,
    origin: load.away,
    view,
    editable,
    past: data?.act.closed === true,
    actions: actId === null || !editable ? undefined : [editActionOf(actId, openEditor)],
    practiseFrom: rehearsal.practiseFrom,
  };
};
