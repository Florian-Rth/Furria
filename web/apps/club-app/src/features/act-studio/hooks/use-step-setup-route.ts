import { useNavigate, useSearch } from '@tanstack/react-router';
import { actScreenPathOf } from '@/features/acts/act-screens';
import { originSearchOf } from '@/features/acts/acts-origin';
import { ActScreenSearchSchema } from '@/features/acts/schemas';

export const useStepSetupRoute = (actId: number): (() => void) => {
  const navigate = useNavigate();
  const search = ActScreenSearchSchema.parse(useSearch({ strict: false }));

  return () => {
    void navigate({
      to: actScreenPathOf(actId, { kind: 'stepSetup' }),
      search: originSearchOf(search),
    });
  };
};
