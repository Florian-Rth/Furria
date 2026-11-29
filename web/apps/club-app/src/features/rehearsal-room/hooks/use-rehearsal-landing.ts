import type { KkScreenActions, KkScreenOrigin } from '@furria/ui/screen-declaration';
import { shownActionsOf } from '@/features/acts/act-screen-actions';
import { useMyActsQuery } from '@/features/acts/api';
import type { ActLoad } from '@/features/acts/hooks/use-act-load';
import type { ActScreenSearch } from '@/features/acts/schemas';
import type { LandingView } from '../landing-view';
import { landingViewOf } from '../landing-view';
import { seesSettingsOf } from '../rehearsal-access';
import {
  editActionOf,
  editorLinkOf,
  practiceLinkOf,
  settingsActionOf,
  settingsLinkOf,
  stepsLinkOf,
} from '../rehearsal-links';
import { rememberedStepIdOf } from '../rehearsal-memory';
import { useRehearsalAct } from './use-rehearsal-act';

export interface RehearsalLanding {
  load: ActLoad;
  origin: KkScreenOrigin;
  view: LandingView | null;
  editable: boolean;
  configurable: boolean;
  past: boolean;
  actions: KkScreenActions | undefined;
  practiseFrom: ((stepId: number) => void) | null;
}

export const useRehearsalLanding = (
  rawActId: string,
  search: ActScreenSearch,
): RehearsalLanding => {
  const rehearsal = useRehearsalAct(rawActId, search);
  const { load, actId, model, editable, origin, go } = rehearsal;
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
  const configurable = data !== undefined && seesSettingsOf(data.viewer);
  const openEditor = (): void => {
    rehearsal.openEditor(null);
  };
  const openSettings = (): void => {
    if (actId !== null) {
      go(settingsLinkOf(actId, origin), false);
    }
  };

  return {
    load,
    origin: load.away,
    view,
    editable,
    configurable,
    past: data?.act.closed === true,
    actions:
      actId === null
        ? undefined
        : shownActionsOf([
            editable ? editActionOf(actId, openEditor) : null,
            configurable ? settingsActionOf(actId, openSettings) : null,
          ]),
    practiseFrom: rehearsal.practiseFrom,
  };
};
