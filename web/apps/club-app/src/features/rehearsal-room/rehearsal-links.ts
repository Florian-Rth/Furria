import type { KkQuietScreenAction } from '@furria/ui/screen-declaration';
import { ACT_EDIT_PATH, ACT_PRACTICE_PATH } from '@/features/acts/act-screens';
import type { ActOriginSearch } from '@/features/acts/acts-origin';
import { EDIT_LABEL } from './rehearsal-copy';
import { SETTINGS_TITLE } from './settings-copy';

export const STEPS_PATH = '/acts/$actId/steps';
export const STEP_PATH = '/acts/$actId/steps/$stepId';
export const SETTINGS_PATH = '/acts/$actId/settings';
export const EDIT_HISTORY_PATH = '/acts/$actId/edit/history';
export const EDIT_SONGS_PATH = '/acts/$actId/edit/songs';
export const EDIT_CROP_PATH = '/acts/$actId/edit/songs/$songId/crop';
export const EDIT_BEAT_PATH = '/acts/$actId/edit/songs/$songId/beat';
export const EDIT_TAPS_PATH = '/acts/$actId/edit/steps/new';
export const EDIT_SWAP_PATH = '/acts/$actId/edit/steps/$stepId/swap';
export const EDIT_END_PATH = '/acts/$actId/edit/end';
export const EDIT_END_WAY_PATH = '/acts/$actId/edit/end/way';
export const EDIT_END_WALK_PATH = '/acts/$actId/edit/end/walk';
export const EDIT_FORMATION_PATH = '/acts/$actId/edit/steps/$stepId/formation';
export const EDIT_WAY_PATH = '/acts/$actId/edit/steps/$stepId/way';
export const EDIT_WALK_PATH = '/acts/$actId/edit/steps/$stepId/walk';
export const EDIT_VIDEOS_PATH = '/acts/$actId/edit/videos';
export const EDIT_CHECK_PATH = '/acts/$actId/edit/videos/$videoId/check';

export interface RehearsalLink {
  to: string;
  params: Record<string, string>;
  search: ActOriginSearch;
  resetScroll?: boolean;
}

const linkOf = (to: string, actId: number, search: ActOriginSearch): RehearsalLink => ({
  to,
  params: { actId: String(actId) },
  search,
});

export const practiceLinkOf = (actId: number, search: ActOriginSearch): RehearsalLink =>
  linkOf(ACT_PRACTICE_PATH, actId, search);

export const editorLinkOf = (actId: number, search: ActOriginSearch): RehearsalLink =>
  linkOf(ACT_EDIT_PATH, actId, search);

export const editorAtStepLinkOf = (
  actId: number,
  stepId: number,
  search: ActOriginSearch,
): RehearsalLink => linkOf(ACT_EDIT_PATH, actId, { ...search, stepId });

export const stepsLinkOf = (actId: number, search: ActOriginSearch): RehearsalLink =>
  linkOf(STEPS_PATH, actId, search);

export const stepLinkOf = (
  actId: number,
  stepId: number,
  search: ActOriginSearch,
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

export const settingsLinkOf = (actId: number, search: ActOriginSearch): RehearsalLink =>
  linkOf(SETTINGS_PATH, actId, search);

export const settingsActionOf = (actId: number, onSelect: () => void): KkQuietScreenAction => ({
  id: 'settings',
  label: SETTINGS_TITLE,
  icon: 'settings',
  link: { to: SETTINGS_PATH, params: { actId: String(actId) } },
  onSelect,
});

export const editHistoryLinkOf = (actId: number, search: ActOriginSearch): RehearsalLink => ({
  ...linkOf(EDIT_HISTORY_PATH, actId, search),
  resetScroll: false,
});

export const editSongsLinkOf = (actId: number, search: ActOriginSearch): RehearsalLink => ({
  ...linkOf(EDIT_SONGS_PATH, actId, search),
  resetScroll: false,
});

export const editVideosLinkOf = (actId: number, search: ActOriginSearch): RehearsalLink => ({
  ...linkOf(EDIT_VIDEOS_PATH, actId, search),
  resetScroll: false,
});

export const editCropLinkOf = (
  actId: number,
  songId: number,
  search: ActOriginSearch,
): RehearsalLink => ({
  to: EDIT_CROP_PATH,
  params: { actId: String(actId), songId: String(songId) },
  search,
  resetScroll: false,
});

export const editBeatLinkOf = (
  actId: number,
  songId: number,
  search: ActOriginSearch,
): RehearsalLink => ({
  to: EDIT_BEAT_PATH,
  params: { actId: String(actId), songId: String(songId) },
  search,
  resetScroll: false,
});

export const editTapsLinkOf = (actId: number, search: ActOriginSearch): RehearsalLink => ({
  ...linkOf(EDIT_TAPS_PATH, actId, search),
  resetScroll: false,
});

export const editSwapLinkOf = (
  actId: number,
  stepId: number,
  search: ActOriginSearch,
): RehearsalLink => ({
  to: EDIT_SWAP_PATH,
  params: { actId: String(actId), stepId: String(stepId) },
  search,
  resetScroll: false,
});

export const editPictureLinkOf = (
  actId: number,
  stepId: number | null,
  search: ActOriginSearch,
): RehearsalLink =>
  stepId === null
    ? { ...linkOf(EDIT_END_PATH, actId, search), resetScroll: false }
    : {
        to: EDIT_FORMATION_PATH,
        params: { actId: String(actId), stepId: String(stepId) },
        search,
        resetScroll: false,
      };

export const editWayLinkOf = (
  actId: number,
  stepId: number | null,
  search: ActOriginSearch,
): RehearsalLink =>
  stepId === null
    ? { ...linkOf(EDIT_END_WAY_PATH, actId, search), resetScroll: false }
    : {
        to: EDIT_WAY_PATH,
        params: { actId: String(actId), stepId: String(stepId) },
        search,
        resetScroll: false,
      };

export const editWalkLinkOf = (
  actId: number,
  stepId: number | null,
  search: ActOriginSearch,
): RehearsalLink =>
  stepId === null
    ? { ...linkOf(EDIT_END_WALK_PATH, actId, search), resetScroll: false }
    : {
        to: EDIT_WALK_PATH,
        params: { actId: String(actId), stepId: String(stepId) },
        search,
        resetScroll: false,
      };

export const editCheckLinkOf = (
  actId: number,
  videoId: number,
  search: ActOriginSearch,
): RehearsalLink => ({
  to: EDIT_CHECK_PATH,
  params: { actId: String(actId), videoId: String(videoId) },
  search,
  resetScroll: false,
});
