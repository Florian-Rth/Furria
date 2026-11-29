import ButtonBase from '@mui/material/ButtonBase';
import type { FC } from 'react';
import type { KkIconName } from '../../../KkIcon';
import { KkIcon } from '../../../KkIcon';
import { practiceRound } from '../practice-paint';

interface KkRehearsalPracticeKeyProps {
  icon: KkIconName;
  label: string;
  disabled: boolean;
  onPress: () => void;
}

export const KkRehearsalPracticeKey: FC<KkRehearsalPracticeKeyProps> = ({
  icon,
  label,
  disabled,
  onPress,
}) => (
  <ButtonBase
    aria-label={label}
    title={label}
    disabled={disabled}
    onClick={onPress}
    sx={practiceRound}
  >
    <KkIcon name={icon} />
  </ButtonBase>
);
