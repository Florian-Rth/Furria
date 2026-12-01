import type { KkGroupTone } from '@furria/ui/group-tone';
import type { KkRehearsalPracticeLink } from '@furria/ui/KkRehearsalPractice';
import type { KkQuietScreenAction, KkScreenOrigin } from '@furria/ui/screen-declaration';
import { useCanGoBack, useMatch, useRouter } from '@tanstack/react-router';
import { useState } from 'react';
import type { ActOriginSearch } from '@/features/acts/acts-origin';
import { actPagePathOf, landingOriginOf } from '@/features/acts/acts-origin';
import type { ActLoad } from '@/features/acts/hooks/use-act-load';
import type { ActEditSearch, ActStudio } from '@/features/acts/schemas';
import type { CastPerson } from '@/features/running-order/schemas';
import { parsePositiveId } from '@/lib/positive-id';
import { stepIdOfParam } from '../edit-view';
import { MORE_LABEL } from '../practice-copy';
import { linkPropsOf } from '../rehearsal-link-props';
import type { RehearsalLink } from '../rehearsal-links';
import {
  editBeatLinkOf,
  editCheckLinkOf,
  editCropLinkOf,
  editHistoryLinkOf,
  editorLinkOf,
  editPictureLinkOf,
  editSongsLinkOf,
  editSwapLinkOf,
  editTapsLinkOf,
  editVideosLinkOf,
  editWalkLinkOf,
  editWayLinkOf,
  settingsLinkOf,
} from '../rehearsal-links';
import { useRehearsalAct } from './use-rehearsal-act';
import type { VideoUploads } from './use-video-uploads';
import { useVideoUploads } from './use-video-uploads';

const HISTORY_ROUTE_ID = '/_app/acts_/$actId_/edit/history';
const SONGS_ROUTE_ID = '/_app/acts_/$actId_/edit/songs';
const CROP_ROUTE_ID = '/_app/acts_/$actId_/edit/songs_/$songId/crop';
const BEAT_ROUTE_ID = '/_app/acts_/$actId_/edit/songs_/$songId/beat';
const TAPS_ROUTE_ID = '/_app/acts_/$actId_/edit/steps/new';
const SWAP_ROUTE_ID = '/_app/acts_/$actId_/edit/steps/$stepId/swap';
const END_ROUTE_ID = '/_app/acts_/$actId_/edit/end';
const END_WAY_ROUTE_ID = '/_app/acts_/$actId_/edit/end_/way';
const END_WALK_ROUTE_ID = '/_app/acts_/$actId_/edit/end_/walk';
const FORMATION_ROUTE_ID = '/_app/acts_/$actId_/edit/steps/$stepId/formation';
const WAY_ROUTE_ID = '/_app/acts_/$actId_/edit/steps/$stepId/way';
const WALK_ROUTE_ID = '/_app/acts_/$actId_/edit/steps/$stepId/walk';
const VIDEOS_ROUTE_ID = '/_app/acts_/$actId_/edit/videos';
const CHECK_ROUTE_ID = '/_app/acts_/$actId_/edit/videos_/$videoId/check';
const CHILD_ROUTE_IDS: ReadonlySet<string> = new Set([
  VIDEOS_ROUTE_ID,
  CHECK_ROUTE_ID,
  WAY_ROUTE_ID,
  WALK_ROUTE_ID,
  HISTORY_ROUTE_ID,
  SONGS_ROUTE_ID,
  CROP_ROUTE_ID,
  BEAT_ROUTE_ID,
  TAPS_ROUTE_ID,
  SWAP_ROUTE_ID,
  END_ROUTE_ID,
  END_WAY_ROUTE_ID,
  END_WALK_ROUTE_ID,
  FORMATION_ROUTE_ID,
]);

export interface EditorSource {
  actId: number;
  studio: ActStudio;
  cast: readonly CastPerson[];
  viewerId: number | null;
  startStepId: number | null;
  title: string;
  tone: KkGroupTone | null;
}

export interface EditorMenu {
  open: boolean;
  close: () => void;
  history: KkRehearsalPracticeLink;
  settings: KkRehearsalPracticeLink;
  addVideo: () => void;
}

export type PicturePane = 'formation' | 'way' | 'walk';

export interface PictureRoute {
  stepId: number | null;
  pane: PicturePane;
}

