import { KkButton } from '@furria/ui/KkButton';
import { KkErrorState } from '@furria/ui/KkErrorState';
import type { FC } from 'react';
import { LOAD_FAILED_TEXT, RETRY_LABEL } from '../clothing-copy';
import type { ClothingLoad } from '../clothing-load';

interface ClothingLoadFailureProps {
  load: ClothingLoad;
}

export const ClothingLoadFailure: FC<ClothingLoadFailureProps> = ({ load }) => {
  const retry = (
    <KkButton loading={load.retrying} onClick={load.retry}>
      {RETRY_LABEL}
    </KkButton>
  );

  return <KkErrorState title={load.failure} description={LOAD_FAILED_TEXT} action={retry} />;
};
