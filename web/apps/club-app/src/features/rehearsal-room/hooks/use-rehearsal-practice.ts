import { canPractise } from '@furria/studio/music-timeline';
import type { KkGroupTone } from '@furria/ui/group-tone';
import type { KkRehearsalPracticeLink } from '@furria/ui/KkRehearsalPractice';
import type { KkQuietScreenAction, KkScreenOrigin } from '@furria/ui/screen-declaration';
import { useState } from 'react';
import type { ActOriginSearch } from '@/features/acts/acts-origin';
import type { ActLoad } from '@/features/acts/hooks/use-act-load';
import { useActScreenPage } from '@/features/acts/hooks/use-act-screen-page';
import type { ActScreenSearch, ActStudio } from '@/features/acts/schemas';
import { MORE_LABEL } from '../practice-copy';
import { editableOf } from '../rehearsal-access';
import { linkPropsOf } from '../rehearsal-link-props';
import { editorLinkOf } from '../rehearsal-links';

export interface PracticeSource {
  actId: number;
  studio: ActStudio;
  viewerId: number | null;
  resumeStepId: number | null;
}

export interface PracticeMenu {
  open: boolean;
  close: () => void;
  editor: KkRehearsalPracticeLink | null;
}

export interface RehearsalPractice {
  load: ActLoad;
  origin: KkScreenOrigin;
  source: PracticeSource | null;
  tone: KkGroupTone | null;
  redirectPath: string | null;
  originSearch: ActOriginSearch;
  actions: readonly [KkQuietScreenAction];
  menu: PracticeMenu;
}

export const useRehearsalPractice = (
  rawActId: string,
  search: ActScreenSearch,
): RehearsalPractice => {
  const page = useActScreenPage(rawActId, search, 'practice');
  const [menuOpen, setMenuOpen] = useState(false);
  const [settled, setSettled] = useState(false);
  const { load } = page;
  const { actId } = load;
  const data = load.query.data;
  const studio = data?.studio ?? null;
  const practisable = studio !== null && canPractise(studio);
  const editable = data !== undefined && editableOf(data.act, data.viewer);
  const away = page.access === 'hub' || (studio !== null && !practisable);
  const refreshing = load.query.isStale && load.query.isFetching;

  if (!settled && data !== undefined && !refreshing) {
    setSettled(true);
  }

  return {
    load,
    origin: page.origin,
    source:
      settled && practisable && actId !== null && data !== undefined
        ? { actId, studio, viewerId: load.viewerId, resumeStepId: data.viewer.practiceStepId }
        : null,
    tone: load.act?.group?.tone ?? null,
    redirectPath: away ? page.hubPath : null,
    originSearch: page.originSearch,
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
    menu: {
      open: menuOpen,
      close: () => {
        setMenuOpen(false);
      },
      editor:
        editable && actId !== null ? linkPropsOf(editorLinkOf(actId, page.originSearch)) : null,
    },
  };
};
