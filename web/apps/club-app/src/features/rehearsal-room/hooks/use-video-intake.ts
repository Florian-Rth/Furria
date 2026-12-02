import { useEditor } from '../edit-context';
import {
  placedVideoTextOf,
  VIDEO_FAILED_DISMISS,
  VIDEO_UPLOAD_DISMISS,
  VIDEO_UPLOAD_RESUME_LABEL,
} from '../edit-copy';
import type { VideoIntakeChip } from '../edit-view';
import { videoIntakeChipsOf } from '../edit-view';
import type { VideoUploads } from './use-video-uploads';

export interface VideoIntakeChipView extends VideoIntakeChip {
  label: string;
  dismiss: () => void;
}

const actionLabelOf = (chip: VideoIntakeChip): string => {
  switch (chip.stage) {
    case 'uploading':
      return chip.resumable ? VIDEO_UPLOAD_RESUME_LABEL : VIDEO_UPLOAD_DISMISS;
    case 'failed':
      return VIDEO_FAILED_DISMISS;
    case 'preparing':
    case 'aligning':
    case 'placed':
      return chip.text;
  }
};

const actionOf = (chip: VideoIntakeChip, uploads: VideoUploads): (() => void) => {
  if (chip.stage === 'failed') {
    return () => {
      uploads.dismissVideos(chip.videoIds);
    };
  }

  return chip.resumable ? uploads.resume : uploads.dismiss;
};

export const useVideoIntake = (): readonly VideoIntakeChipView[] => {
  const { full, uploads, videoWrites, undo } = useEditor();
  const { align } = videoWrites;
  const offered = undo.shown?.action === 'check' ? undo.shown : null;
  const chips = videoIntakeChipsOf({
    rows: uploads.rows,
    addingMediaIds: uploads.addingMediaIds,
    videos: full.videos,
    sentMediaIds: uploads.sentMediaIds,
    dismissedIds: uploads.dismissedIds,
    aligningId: align.isPending ? (align.variables ?? null) : null,
    placed: offered === null ? null : placedVideoTextOf(offered.text, offered.fact),
  });

  return chips.map((chip) => ({
    ...chip,
    label: actionLabelOf(chip),
    dismiss: actionOf(chip, uploads),
  }));
};
