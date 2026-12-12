import { KkNumberedList } from '@furria/ui/KkNumberedList';
import type { FC } from 'react';
import type { CatalogueActRow } from '../planner-catalogue';
import { catalogueCheckOf } from '../planner-catalogue-check';
import { usePlanner } from '../planner-context';
import { ADD_LABEL } from '../planner-copy';
import { PlannerLineFact } from './PlannerLineFact';
import { PlannerLineMark } from './PlannerLineMark';

interface PlannerCatalogueActRowProps {
  row: CatalogueActRow;
}

export const PlannerCatalogueActRow: FC<PlannerCatalogueActRowProps> = ({ row }) => {
  const planner = usePlanner();
  const check = catalogueCheckOf(planner.rowStateOf(row.key));
  const toggle = (): void => {
    planner.toggle(row);
  };
  const act = row.act;

  return (
    <KkNumberedList.Row
      rowKey={row.key}
      mark={<PlannerLineMark act={act} />}
      title={row.title}
      fact={
        <PlannerLineFact
          act={act}
          actName={row.actName}
          cast={act.cast}
          withGroup={false}
          archived={act.archived}
        />
      }
      check={check}
      openLabel={ADD_LABEL}
      onOpen={toggle}
    />
  );
};
