import type { KkQuietScreenAction } from '@furria/ui/screen-declaration';
import type { CardLinkSearch } from '@/features/act-card/act-card-paths';
import { ACT_EDIT_PATH, ACT_PRACTICE_PATH } from '@/features/acts/act-screens';
import { EDIT_LABEL } from './rehearsal-copy';

export const STEPS_PATH = '/acts/$actId/steps';
export const STEP_PATH = '/acts/$actId/steps/$stepId';

export interface RehearsalLink {
  to: string;
  params: Record<string, string>;
  search: CardLinkSearch;
  resetScroll?: boolean;
}

const linkOf = (to: string, actId: number, search: CardLinkSearch): RehearsalLink => ({
  to,
  params: { actId: String(actId) },
  search,
});

export const practiceLinkOf = (actId: number, search: CardLinkSearch): RehearsalLink =>
  linkOf(ACT_PRACTICE_PATH, actId, search);

export const editorLinkOf = (actId: number, search: CardLinkSearch): RehearsalLink =>
  linkOf(ACT_EDIT_PATH, actId, search);

export const stepsLinkOf = (actId: number, search: CardLinkSearch): RehearsalLink =>
  linkOf(STEPS_PATH, actId, search);

export const stepLinkOf = (
  actId: number,
  stepId: number,
  search: CardLinkSearch,
): RehearsalLink => ({
  to: STEP_PATH,
  params: { actId: String(actId), stepId: String(stepId) },
  search,
  resetScroll: false,
});

export const editActionOf = (actId: number, onSelect: () => void): KkQuietScreenAction => ({
  id: 'edit',
  label: EDIT_LABEL,
  icon: 'edit',
  link: { to: ACT_EDIT_PATH, params: { actId: String(actId) } },
  onSelect,
});
