import type { KkIconName } from '@furria/ui/KkIcon';
import { KkIconButton } from '@furria/ui/KkIconButton';
import { KkStepPane } from '@furria/ui/KkStepPane';
import type { KkStepState } from '@furria/ui/step-state';
import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren, ReactNode } from 'react';
import { useClothingHubContext } from '../clothing-hub-context';
import { CLOSE_LABEL } from '../clothing-hub-copy';

interface ClothingPaneFrameProps extends PropsWithChildren {
  icon: KkIconName;
  title: string;
  context?: string;
  state?: KkStepState;
  stateLabel?: string;
  media?: ReactNode;
}

export const ClothingPaneFrame: FC<ClothingPaneFrameProps> = ({
  icon,
  title,
  context = '',
  state = 'open',
  stateLabel = '',
  media,
  children,
}) => {
  const hub = useClothingHubContext();
  const close = hub.isWide ? (
    <KkIconButton label={CLOSE_LABEL} icon="close" size="small" onClick={hub.closePane} />
  ) : undefined;

  return (
    <KkStepPane label={title} framed={hub.isWide}>
      <KkStepPane.Head
        icon={icon}
        title={title}
        context={context}
        state={state}
        stateLabel={stateLabel}
        media={media}
        actions={close}
      />
      <KkStepPane.Body>
        <Stack sx={{ gap: 2.5, minWidth: 0 }}>{children}</Stack>
      </KkStepPane.Body>
    </KkStepPane>
  );
};
