import { KkNumberedList } from '@furria/ui/KkNumberedList';
import type { FC } from 'react';
import type { CatalogueGroupRow } from '../planner-catalogue';
import { catalogueCheckOf } from '../planner-catalogue-check';
import { usePlanner } from '../planner-context';
import { ADD_LABEL, NO_ACT_YET_FACT } from '../planner-copy';
import { PlannerLineMark } from './PlannerLineMark';

interface PlannerCatalogueGroupRowProps {
  row: CatalogueGroupRow;
}

export const PlannerCatalogueGroupRow: FC<PlannerCatalogueGroupRowProps> = ({ row }) => {
  const planner = usePlanner();
  const check = catalogueCheckOf(planner.rowStateOf(row.key));
  const toggle = (): void => {
    planner.toggle(row);
  };
  const group = row.group;
  const markAct = { name: group.name, group };

  return (
    <KkNumberedList.Row
      rowKey={row.key}
      mark={<PlannerLineMark act={markAct} />}
      title={group.name}
      fact={NO_ACT_YET_FACT}
      check={check}
      openLabel={ADD_LABEL}
      onOpen={toggle}
    />
  );
};
