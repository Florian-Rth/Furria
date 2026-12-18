import { KkText } from '@furria/ui/KkText';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { NO_PIECES } from '../clothing-hub-copy';
import type { HandOutPiece } from '../hooks/use-hand-out-pane';
import { ClothingHandOutPieceLine } from './ClothingHandOutPieceLine';

interface ClothingHandOutPiecesProps {
  pieces: readonly HandOutPiece[];
  onRemove: (key: number) => void;
}

export const ClothingHandOutPieces: FC<ClothingHandOutPiecesProps> = ({ pieces, onRemove }) => {
  if (pieces.length === 0) {
    return (
      <KkText variant="body2" tone="secondary">
        {NO_PIECES}
      </KkText>
    );
  }

  const lines = pieces.map((piece) => (
    <ClothingHandOutPieceLine key={piece.key} piece={piece} onRemove={onRemove} />
  ));

  return <Stack sx={{ minWidth: 0 }}>{lines}</Stack>;
};
