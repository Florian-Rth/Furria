import type { CSSObject, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { PIN_GATE_COUNTER_KEY } from '../../../../engine/dom-writer';
import { useFilmHelper } from '../logic/use-film-helper';
import { useFilmText } from '../logic/use-film-text';

const TONE_COLOR = { primary: 'text.primary', secondary: 'text.secondary' } as const;
const SHADE = 'color-mix(in srgb, var(--mui-palette-common-black) 85%, transparent)';
const LINE_SX = (theme: Theme): CSSObject => ({
  textWrap: 'balance',
  textShadow: `0 0 ${theme.spacing(1.5)} ${SHADE}, 0 0 ${theme.spacing(0.5)} ${SHADE}`,
});

export const PinHelperLine: FC = () => {
  const { text, sub, counter, tone } = useFilmHelper();
  const counterRef = useFilmText(PIN_GATE_COUNTER_KEY);
  const color = TONE_COLOR[tone];
  const textDisplay = text === '' ? 'none' : 'block';
  const subDisplay = sub === '' ? 'none' : 'block';
  const counterDisplay = counter ? 'block' : 'none';

  return (
    <>
      <Typography variant="body1" component="p" sx={[LINE_SX, { display: textDisplay, color }]}>
        {text}
      </Typography>
      <Typography variant="body1" component="p" sx={[LINE_SX, { display: subDisplay, color }]}>
        {sub}
      </Typography>
      <Typography
        ref={counterRef}
        variant="body1"
        component="p"
        sx={[LINE_SX, { display: counterDisplay, color, fontVariantNumeric: 'tabular-nums' }]}
      />
    </>
  );
};
