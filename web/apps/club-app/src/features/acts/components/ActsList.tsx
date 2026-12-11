import { toImageSource } from '@furria/ui/image-source';
import { KkPictureMark } from '@furria/ui/KkPictureMark';
import { KkSpotlightList } from '@furria/ui/KkSpotlightList';
import type { FC } from 'react';
import { LIST_LABEL, NO_ACT_YET_NOTE, POINTS_TITLE } from '../acts-copy';
import type { ActsHub } from '../hooks/use-acts-hub';
import { ActsRow } from './ActsRow';

interface ActsListProps {
  hub: ActsHub;
}

export const ActsList: FC<ActsListProps> = ({ hub }) => {
  const items = hub.sections.flatMap((section) => {
    const group = section.group;
    const title = group?.name ?? POINTS_TITLE;
    const note = section.acts.length === 0 ? NO_ACT_YET_NOTE : undefined;
    const media = (
      <KkPictureMark
        image={toImageSource(group?.picture ?? null, 'groupPicture')}
        tone={group?.tone ?? null}
        clubIcon={group?.icon ?? null}
        icon="flag"
        alt={title}
      />
    );

    return [
      <KkSpotlightList.Section key={section.id} title={title} media={media} note={note} />,
      ...section.acts.map((act) => <ActsRow key={act.actId} act={act} hub={hub} />),
    ];
  });

  return <KkSpotlightList label={LIST_LABEL}>{items}</KkSpotlightList>;
};
