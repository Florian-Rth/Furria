import type { FC, PropsWithChildren } from 'react';
import { checkForAppUpdate } from '@/features/app-install/app-update-store';
import { useMeQuery } from '../api';
import { toMeErrorMessage } from '../session-messages';
import { MeFailure } from './MeFailure';

export const RequireMe: FC<PropsWithChildren> = ({ children }) => {
  const me = useMeQuery();
  const errorMessage = toMeErrorMessage(me.error);

  const reload = (): void => {
    checkForAppUpdate();
    void me.refetch();
  };

  if (me.data === undefined && errorMessage !== null) {
    return <MeFailure message={errorMessage} retrying={me.isFetching} onRetry={reload} />;
  }

  return children;
};
