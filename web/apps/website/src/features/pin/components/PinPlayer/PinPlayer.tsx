import { PinPlayerControls } from './internal/layout/PinPlayerControls';
import { PinPlayerDock } from './internal/layout/PinPlayerDock';
import { PinPlayerHelperSlot } from './internal/layout/PinPlayerHelperSlot';
import { PinPlayerRoot } from './internal/layout/PinPlayerRoot';
import { PinPlayerTop } from './internal/layout/PinPlayerTop';
import { PinPlayerTopRow } from './internal/layout/PinPlayerTopRow';
import { PinActionPill } from './internal/ui/PinActionPill';
import { PinBackButton } from './internal/ui/PinBackButton';
import { PinChapterButton } from './internal/ui/PinChapterButton';
import { PinChapterSheetLazy } from './internal/ui/PinChapterSheetLazy';
import { PinEndCardLazy } from './internal/ui/PinEndCardLazy';
import { PinFilmProgress } from './internal/ui/PinFilmProgress';
import { PinHelperLine } from './internal/ui/PinHelperLine';
import { PinLiveRegion } from './internal/ui/PinLiveRegion';
import { PinPauseButton } from './internal/ui/PinPauseButton';
import { PinPauseSheetLazy } from './internal/ui/PinPauseSheetLazy';
import { PinStoryCard } from './internal/ui/PinStoryCard';

export const PinPlayer = Object.assign(PinPlayerRoot, {
  Top: PinPlayerTop,
  TopRow: PinPlayerTopRow,
  Dock: PinPlayerDock,
  HelperSlot: PinPlayerHelperSlot,
  Controls: PinPlayerControls,
  Progress: PinFilmProgress,
  ChapterButton: PinChapterButton,
  ActionPill: PinActionPill,
  BackButton: PinBackButton,
  PauseButton: PinPauseButton,
  HelperLine: PinHelperLine,
  StoryCard: PinStoryCard,
  LiveRegion: PinLiveRegion,
  EndCard: PinEndCardLazy,
  PauseSheet: PinPauseSheetLazy,
  ChapterSheet: PinChapterSheetLazy,
});