export interface EditorRoutes {
  historyOpen: boolean;
  songsOpen: boolean;
  videosOpen: boolean;
  cropSongId: number | null;
  beatSongId: number | null;
  tapsOpen: boolean;
  tapsFrom: number | null;
  swapStepId: number | null;
  checkVideoId: number | null;
  picture: PictureRoute | null;
  editor: RehearsalLink | null;
  openSongs: () => void;
  openVideos: () => void;
  openCrop: (songId: number) => void;
  openBeat: (songId: number) => void;
  openTaps: (fromSeconds: number) => void;
  openSwap: (stepId: number) => void;
  openCheck: (videoId: number) => void;
  openPicture: (stepId: number | null) => void;
  showPicture: (stepId: number | null) => void;
  openWay: (stepId: number | null) => void;
  showWay: (stepId: number | null) => void;
  openWalk: (stepId: number | null) => void;
  showWalk: (stepId: number | null) => void;
  close: () => void;
}

export interface RehearsalEditor {
  load: ActLoad;
  origin: KkScreenOrigin;
  sceneKey: string;
  source: EditorSource | null;
  redirectPath: string | null;
  originSearch: ActOriginSearch;
  actions: readonly [KkQuietScreenAction];
  menu: EditorMenu | null;
  routes: EditorRoutes;
  uploads: VideoUploads;
}

interface PictureMatches {
  end: boolean;
  endWay: boolean;
  endWalk: boolean;
  formationStepId: number | null;
  wayStepId: number | null;
  walkStepId: number | null;
}

const endPaneOf = (endWay: boolean, endWalk: boolean): PicturePane => {
  if (endWay) {
    return 'way';
  }

  return endWalk ? 'walk' : 'formation';
};

const pictureRouteOf = ({
  end,
  endWay,
  endWalk,
  formationStepId,
  wayStepId,
  walkStepId,
}: PictureMatches): PictureRoute | null => {
  if (end || endWay || endWalk) {
    return { stepId: null, pane: endPaneOf(endWay, endWalk) };
  }
  if (wayStepId !== null) {
    return { stepId: wayStepId, pane: 'way' };
  }
  if (walkStepId !== null) {
    return { stepId: walkStepId, pane: 'walk' };
  }

  return formationStepId === null ? null : { stepId: formationStepId, pane: 'formation' };
};

