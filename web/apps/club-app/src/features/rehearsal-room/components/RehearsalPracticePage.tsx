import { KkScreen } from '@furria/ui/KkScreen';
import { Navigate } from '@tanstack/react-router';
import type { FC } from 'react';
import { useStudioVisit } from '@/features/act-studio/hooks/use-studio-visit';
import { ActLoadGate } from '@/features/acts/components/ActLoadGate';
import type { ActScreenSearch } from '@/features/acts/schemas';
import { toScreenHelp } from '@/features/help/screen-help';
import { useRehearsalPractice } from '../hooks/use-rehearsal-practice';
import { RehearsalPracticeBody } from './RehearsalPracticeBody';
import { RehearsalPracticeHelp } from './RehearsalPracticeHelp';

interface RehearsalPracticePageProps {
  actId: string;
  search: ActScreenSearch;
}

export const RehearsalPracticePage: FC<RehearsalPracticePageProps> = ({ actId, search }) => {
  const practice = useRehearsalPractice(actId, search);
  const { load, source } = practice;
  useStudioVisit(load.actId);
  const help = toScreenHelp(<RehearsalPracticeHelp />);
  const body =
    source === null ? null : (
      <RehearsalPracticeBody
        key={source.actId}
        source={source}
        title={load.name}
        tone={practice.tone}
        menu={practice.menu}
      />
    );
  const shown =
    practice.redirectPath === null ? (
      <KkScreen
        kind="fullscreen"
        title={load.name}
        origin={practice.origin}
        actions={practice.actions}
        help={help}
      >
        {body}
      </KkScreen>
    ) : (
      <Navigate to={practice.redirectPath} search={practice.originSearch} replace />
    );

  return (
    <ActLoadGate load={load} title={load.name} origin={practice.origin}>
      {shown}
    </ActLoadGate>
  );
};
