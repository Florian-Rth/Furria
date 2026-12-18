import type { KkSegmentSwitchItem } from '@furria/ui/KkSegmentSwitch';
import { KkSegmentSwitch } from '@furria/ui/KkSegmentSwitch';
import Slider from '@mui/material/Slider';
import Stack from '@mui/material/Stack';
import type { SxProps, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { PIN_EXPLORE_COPY } from '../../../../pin-content';
import { PIN_GOLD } from '../../../../pin-palette';
import { usePinExploreBar } from '../logic/use-pin-explore-bar';

const ITEMS: readonly KkSegmentSwitchItem[] = [
  { id: 'gold', label: PIN_EXPLORE_COPY.views.gold, icon: 'sparkle', count: null, countLabel: '' },
  {
    id: 'xray',
    label: PIN_EXPLORE_COPY.views.xray,
    icon: 'visibility',
    count: null,
    countLabel: '',
  },
  { id: 'parts', label: PIN_EXPLORE_COPY.views.parts, icon: 'split', count: null, countLabel: '' },
];

const SWITCH_SX = {
  width: '100%',
  '&& [aria-checked="true"]::after': { backgroundColor: PIN_GOLD },
};

const SLIDER_SX = {
  color: PIN_GOLD,
  '& .MuiSlider-rail': { bgcolor: 'divider', opacity: 1 },
};

const HINT_SX = {
  color: 'text.secondary',
  textAlign: 'center',
  transition: 'opacity 0.6s ease',
  '[data-pin-explore-touched] &': { opacity: 0 },
};

const CAPTION_SX = { color: 'text.secondary', textAlign: 'center', textWrap: 'balance' };

interface PinExploreBarProps {
  sx?: SxProps<Theme>;
}

export const PinExploreBar: FC<PinExploreBarProps> = ({ sx }) => {
  const bar = usePinExploreBar();
  const caption =
    bar.caption === null ? null : (
      <Typography variant="body2" sx={CAPTION_SX}>
        {bar.caption}
      </Typography>
    );
  const slider = bar.showSlider ? (
    <Slider
      value={bar.slider}
      min={0}
      max={1}
      step={0.01}
      shiftStep={0.1}
      onChange={bar.slide}
      getAriaValueText={bar.sliderText}
      aria-label={PIN_EXPLORE_COPY.views.parts}
      sx={SLIDER_SX}
    />
  ) : null;
  const sxList = Array.isArray(sx) ? sx : [sx];

  return (
    <Stack sx={[{ gap: 2, alignItems: 'center' }, ...sxList]}>
      <Typography variant="caption" sx={HINT_SX}>
        {bar.hint}
      </Typography>
      {caption}
      {slider}
      <KkSegmentSwitch
        label={PIN_EXPLORE_COPY.viewsLabel}
        items={ITEMS}
        value={bar.view}
        onChange={bar.choose}
        sx={SWITCH_SX}
      />
    </Stack>
  );
};
