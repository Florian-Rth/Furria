import { KkRehearsalEditorCaption } from './internal/layout/KkRehearsalEditorCaption';
import { KkRehearsalEditorCrop } from './internal/layout/KkRehearsalEditorCrop';
import { KkRehearsalEditorList } from './internal/layout/KkRehearsalEditorList';
import { KkRehearsalEditorNudges } from './internal/layout/KkRehearsalEditorNudges';
import { KkRehearsalEditorOverlay } from './internal/layout/KkRehearsalEditorOverlay';
import { KkRehearsalEditorPicture } from './internal/layout/KkRehearsalEditorPicture';
import { KkRehearsalEditorRail } from './internal/layout/KkRehearsalEditorRail';
import { KkRehearsalEditorReadout } from './internal/layout/KkRehearsalEditorReadout';
import { KkRehearsalEditorRoot } from './internal/layout/KkRehearsalEditorRoot';
import { KkRehearsalEditorRow } from './internal/layout/KkRehearsalEditorRow';
import { KkRehearsalEditorSheet } from './internal/layout/KkRehearsalEditorSheet';
import { KkRehearsalEditorTools } from './internal/layout/KkRehearsalEditorTools';
import { KkRehearsalEditorClock } from './internal/ui/KkRehearsalEditorClock';
import { KkRehearsalEditorClose } from './internal/ui/KkRehearsalEditorClose';
import { KkRehearsalEditorEdge } from './internal/ui/KkRehearsalEditorEdge';
import { KkRehearsalEditorFact } from './internal/ui/KkRehearsalEditorFact';
import { KkRehearsalEditorFilePick } from './internal/ui/KkRehearsalEditorFilePick';
import { KkRehearsalEditorGo } from './internal/ui/KkRehearsalEditorGo';
import { KkRehearsalEditorInsert } from './internal/ui/KkRehearsalEditorInsert';
import { KkRehearsalEditorLoose } from './internal/ui/KkRehearsalEditorLoose';
import { KkRehearsalEditorMore } from './internal/ui/KkRehearsalEditorMore';
import { KkRehearsalEditorNote } from './internal/ui/KkRehearsalEditorNote';
import { KkRehearsalEditorNudge } from './internal/ui/KkRehearsalEditorNudge';
import { KkRehearsalEditorSaved } from './internal/ui/KkRehearsalEditorSaved';
import { KkRehearsalEditorShift } from './internal/ui/KkRehearsalEditorShift';
import { KkRehearsalEditorSong } from './internal/ui/KkRehearsalEditorSong';
import { KkRehearsalEditorStill } from './internal/ui/KkRehearsalEditorStill';
import { KkRehearsalEditorTile } from './internal/ui/KkRehearsalEditorTile';
import { KkRehearsalEditorTitle } from './internal/ui/KkRehearsalEditorTitle';
import { KkRehearsalEditorUndo } from './internal/ui/KkRehearsalEditorUndo';
import { KkRehearsalEditorUpload } from './internal/ui/KkRehearsalEditorUpload';
import { KkRehearsalEditorValue } from './internal/ui/KkRehearsalEditorValue';
import { KkRehearsalEditorVersion } from './internal/ui/KkRehearsalEditorVersion';
import { KkRehearsalEditorVideo } from './internal/ui/KkRehearsalEditorVideo';

export type { KkRehearsalEditorTone } from './internal/editor-paint';
export type { KkRehearsalEditorLooseKey } from './internal/ui/KkRehearsalEditorLoose';
export type { KkRehearsalEditorMove } from './internal/ui/KkRehearsalEditorMoveKey';
export type { KkRehearsalEditorSaveState } from './internal/ui/KkRehearsalEditorSaved';
export type { KkRehearsalEditorStillState } from './internal/ui/KkRehearsalEditorStill';
export type { KkRehearsalEditorEmphasis } from './internal/ui/KkRehearsalEditorTile';
export type { KkRehearsalEditorVersionMark } from './internal/ui/KkRehearsalEditorVersion';
export type { KkRehearsalEditorVideoKey } from './internal/ui/KkRehearsalEditorVideo';

export const KkRehearsalEditor = Object.assign(KkRehearsalEditorRoot, {
  Picture: KkRehearsalEditorPicture,
  Overlay: KkRehearsalEditorOverlay,
  Undo: KkRehearsalEditorUndo,
  Saved: KkRehearsalEditorSaved,
  Upload: KkRehearsalEditorUpload,
  Tools: KkRehearsalEditorTools,
  Caption: KkRehearsalEditorCaption,
  Close: KkRehearsalEditorClose,
  Title: KkRehearsalEditorTitle,
  Fact: KkRehearsalEditorFact,
  Row: KkRehearsalEditorRow,
  Tile: KkRehearsalEditorTile,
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
