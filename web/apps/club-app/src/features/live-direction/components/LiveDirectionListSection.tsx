import { KkDensePanel } from '@furria/ui/KkDensePanel';
import type { FC } from 'react';
import { LIST_HEADS } from '../live-direction-copy';
import type { ListSection } from '../live-direction-view';
import { LiveDirectionEventLine } from './LiveDirectionEventLine';

interface LiveDirectionListSectionProps {
  section: ListSection;
}

export const LiveDirectionListSection: FC<LiveDirectionListSectionProps> = ({ section }) => {
  const headId = `live-direction-${section.key}`;
  const lines = section.events.map((event) => (
    <LiveDirectionEventLine key={event.eventId} event={event} />
  ));

  return (
    <KkDensePanel material="club" labelledBy={headId}>
      <KkDensePanel.Head id={headId} label={LIST_HEADS[section.key]} />
      <KkDensePanel.Lines>{lines}</KkDensePanel.Lines>
    </KkDensePanel>
  );
};
