import { KkEmptyState } from '@furria/ui/KkEmptyState';
import { KkPanel } from '@furria/ui/KkPanel';
import { KkRetryAlert } from '@furria/ui/KkRetryAlert';
import { KkSkeletonBlock } from '@furria/ui/KkSkeletonBlock';
import type { FC } from 'react';
import { AppSkeletonRegion } from '@/features/session/components/AppSkeletonRegion';
import { toQueryErrorMessage } from '@/lib/query-error';
import {
  EDIT_TITLE,
  LOADING_LABEL,
  NOT_FOUND_DESCRIPTION,
  NOT_FOUND_TITLE,
  RETRY_LABEL,
} from '../act-kinds-copy';
import { findRunningActKind } from '../act-kinds-list';
import { ACT_KINDS_ERROR_MESSAGES } from '../act-kinds-messages';
import { useActKindsQuery } from '../api';
import { ActKindEditor } from './ActKindEditor';
import { ActKindEditorShell } from './ActKindEditorShell';

const SKELETON_LINES = 4;

interface ActKindEditLoadProps {
  actKindId: number | null;
}

export const ActKindEditLoad: FC<ActKindEditLoadProps> = ({ actKindId }) => {
  const query = useActKindsQuery();
  const reload = (): void => {
    void query.refetch();
  };

  if (query.data === undefined) {
    const message = toQueryErrorMessage(query.error, ACT_KINDS_ERROR_MESSAGES);
    const body =
      message === null ? (
        <AppSkeletonRegion label={LOADING_LABEL}>
          <KkPanel variant="block">
            <KkSkeletonBlock lines={SKELETON_LINES} />
          </KkPanel>
        </AppSkeletonRegion>
      ) : (
        <KkRetryAlert
          message={message}
          retrying={query.isFetching}
          onRetry={reload}
          retryLabel={RETRY_LABEL}
        />
      );

    return <ActKindEditorShell title={EDIT_TITLE}>{body}</ActKindEditorShell>;
  }

  const kind = findRunningActKind(query.data.actKinds, actKindId);

  if (kind === null) {
    return (
      <ActKindEditorShell title={EDIT_TITLE}>
        <KkEmptyState title={NOT_FOUND_TITLE} description={NOT_FOUND_DESCRIPTION} />
      </ActKindEditorShell>
    );
  }

  return <ActKindEditor key={kind.actKindId} kind={kind} />;
};
