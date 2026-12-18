import { KkRetryAlert } from '@furria/ui/KkRetryAlert';
import type { FC } from 'react';
import { toQueryErrorMessage } from '@/lib/query-error';
import { LOAD_FAILED, RETRY_LABEL } from '../clothing-hub-copy';

const MESSAGES = { unreachable: LOAD_FAILED, unexpected: LOAD_FAILED, rejected: LOAD_FAILED };

interface ClothingLoadFailureProps {
  error: Error | null;
  retrying: boolean;
  onRetry: () => void;
}

export const ClothingLoadFailure: FC<ClothingLoadFailureProps> = ({ error, retrying, onRetry }) => {
  const message = toQueryErrorMessage(error, MESSAGES) ?? LOAD_FAILED;

  return (
    <KkRetryAlert
      message={message}
      retrying={retrying}
      onRetry={onRetry}
      retryLabel={RETRY_LABEL}
    />
  );
};
