import { kkTokens } from '@furria/ui/tokens';

const { gold, silver } = kkTokens.color.dark.metal;
const brushed = kkTokens.color.light.metal.gold;
const { brilliant } = kkTokens.color.light.metal;

export const PIN_GOLD_VARIABLE = '--pin-gold';

export const PIN_GOLD = `var(${PIN_GOLD_VARIABLE})`;

export const PIN_GOLD_HAIRLINE = `color-mix(in srgb, color-mix(in srgb, ${gold.shadow} 62%, ${gold.highlight}) 80%, ${silver.mid})`;

export const PIN_UV =
  'color-mix(in oklch, var(--mui-palette-info-main) 60%, var(--mui-palette-primary-main))';

export const PIN_GOLD_DISC = `radial-gradient(circle at 34% 26%, ${brilliant.highlight} 0%, ${brushed.highlight} 14%, ${brushed.mid} 50%, ${brushed.shadow} 86%, color-mix(in srgb, ${brushed.shadow} 70%, ${kkTokens.color.dark.onyx}) 100%)`;

export const PIN_GOLD_RING = `color-mix(in srgb, ${brushed.highlight} 78%, ${brushed.mid})`;

export const PIN_GOLD_TRAIL = `color-mix(in srgb, ${brushed.highlight} 34%, transparent)`;
