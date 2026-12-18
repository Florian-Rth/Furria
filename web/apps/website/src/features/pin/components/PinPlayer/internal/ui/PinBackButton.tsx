import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import type { FC } from 'react';
import { PIN_PLAYER_COPY } from '../../../../pin-player-copy';
import { useFilmTransport } from '../logic/use-film-transport';
import { PinRoundButton } from './PinRoundButton';

export const PinBackButton: FC = () => {
  const { canBack, onBack } = useFilmTransport();
  const disabled = !canBack;

  return (
    <PinRoundButton
      icon={<ChevronLeftIcon />}
      label={PIN_PLAYER_COPY.back}
      disabled={disabled}
      onClick={onBack}
    />
  );
};
