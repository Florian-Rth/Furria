import Typography from '@mui/material/Typography';
import type { FC } from 'react';

interface KkRehearsalEditorTitleProps {
  text: string;
  number?: number | null;
}

export const KkRehearsalEditorTitle: FC<KkRehearsalEditorTitleProps> = ({
  text,
  number = null,
}) => {
  const lead =
    number === null ? null : (
      <Typography
        component="span"
        variant="h4"
        sx={{ mr: 0.75, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}
      >
        {number}
      </Typography>
    );

  return (
    <Typography
      component="span"
      variant="subtitle2"
      noWrap
      sx={{ flex: '1 1 auto', minWidth: 0, fontWeight: 800 }}
    >
      {lead}
      {text}
    </Typography>
  );
};
