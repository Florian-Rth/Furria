import { KkRetryAlert } from '@furria/ui/KkRetryAlert';
import { KkSkeletonRow } from '@furria/ui/KkSkeletonRow';
import { KkText } from '@furria/ui/KkText';
import type { FC } from 'react';
import { isNotFoundError, toQueryErrorMessage } from '@/lib/query-error';
import { LOGOS_LOAD_FAILED, LOGOS_NOT_FOUND, LOGOS_RETRY } from '../print-logo-copy';

const SKELETON_ROWS = 5;
const MESSAGES = {
  unreachable: LOGOS_LOAD_FAILED,
  unexpected: LOGOS_LOAD_FAILED,
  rejected: LOGOS_LOAD_FAILED,
};

interface PrintLogoLoadProps {
  error: Error | null;
  retrying: boolean;
  onRetry: () => void;
}

export const PrintLogoLoad: FC<PrintLogoLoadProps> = ({ error, retrying, onRetry }) => {
  if (isNotFoundError(error)) {
    return (
      <KkText variant="body2" tone="secondary">
        {LOGOS_NOT_FOUND}
      </KkText>
    );
  }

  if (error === null) {
    return <KkSkeletonRow count={SKELETON_ROWS} shape="select" />;
  }

  const message = toQueryErrorMessage(error, MESSAGES) ?? LOGOS_LOAD_FAILED;

  return (
    <KkRetryAlert
      message={message}
      retrying={retrying}
      onRetry={onRetry}
      retryLabel={LOGOS_RETRY}
    />
  );
};
