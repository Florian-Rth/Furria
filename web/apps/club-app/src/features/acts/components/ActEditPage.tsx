import { KkScreen } from '@furria/ui/KkScreen';
import { Navigate } from '@tanstack/react-router';
import type { FC } from 'react';
import { useStudioVisit } from '@/features/act-studio/hooks/use-studio-visit';
import { useActEditPage } from '../hooks/use-act-edit-page';
import type { ActEditSearch } from '../schemas';
import { ActEditBody } from './ActEditBody';
import { ActLoadGate } from './ActLoadGate';

interface ActEditPageProps {
  actId: string;
  search: ActEditSearch;
}

export const ActEditPage: FC<ActEditPageProps> = ({ actId, search }) => {
  const page = useActEditPage(actId, search);
  useStudioVisit(page.load.actId);
  const studio = page.load.query.data?.studio ?? null;
  const body =
    page.load.actId === null || studio === null ? null : (
      <ActEditBody
        page={page}
        actId={page.load.actId}
        studio={studio}
        startStepId={search.stepId ?? null}
      />
    );
  const screen = (
    <KkScreen kind="fullscreen" title={page.title} origin={page.origin} actions={page.actions}>
      {body}
    </KkScreen>
  );
  const shown =
    page.redirectPath === null ? (
      screen
    ) : (
      <Navigate to={page.redirectPath} search={page.originSearch} replace />
    );

  return (
    <ActLoadGate load={page.load} title={page.title} origin={page.origin}>
      {shown}
    </ActLoadGate>
  );
};