export const useRehearsalEditor = (rawActId: string, search: ActEditSearch): RehearsalEditor => {
  const rehearsal = useRehearsalAct(rawActId, search);
  const { load, actId, editable, origin, go } = rehearsal;
  const router = useRouter();
  const canGoBack = useCanGoBack();
  const [menuOpen, setMenuOpen] = useState(false);
  const [tapsFrom, setTapsFrom] = useState<number | null>(null);
  const uploads = useVideoUploads(actId);
  const historyMatch = useMatch({ from: HISTORY_ROUTE_ID, shouldThrow: false });
  const songsMatch = useMatch({ from: SONGS_ROUTE_ID, shouldThrow: false });
  const cropMatch = useMatch({ from: CROP_ROUTE_ID, shouldThrow: false });
  const beatMatch = useMatch({ from: BEAT_ROUTE_ID, shouldThrow: false });
  const tapsMatch = useMatch({ from: TAPS_ROUTE_ID, shouldThrow: false });
  const swapMatch = useMatch({ from: SWAP_ROUTE_ID, shouldThrow: false });
  const endMatch = useMatch({ from: END_ROUTE_ID, shouldThrow: false });
  const endWayMatch = useMatch({ from: END_WAY_ROUTE_ID, shouldThrow: false });
  const endWalkMatch = useMatch({ from: END_WALK_ROUTE_ID, shouldThrow: false });
  const formationMatch = useMatch({ from: FORMATION_ROUTE_ID, shouldThrow: false });
  const formationStepId = stepIdOfParam(formationMatch?.params.stepId);
  const wayMatch = useMatch({ from: WAY_ROUTE_ID, shouldThrow: false });
  const wayStepId = stepIdOfParam(wayMatch?.params.stepId);
  const walkMatch = useMatch({ from: WALK_ROUTE_ID, shouldThrow: false });
  const walkStepId = stepIdOfParam(walkMatch?.params.stepId);
  const videosMatch = useMatch({ from: VIDEOS_ROUTE_ID, shouldThrow: false });
  const checkMatch = useMatch({ from: CHECK_ROUTE_ID, shouldThrow: false });
  const data = load.query.data;
  const studio = data?.studio ?? null;
  const away = data !== undefined && (studio === null || !editable);
  const open = (link: (id: number) => RehearsalLink): void => {
    setMenuOpen(false);
    if (actId !== null) {
      go(link(actId), false);
    }
  };

  return {
    load,
    origin: actId === null ? load.away : landingOriginOf(actId, search, load.name),
    sceneKey: `rehearsal-editor-${rawActId}`,
    source:
      actId === null || studio === null || !editable
        ? null
        : {
            actId,
            studio,
            cast: data?.act.cast ?? [],
            viewerId: load.viewerId,
            startStepId: search.stepId ?? null,
            title: load.name,
            tone: load.act?.group?.tone ?? null,
          },
    redirectPath: away && actId !== null ? actPagePathOf(actId) : null,
    originSearch: origin,
    actions: [
      {
        id: 'more',
        label: MORE_LABEL,
        icon: 'actions',
        onSelect: () => {
          setMenuOpen(true);
        },
      },
    ],
    menu:
      actId === null
        ? null
        : {
            open: menuOpen,
            close: () => {
              setMenuOpen(false);
            },
            history: linkPropsOf(editHistoryLinkOf(actId, origin)),
            settings: linkPropsOf(settingsLinkOf(actId, origin)),
            addVideo: () => {
              setMenuOpen(false);
              uploads.open();
            },
          },
    routes: {
      historyOpen: historyMatch !== undefined,
      songsOpen: songsMatch !== undefined,
      videosOpen: videosMatch !== undefined,
      cropSongId: parsePositiveId(cropMatch?.params.songId ?? ''),
      beatSongId: parsePositiveId(beatMatch?.params.songId ?? ''),
      tapsOpen: tapsMatch !== undefined,
      tapsFrom,
      swapStepId: stepIdOfParam(swapMatch?.params.stepId),
      checkVideoId: parsePositiveId(checkMatch?.params.videoId ?? ''),
      picture: pictureRouteOf({
        end: endMatch !== undefined,
        endWay: endWayMatch !== undefined,
        endWalk: endWalkMatch !== undefined,
        formationStepId,
        wayStepId,
        walkStepId,
      }),
      editor: actId === null ? null : editorLinkOf(actId, origin),
      openSongs: () => {
        open((id) => editSongsLinkOf(id, origin));
      },
      openVideos: () => {
        open((id) => editVideosLinkOf(id, origin));
      },
      openCrop: (songId) => {
        open((id) => editCropLinkOf(id, songId, origin));
      },
      openBeat: (songId) => {
        open((id) => editBeatLinkOf(id, songId, origin));
      },
      openTaps: (fromSeconds) => {
        setTapsFrom(fromSeconds);
        open((id) => editTapsLinkOf(id, origin));
      },
      openSwap: (stepId) => {
        open((id) => editSwapLinkOf(id, stepId, origin));
      },
      openCheck: (videoId) => {
        open((id) => editCheckLinkOf(id, videoId, origin));
      },
      openPicture: (stepId) => {
        open((id) => editPictureLinkOf(id, stepId, origin));
      },
      openWay: (stepId) => {
        open((id) => editWayLinkOf(id, stepId, origin));
      },
      openWalk: (stepId) => {
        open((id) => editWalkLinkOf(id, stepId, origin));
      },
      showPicture: (stepId) => {
        if (actId !== null) {
          go(editPictureLinkOf(actId, stepId, origin), true);
        }
      },
      showWay: (stepId) => {
        if (actId !== null) {
          go(editWayLinkOf(actId, stepId, origin), true);
        }
      },
      showWalk: (stepId) => {
        if (actId !== null) {
          go(editWalkLinkOf(actId, stepId, origin), true);
        }
      },
      close: () => {
        const onChildRoute = router.state.matches.some((match) =>
          CHILD_ROUTE_IDS.has(match.routeId),
        );
        if (!onChildRoute) {
          return;
        }
        if (canGoBack) {
          router.history.back();
        } else if (actId !== null) {
          go({ ...editorLinkOf(actId, origin), resetScroll: false }, true);
        }
      },
    },
    uploads,
  };
};
