import { KkEmptyState } from '@furria/ui/KkEmptyState';
import type { FC } from 'react';
import { NOT_FOUND_TITLE } from '../clothing-copy';

interface ClothingNotFoundProps {
  text: string;
}

export const ClothingNotFound: FC<ClothingNotFoundProps> = ({ text }) => (
  <KkEmptyState icon="wardrobe" title={NOT_FOUND_TITLE} description={text} />
);
