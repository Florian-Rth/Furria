import { KkSkeletonRow } from '@furria/ui/KkSkeletonRow';
import { KkText } from '@furria/ui/KkText';
import type { FC } from 'react';
import { isNotFoundError } from '@/lib/query-error';
import { NOT_FOUND } from '../clothing-hub-copy';
import { ClothingLoadFailure } from './ClothingLoadFailure';

const SKELETON_ROWS = 5;

interface ClothingPaneLoadProps {
  error: Error | null;
  retrying: boolean;
  onRetry: () => void;
}

export const ClothingPaneLoad: FC<ClothingPaneLoadProps> = ({ error, retrying, onRetry }) => {
  if (isNotFoundError(error)) {
    return (
      <KkText variant="body2" tone="secondary">
        {NOT_FOUND}
      </KkText>
    );
  }

  if (error === null) {
    return <KkSkeletonRow count={SKELETON_ROWS} shape="select" />;
  }

  return <ClothingLoadFailure error={error} retrying={retrying} onRetry={onRetry} />;
};
