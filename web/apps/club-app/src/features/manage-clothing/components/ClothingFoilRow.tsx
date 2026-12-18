import { KkChip } from '@furria/ui/KkChip';
import { KkColourDot } from '@furria/ui/KkColourDot';
import { KkFactRow } from '@furria/ui/KkFactRow';
import type { FC } from 'react';
import { useClothingHubContext } from '../clothing-hub-context';
import {
  FOIL_IN_STOCK,
  FOIL_IN_TEMPLATES,
  FOIL_OUT_OF_STOCK,
  FOIL_RETIRED,
  MATERIAL_LABELS,
} from '../print-copy';
import type { ManagedPlotFoil } from '../print-schemas';
import { ClothingFoilRestore } from './ClothingFoilRestore';

const SEPARATOR = ' · ';

interface ClothingFoilRowProps {
  foil: ManagedPlotFoil;
}

export const ClothingFoilRow: FC<ClothingFoilRowProps> = ({ foil }) => {
  const hub = useClothingHubContext();
  const meta = [
    MATERIAL_LABELS[foil.material],
    ...(foil.isUsedByTemplates ? [FOIL_IN_TEMPLATES] : []),
  ].join(SEPARATOR);
  const span = foil.isInStock ? FOIL_IN_STOCK : FOIL_OUT_OF_STOCK;
  const chip = foil.isRetired ? (
    <KkChip size="small" tone="neutral">
      {FOIL_RETIRED}
    </KkChip>
  ) : undefined;
  const actions = foil.isRetired ? <ClothingFoilRestore plotFoilId={foil.plotFoilId} /> : undefined;
  const selected = hub.pane?.kind === 'foil' && hub.pane.plotFoilId === foil.plotFoilId;
  const open = (): void => {
    hub.openFoil(foil.plotFoilId);
  };
  const select = foil.isRetired ? undefined : open;

  return (
    <KkFactRow
      title={foil.name}
      span={span}
      meta={meta}
      thumb={<KkColourDot colour={foil.colourHex} />}
      chip={chip}
      actions={actions}
      dimmed={foil.isRetired}
      highlight={selected}
      onSelect={select}
    />
  );
};
