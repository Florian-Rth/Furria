import { KkRehearsalGuide } from '@furria/ui/KkRehearsalGuide';
import { KkSheet } from '@furria/ui/KkSheet';
import type { KkSheetAction } from '@furria/ui/sheet-actions';
import { useKkSheetCommands } from '@furria/ui/sheet-store';
import { Link } from '@tanstack/react-router';
import type { FC } from 'react';
import { ACT_PAGE_PATH } from '@/features/acts/acts-origin';
import {
  BETA_BADGE,
  INFO_NOTE,
  INFO_OPEN_LABEL,
  INFO_POINTS,
  INFO_SHEET_ID,
  INFO_SHEET_TITLE,
  SHEET_CLOSE,
} from '../hub-dances-copy';
import type { GroupDance } from '../schemas';

interface HubDanceInfoSheetProps {
  dance: GroupDance | null;
}

export const HubDanceInfoSheet: FC<HubDanceInfoSheetProps> = ({ dance }) => {
  const sheets = useKkSheetCommands();
  const open: KkSheetAction | undefined =
    dance === null
      ? undefined
      : {
          label: INFO_OPEN_LABEL,
          component: Link,
          to: ACT_PAGE_PATH,
          params: { actId: String(dance.actId) },
          onClick: sheets.close,
        };

  return (
    <KkSheet id={INFO_SHEET_ID} title={INFO_SHEET_TITLE} closeLabel={SHEET_CLOSE}>
      <KkSheet.Body>
        <KkRehearsalGuide>
          <KkRehearsalGuide.Sketch />
          <KkRehearsalGuide.Points>
            <KkRehearsalGuide.Point icon="music" title={INFO_POINTS.music.title}>
              {INFO_POINTS.music.text}
            </KkRehearsalGuide.Point>
            <KkRehearsalGuide.Point icon="person" title={INFO_POINTS.spot.title}>
              {INFO_POINTS.spot.text}
            </KkRehearsalGuide.Point>
            <KkRehearsalGuide.Point icon="play" title={INFO_POINTS.practice.title}>
              {INFO_POINTS.practice.text}
            </KkRehearsalGuide.Point>
          </KkRehearsalGuide.Points>
          <KkRehearsalGuide.Note badge={BETA_BADGE}>{INFO_NOTE}</KkRehearsalGuide.Note>
        </KkRehearsalGuide>
      </KkSheet.Body>
      <KkSheet.Actions primary={open} />
    </KkSheet>
  );
};
