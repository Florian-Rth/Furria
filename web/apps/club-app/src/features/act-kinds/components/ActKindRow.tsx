import { KkHubRow } from '@furria/ui/KkHubRow';
import { Link } from '@tanstack/react-router';
import type { FC } from 'react';
import { toLandingKey } from '@/features/write/landing-target';
import { FROM_GROUP_KIND_META, OWN_KIND_META, toSpreadHint } from '../act-kinds-copy';
import { isFromGroupKind } from '../act-kinds-list';
import { ACT_KIND_LANDING, ACT_KIND_PATH } from '../act-kinds-paths';
import type { ActKind } from '../schemas';

interface ActKindRowProps {
  kind: ActKind;
  highlightedKey: string | null;
}

export const ActKindRow: FC<ActKindRowProps> = ({ kind, highlightedKey }) => {
  const landing = toLandingKey(ACT_KIND_LANDING, kind.actKindId);
  const meta = isFromGroupKind(kind) ? FROM_GROUP_KIND_META : OWN_KIND_META;
  const to = ACT_KIND_PATH.replace('$actKindId', String(kind.actKindId));
  const hint = toSpreadHint(kind.spread);
  const highlight = highlightedKey === landing;

  return (
    <KkHubRow
      label={kind.name}
      icon="shapes"
      meta={meta}
      hint={hint}
      hintTone="blue"
      highlight={highlight}
      landing={landing}
      component={Link}
      to={to}
    />
  );
};
