import { KkChip } from '@furria/ui/KkChip';
import { KkFactRow } from '@furria/ui/KkFactRow';
import type { FC } from 'react';
import { useClothingHubContext } from '../clothing-hub-context';
import { PLACEMENT_LABELS, slotsLineOf, TEMPLATE_INACTIVE } from '../print-copy';
import type { ManagedPrintTemplate } from '../print-schemas';

const SEPARATOR = ' · ';

interface ClothingTemplateRowProps {
  template: ManagedPrintTemplate;
}

export const ClothingTemplateRow: FC<ClothingTemplateRowProps> = ({ template }) => {
  const hub = useClothingHubContext();
  const meta = template.slots.map((slot) => PLACEMENT_LABELS[slot.placement]).join(SEPARATOR);
  const chip = template.isActive ? undefined : (
    <KkChip size="small" tone="neutral">
      {TEMPLATE_INACTIVE}
    </KkChip>
  );
  const selected =
    hub.pane?.kind === 'template' && hub.pane.printTemplateId === template.printTemplateId;
  const open = (): void => {
    hub.openTemplate(template.printTemplateId);
  };

  return (
    <KkFactRow
      title={template.name}
      span={slotsLineOf(template.slots.length)}
      meta={meta}
      chip={chip}
      dimmed={!template.isActive}
      highlight={selected}
      onSelect={open}
    />
  );
};
