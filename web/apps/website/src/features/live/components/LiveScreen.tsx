import type { FC } from 'react';
import { useLiveStage } from '@/features/live/hooks/use-live-stage';
import { LiveLoading } from './LiveLoading';
import { LivePage } from './LivePage';

export const LiveScreen: FC = () => {
  const { evening, connected } = useLiveStage();

  if (evening === null) {
    return <LiveLoading />;
  }

  return <LivePage evening={evening} connected={connected} />;
};
