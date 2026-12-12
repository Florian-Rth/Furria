import { KkGroupToneDot } from '@furria/ui/KkGroupToneDot';
import type { FC } from 'react';
import type { ActRef, CastPerson } from '@/features/running-order/schemas';
import { ARCHIVED_FACT, toCastFact, toKindFact } from '../planner-copy';

interface PlannerLineFactProps {
  act: Pick<ActRef, 'actKind' | 'group'>;
  actName?: string | null;
  cast: readonly CastPerson[];
  withGroup?: boolean;
  withCast?: boolean;
  compact?: boolean;
  archived?: boolean;
}

export const PlannerLineFact: FC<PlannerLineFactProps> = ({
  act,
  actName = null,
  cast,
  withGroup = true,
  withCast = true,
  compact = false,
  archived = false,
}) => {
  const absent = cast.filter((person) => person.absent).length;
  const present = cast.length - absent;
  const showsGroup = withGroup && !compact && act.group !== null;
  const kind = toKindFact(act);
  const kindPart = kind === null ? null : <span>{kind}</span>;
  const castPart =
    cast.length === 0 || !withCast ? null : <span>{toCastFact(present, absent)}</span>;
  const dot =
    (showsGroup || compact) && act.group !== null ? <KkGroupToneDot tone={act.group.tone} /> : null;
  const group = showsGroup ? <span>{act.group?.name}</span> : null;
  const archivedPart = archived ? <span>{ARCHIVED_FACT}</span> : null;
  const actNamePart = actName === null ? null : <span>{actName}</span>;

  return (
    <>
      {archivedPart}
      {dot}
      {group}
      {actNamePart}
      {kindPart}
      {castPart}
    </>
  );
};
