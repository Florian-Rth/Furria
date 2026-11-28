import type { RehearsalModel } from '@furria/studio/rehearsal-model';
import type { KkScreenActions, KkScreenOrigin } from '@furria/ui/screen-declaration';
import { useCanGoBack, useMatch, useRouter } from '@tanstack/react-router';
import { useState } from 'react';
import { actCardOriginOf } from '@/features/acts/acts-origin';
import type { ActLoad } from '@/features/acts/hooks/use-act-load';
import type { ActScreenSearch } from '@/features/acts/schemas';
import { parsePositiveId } from '@/lib/positive-id';
import type { RehearsalLink } from '../rehearsal-links';
import { editActionOf, editorLinkOf, stepLinkOf, stepsLinkOf } from '../rehearsal-links';
import { rememberedStepIdOf } from '../rehearsal-memory';
import type { StepPicture, StepSheetView, StepsSectionView } from '../steps-view';
import { stepSheetOf, stepsSectionsOf } from '../steps-view';
import { useRehearsalAct } from './use-rehearsal-act';

const STEP_ROUTE_ID = '/_app/acts_/$actId_/steps/$stepId';

export interface RehearsalSteps {
  load: ActLoad;
  origin: KkScreenOrigin;
  model: RehearsalModel | null;
  sections: readonly StepsSectionView[];
  latestStepId: number | null;
  sheet: StepSheetView | null;
  picture: StepPicture;
  editable: boolean;
  actions: KkScreenActions | undefined;
  editorLink: RehearsalLink | null;
  swapPicture: () => void;
  switchStep: (stepId: number) => void;
  closeSheet: () => void;
  practiseFrom: ((stepId: number) => void) | null;
}

export const useRehearsalSteps = (rawActId: string, search: ActScreenSearch): RehearsalSteps => {
  const rehearsal = useRehearsalAct(rawActId, search);
  const { load, actId, model, editable, origin, go } = rehearsal;
  const router = useRouter();
  const canGoBack = useCanGoBack();
  const stepMatch = useMatch({ from: STEP_ROUTE_ID, shouldThrow: false });
  const sheetStepId = parsePositiveId(stepMatch?.params.stepId ?? '');
  const sheet = model === null ? null : stepSheetOf(model, sheetStepId);
  const [picture, setPicture] = useState<StepPicture>('video');
  const [pictureStepId, setPictureStepId] = useState(sheetStepId);

  if (pictureStepId !== sheetStepId) {
    setPictureStepId(sheetStepId);
    setPicture('video');
  }

  const openEditor = (): void => {
    rehearsal.openEditor(sheet?.step.stepId ?? null);
  };

  return {
    load,
    origin: actId === null ? load.away : actCardOriginOf(actId, search, load.name),
    model,
    sections:
      model === null || actId === null
        ? []
        : stepsSectionsOf(model, (stepId) => stepLinkOf(actId, stepId, origin)),
    latestStepId: actId === null ? null : rememberedStepIdOf(actId, load.viewerId),
    sheet,
    picture,
    editable,
    actions: actId === null || !editable ? undefined : [editActionOf(actId, openEditor)],
    editorLink: editable && actId !== null ? editorLinkOf(actId, origin) : null,
    swapPicture: () => {
      setPicture((current) => (current === 'video' ? 'stage' : 'video'));
    },
    switchStep: (stepId) => {
      if (actId !== null) {
        go(stepLinkOf(actId, stepId, origin), true);
      }
    },
    closeSheet: () => {
      if (canGoBack) {
        router.history.back();
      } else if (actId !== null) {
        go({ ...stepsLinkOf(actId, origin), resetScroll: false }, true);
      }
    },
    practiseFrom: rehearsal.practiseFrom,
  };
};
