import type { GroupTool } from './schemas';
import { GROUP_TOOLS } from './schemas';

export const GROUP_TOOL_LABELS: Record<GroupTool, string> = {
  rehearsalRoom: 'Probenraum',
};

const NO_TOOLS_LINE = 'Keine';

export const toGroupToolsLine = (tools: readonly GroupTool[]): string =>
  tools.length === 0 ? NO_TOOLS_LINE : tools.map((tool) => GROUP_TOOL_LABELS[tool]).join(', ');

export const withGroupToolSwitched = (
  tools: readonly GroupTool[],
  switched: GroupTool,
  on: boolean,
): GroupTool[] => GROUP_TOOLS.filter((tool) => (tool === switched ? on : tools.includes(tool)));
