import { kkTokens } from '@furria/ui/tokens';

const { gold, silver } = kkTokens.color.dark.metal;

export const PIN_GOLD_VARIABLE = '--pin-gold';

export const PIN_GOLD = `var(${PIN_GOLD_VARIABLE})`;

export const PIN_GOLD_HAIRLINE = `color-mix(in srgb, color-mix(in srgb, ${gold.shadow} 62%, ${gold.highlight}) 80%, ${silver.mid})`;
