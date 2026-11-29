import type { Studio, StudioVideo } from '@furria/studio/studio-schemas';
import { useState } from 'react';

export interface EditorVideos {
  selected: StudioVideo | null;
  select: (videoId: number) => void;
  show: (videoId: number) => void;
  unselect: () => void;
}

export const useEditorVideos = (studio: Studio): EditorVideos => {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selected = studio.videos.find((video) => video.videoId === selectedId) ?? null;

  return {
    selected,
    select: (videoId) => {
      setSelectedId((current) => (current === videoId ? null : videoId));
    },
    show: setSelectedId,
    unselect: () => {
      setSelectedId(null);
    },
  };
};
