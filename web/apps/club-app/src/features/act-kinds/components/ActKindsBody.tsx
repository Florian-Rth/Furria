import { KkRetryAlert } from '@furria/ui/KkRetryAlert';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { AppListSkeleton } from '@/features/session/components/AppListSkeleton';
import { useLanding } from '@/features/write/hooks/use-landing';
import { toQueryErrorMessage } from '@/lib/query-error';
import {
  FROM_GROUP_KINDS_TITLE,
  LOADING_LABEL,
  NO_GROUP_KINDS_NOTE,
  NO_OWN_KINDS_NOTE,
  OWN_KINDS_TITLE,
  RETRY_LABEL,
} from '../act-kinds-copy';
import { ACT_KINDS_HELP_SPOTS } from '../act-kinds-help-copy';
import { actKindSectionsOf } from '../act-kinds-list';
import { ACT_KINDS_ERROR_MESSAGES } from '../act-kinds-messages';
import { useActKindsQuery } from '../api';
import { ActKindsArchive } from './ActKindsArchive';
import { ActKindsSection } from './ActKindsSection';

export const ActKindsBody: FC = () => {
  const query = useActKindsQuery();
  const { highlightedKey } = useLanding();
  const reload = (): void => {
    void query.refetch();
  };

  if (query.data === undefined) {
    const message = toQueryErrorMessage(query.error, ACT_KINDS_ERROR_MESSAGES);

    return message === null ? (
      <AppListSkeleton label={LOADING_LABEL} listShape="rows" />
    ) : (
      <KkRetryAlert
        message={message}
        retrying={query.isFetching}
        onRetry={reload}
        retryLabel={RETRY_LABEL}
      />
    );
  }

  const sections = actKindSectionsOf(query.data.actKinds);

  return (
    <Stack sx={{ gap: 3, minWidth: 0 }}>
      <ActKindsSection
        title={FROM_GROUP_KINDS_TITLE}
        kinds={sections.fromGroupKinds}
        emptyNote={NO_GROUP_KINDS_NOTE}
        landing={ACT_KINDS_HELP_SPOTS.fromGroupKinds}
        highlightedKey={highlightedKey}
      />
      <ActKindsSection
        title={OWN_KINDS_TITLE}
        kinds={sections.own}
        emptyNote={NO_OWN_KINDS_NOTE}
        landing={ACT_KINDS_HELP_SPOTS.own}
        highlightedKey={highlightedKey}
      />
      <ActKindsArchive kinds={sections.archived} />
    </Stack>
  );
};
