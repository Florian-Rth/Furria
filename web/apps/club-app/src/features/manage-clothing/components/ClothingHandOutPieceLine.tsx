import { KkIconButton } from '@furria/ui/KkIconButton';
import { KkLineItem } from '@furria/ui/KkLineItem';
import type { FC } from 'react';
import { ClothingPack } from '@/features/clothing/components/ClothingPack';
import { euroOf, LOAN_PRICE, REMOVE_PIECE_LABEL, variantLineOf } from '../clothing-hub-copy';
import type { HandOutPiece } from '../hooks/use-hand-out-pane';

const THUMB_SIZES = '3.5rem';

interface ClothingHandOutPieceLineProps {
  piece: HandOutPiece;
  onRemove: (key: number) => void;
}

export const ClothingHandOutPieceLine: FC<ClothingHandOutPieceLineProps> = ({
  piece,
  onRemove,
}) => {
  const { article } = piece;
  const photo = article.frontPhoto?.picture ?? null;
  const price = article.kind === 'loan' ? LOAN_PRICE : euroOf(piece.priceCents);
  const meta = variantLineOf(piece.colourName, piece.size);
  const remove = (): void => {
    onRemove(piece.key);
  };

  return (
    <KkLineItem>
      <KkLineItem.Thumb size="compact">
        <ClothingPack
          silhouette={article.silhouette}
          colourHex={piece.colourHex}
          photo={photo}
          alt={article.name}
          sizes={THUMB_SIZES}
        />
      </KkLineItem.Thumb>
      <KkLineItem.Body>
        <KkLineItem.Head>
          <KkLineItem.Title>{article.name}</KkLineItem.Title>
          <KkLineItem.Price>{price}</KkLineItem.Price>
        </KkLineItem.Head>
        <KkLineItem.Meta>{meta}</KkLineItem.Meta>
      </KkLineItem.Body>
      <KkIconButton label={REMOVE_PIECE_LABEL} icon="delete" size="small" onClick={remove} />
    </KkLineItem>
  );
};
