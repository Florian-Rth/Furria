import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { NO_VIDEOS, VIDEO_ADD, VIDEOS_TITLE } from '../edit-copy';
import { useVideoList } from '../hooks/use-video-list';

interface RehearsalEditVideoListProps {
  onShow: (videoId: number) => void;
}

export const RehearsalEditVideoList: FC<RehearsalEditVideoListProps> = ({ onShow }) => {
  const list = useVideoList(onShow);
  const rows = list.rows.map((row) => (
    <KkRehearsalEditor.Video
      key={row.key}
      title={row.title}
      meta={row.meta}
      tone={row.tone}
      show={row.show}
      check={row.check}
      remove={row.remove}
      busy={list.busy}
    />
  ));
  const empty =
    list.rows.length === 0 && list.uploads === null ? (
      <KkRehearsalEditor.Note text={NO_VIDEOS} tone="quiet" />
    ) : null;
  const uploadTone = list.uploads?.failed === true ? 'gold' : 'quiet';
  const uploading =
    list.uploads === null ? null : (
      <KkRehearsalEditor.Note text={list.uploads.text} tone={uploadTone} />
    );

  return (
    <>
      {empty}
      <KkRehearsalEditor.List label={VIDEOS_TITLE}>
        {rows}
        <KkRehearsalEditor.Insert
          text={VIDEO_ADD}
          label={VIDEO_ADD}
          disabled={false}
          onPress={list.add}
        />
      </KkRehearsalEditor.List>
      {uploading}
    </>
  );
};
