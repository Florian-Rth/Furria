import { KkRehearsalEditorCaption } from './internal/layout/KkRehearsalEditorCaption';
import { KkRehearsalEditorChips } from './internal/layout/KkRehearsalEditorChips';
import { KkRehearsalEditorCrop } from './internal/layout/KkRehearsalEditorCrop';
import { KkRehearsalEditorList } from './internal/layout/KkRehearsalEditorList';
import { KkRehearsalEditorMain } from './internal/layout/KkRehearsalEditorMain';
import { KkRehearsalEditorMini } from './internal/layout/KkRehearsalEditorMini';
import { KkRehearsalEditorNudges } from './internal/layout/KkRehearsalEditorNudges';
import { KkRehearsalEditorOverlay } from './internal/layout/KkRehearsalEditorOverlay';
import { KkRehearsalEditorPanel } from './internal/layout/KkRehearsalEditorPanel';
import { KkRehearsalEditorPicture } from './internal/layout/KkRehearsalEditorPicture';
import { KkRehearsalEditorPlayRow } from './internal/layout/KkRehearsalEditorPlayRow';
import { KkRehearsalEditorRail } from './internal/layout/KkRehearsalEditorRail';
import { KkRehearsalEditorReadout } from './internal/layout/KkRehearsalEditorReadout';
import { KkRehearsalEditorRoot } from './internal/layout/KkRehearsalEditorRoot';
import { KkRehearsalEditorRow } from './internal/layout/KkRehearsalEditorRow';
import { KkRehearsalEditorRows } from './internal/layout/KkRehearsalEditorRows';
import { KkRehearsalEditorSection } from './internal/layout/KkRehearsalEditorSection';
import { KkRehearsalEditorSheet } from './internal/layout/KkRehearsalEditorSheet';
import { KkRehearsalEditorStage } from './internal/layout/KkRehearsalEditorStage';
import { KkRehearsalEditorTools } from './internal/layout/KkRehearsalEditorTools';
import { KkRehearsalEditorChip } from './internal/ui/KkRehearsalEditorChip';
import { KkRehearsalEditorClock } from './internal/ui/KkRehearsalEditorClock';
import { KkRehearsalEditorEdge } from './internal/ui/KkRehearsalEditorEdge';
import { KkRehearsalEditorEnlarge } from './internal/ui/KkRehearsalEditorEnlarge';
import { KkRehearsalEditorFact } from './internal/ui/KkRehearsalEditorFact';
import { KkRehearsalEditorFilePick } from './internal/ui/KkRehearsalEditorFilePick';
import { KkRehearsalEditorGo } from './internal/ui/KkRehearsalEditorGo';
import { KkRehearsalEditorHeading } from './internal/ui/KkRehearsalEditorHeading';
import { KkRehearsalEditorInsert } from './internal/ui/KkRehearsalEditorInsert';
import { KkRehearsalEditorLeave } from './internal/ui/KkRehearsalEditorLeave';
import { KkRehearsalEditorLoose } from './internal/ui/KkRehearsalEditorLoose';
import { KkRehearsalEditorMore } from './internal/ui/KkRehearsalEditorMore';
import { KkRehearsalEditorNote } from './internal/ui/KkRehearsalEditorNote';
import { KkRehearsalEditorNudge } from './internal/ui/KkRehearsalEditorNudge';
import { KkRehearsalEditorSaved } from './internal/ui/KkRehearsalEditorSaved';
import { KkRehearsalEditorShift } from './internal/ui/KkRehearsalEditorShift';
import { KkRehearsalEditorSong } from './internal/ui/KkRehearsalEditorSong';
import { KkRehearsalEditorStill } from './internal/ui/KkRehearsalEditorStill';
import { KkRehearsalEditorTile } from './internal/ui/KkRehearsalEditorTile';
import { KkRehearsalEditorTime } from './internal/ui/KkRehearsalEditorTime';
import { KkRehearsalEditorTitle } from './internal/ui/KkRehearsalEditorTitle';
import { KkRehearsalEditorUndo } from './internal/ui/KkRehearsalEditorUndo';
import { KkRehearsalEditorUpload } from './internal/ui/KkRehearsalEditorUpload';
import { KkRehearsalEditorValue } from './internal/ui/KkRehearsalEditorValue';
import { KkRehearsalEditorVersion } from './internal/ui/KkRehearsalEditorVersion';
import { KkRehearsalEditorVideo } from './internal/ui/KkRehearsalEditorVideo';

