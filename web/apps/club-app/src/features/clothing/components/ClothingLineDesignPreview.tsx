import { KkRetryAlert } from '@furria/ui/KkRetryAlert';
import type { FC } from 'react';
import type { LineDesignPlates } from '../hooks/use-line-design-plates';
import { DESIGN_LOAD_FAILED } from '../template-copy';
import { ClothingDesignPlates } from './ClothingDesignPlates';

interface ClothingLineDesignPreviewProps {
  design: LineDesignPlates;
  fabric: string;
}

export const ClothingLineDesignPreview: FC<ClothingLineDesignPreviewProps> = ({
  design,
  fabric,
}) => {
  if (design.failed) {
    return (
      <KkRetryAlert
        message={DESIGN_LOAD_FAILED}
        retrying={design.retrying}
        onRetry={design.retry}
      />
    );
  }

  return <ClothingDesignPlates plates={design.plates} fabric={fabric} />;
};
