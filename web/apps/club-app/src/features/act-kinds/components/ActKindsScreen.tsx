import { KkScreen } from '@furria/ui/KkScreen';
import { KkVisuallyHidden } from '@furria/ui/KkVisuallyHidden';
import { useNavigate } from '@tanstack/react-router';
import type { FC } from 'react';
import { toScreenHelp } from '@/features/help/screen-help';
import { ACT_KINDS_TITLE, NEW_ACT_KIND_LABEL } from '../act-kinds-copy';
import { ACTS_ORIGIN, NEW_ACT_KIND_PATH } from '../act-kinds-paths';
import { ActKindsBody } from './ActKindsBody';
import { ActKindsHelp } from './ActKindsHelp';

const HELP = toScreenHelp(<ActKindsHelp />);

export const ActKindsScreen: FC = () => {
  const navigate = useNavigate();
  const openNew = (): void => {
    void navigate({ to: NEW_ACT_KIND_PATH });
  };
  const actions = [
    {
      id: 'new-act-kind',
      label: NEW_ACT_KIND_LABEL,
      icon: 'add',
      emphasis: true,
      link: { to: NEW_ACT_KIND_PATH },
      onSelect: openNew,
    },
  ] as const;

  return (
    <KkScreen
      kind="working"
      title={ACT_KINDS_TITLE}
      origin={ACTS_ORIGIN}
      actions={actions}
      help={HELP}
    >
      <KkVisuallyHidden component="h1">{ACT_KINDS_TITLE}</KkVisuallyHidden>
      <ActKindsBody />
    </KkScreen>
  );
};
