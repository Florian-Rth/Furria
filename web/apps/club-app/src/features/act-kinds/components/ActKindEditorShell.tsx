import { KkScreen } from '@furria/ui/KkScreen';
import type { FC, PropsWithChildren } from 'react';
import { ACT_KINDS_ORIGIN } from '../act-kinds-paths';

interface ActKindEditorShellProps extends PropsWithChildren {
  title: string;
}

export const ActKindEditorShell: FC<ActKindEditorShellProps> = ({ title, children }) => (
  <KkScreen kind="fullscreen" title={title} origin={ACT_KINDS_ORIGIN}>
    {children}
  </KkScreen>
);
