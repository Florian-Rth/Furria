import { KkFormSection } from '@furria/ui/KkFormSection';
import { KkSwitchRow } from '@furria/ui/KkSwitchRow';
import type { FC } from 'react';
import { SWITCH_STATE_LABELS } from '@/lib/state-chips';
import { GROUP_TOOL_LABELS } from '../group-tools';
import { GROUPS_HELP_SPOTS } from '../manage-groups-help-copy';
import type { GroupTool } from '../schemas';
import { GROUP_TOOLS } from '../schemas';

const SECTION_TITLE = 'Werkzeuge';

interface GroupKindToolsFieldProps {
  tools: readonly GroupTool[];
  onSwitch: (tool: GroupTool, on: boolean) => void;
}

export const GroupKindToolsField: FC<GroupKindToolsFieldProps> = ({ tools, onSwitch }) => {
  const rows = GROUP_TOOLS.map((tool) => {
    const checked = tools.includes(tool);
    const toggle = (on: boolean): void => {
      onSwitch(tool, on);
    };

    return (
      <KkSwitchRow
        key={tool}
        label={GROUP_TOOL_LABELS[tool]}
        checked={checked}
        onChange={toggle}
        stateLabel={SWITCH_STATE_LABELS}
      />
    );
  });

  return (
    <KkFormSection title={SECTION_TITLE} landing={GROUPS_HELP_SPOTS.kindTools}>
      {rows}
    </KkFormSection>
  );
};
