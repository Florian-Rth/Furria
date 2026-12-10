import { KkDensePanel } from '@furria/ui/KkDensePanel';
import type { FC } from 'react';
import { ADD_ACTS_HEAD, ADD_POINTS_HEAD } from '../live-direction-copy';
import type { AddSection } from '../live-direction-view';
import type { AddableAct } from '../schemas';
import { LiveDirectionAddLine } from './LiveDirectionAddLine';

const HEADS = { acts: ADD_ACTS_HEAD, points: ADD_POINTS_HEAD } as const;

interface LiveDirectionAddSectionProps {
  section: AddSection;
  disabled: boolean;
  onAdd: (act: AddableAct) => void;
}

export const LiveDirectionAddSection: FC<LiveDirectionAddSectionProps> = ({
  section,
  disabled,
  onAdd,
}) => {
  const headId = `live-direction-add-${section.key}`;
  const lines = section.acts.map((act) => (
    <LiveDirectionAddLine key={act.actId} act={act} disabled={disabled} onAdd={onAdd} />
  ));

  return (
    <KkDensePanel material="club" labelledBy={headId}>
      <KkDensePanel.Head id={headId} label={HEADS[section.key]} />
      <KkDensePanel.Lines>{lines}</KkDensePanel.Lines>
    </KkDensePanel>
  );
};
