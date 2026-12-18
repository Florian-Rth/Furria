import type { FC } from 'react';
import { useMyLineDesignPlates } from '../hooks/use-line-design-plates';
import type { MyClothingLineRef } from '../requests';
import { ClothingLineDesignPreview } from './ClothingLineDesignPreview';

interface ClothingMyLineDesignProps {
  lineRef: MyClothingLineRef;
  fabric: string;
}

export const ClothingMyLineDesign: FC<ClothingMyLineDesignProps> = ({ lineRef, fabric }) => {
  const design = useMyLineDesignPlates(lineRef);

  return <ClothingLineDesignPreview design={design} fabric={fabric} />;
};