export type { KkRehearsalEditorTone } from './internal/editor-paint';
export type { KkRehearsalEditorLayout } from './internal/layout/KkRehearsalEditorRoot';
export type { KkRehearsalEditorLeaveKind } from './internal/ui/KkRehearsalEditorLeave';
export type { KkRehearsalEditorLooseKey } from './internal/ui/KkRehearsalEditorLoose';
export type { KkRehearsalEditorMove } from './internal/ui/KkRehearsalEditorMoveKey';
export type { KkRehearsalEditorSaveState } from './internal/ui/KkRehearsalEditorSaved';
export type { KkRehearsalEditorStillState } from './internal/ui/KkRehearsalEditorStill';
export type {
  KkRehearsalEditorEmphasis,
  KkRehearsalEditorTileWidth,
} from './internal/ui/KkRehearsalEditorTile';
export type { KkRehearsalEditorUploadProgress } from './internal/ui/KkRehearsalEditorUpload';
export type { KkRehearsalEditorVersionMark } from './internal/ui/KkRehearsalEditorVersion';
export type { KkRehearsalEditorVideoKey } from './internal/ui/KkRehearsalEditorVideo';

export const KkRehearsalEditor = Object.assign(KkRehearsalEditorRoot, {
  Main: KkRehearsalEditorMain,
  Panel: KkRehearsalEditorPanel,
  Mini: KkRehearsalEditorMini,
  Enlarge: KkRehearsalEditorEnlarge,
  Section: KkRehearsalEditorSection,
  Rows: KkRehearsalEditorRows,
  Heading: KkRehearsalEditorHeading,
  Time: KkRehearsalEditorTime,
  Picture: KkRehearsalEditorPicture,
  Stage: KkRehearsalEditorStage,
  PlayRow: KkRehearsalEditorPlayRow,
  Overlay: KkRehearsalEditorOverlay,
  Undo: KkRehearsalEditorUndo,
  Saved: KkRehearsalEditorSaved,
  Upload: KkRehearsalEditorUpload,
  Tools: KkRehearsalEditorTools,
  Caption: KkRehearsalEditorCaption,
  Leave: KkRehearsalEditorLeave,
  Title: KkRehearsalEditorTitle,
  Fact: KkRehearsalEditorFact,
  Row: KkRehearsalEditorRow,
  Tile: KkRehearsalEditorTile,
  Chips: KkRehearsalEditorChips,
  Chip: KkRehearsalEditorChip,
  Go: KkRehearsalEditorGo,
  More: KkRehearsalEditorMore,
  Shift: KkRehearsalEditorShift,
  Crop: KkRehearsalEditorCrop,
  Clock: KkRehearsalEditorClock,
  Note: KkRehearsalEditorNote,
  Readout: KkRehearsalEditorReadout,
  Value: KkRehearsalEditorValue,
  Nudges: KkRehearsalEditorNudges,
  Nudge: KkRehearsalEditorNudge,
  Edge: KkRehearsalEditorEdge,
  Sheet: KkRehearsalEditorSheet,
  List: KkRehearsalEditorList,
  Song: KkRehearsalEditorSong,
  Insert: KkRehearsalEditorInsert,
  Loose: KkRehearsalEditorLoose,
  Video: KkRehearsalEditorVideo,
  FilePick: KkRehearsalEditorFilePick,
  Version: KkRehearsalEditorVersion,
  Rail: KkRehearsalEditorRail,
  Still: KkRehearsalEditorStill,
});
