import type { PinSpec } from './pin-content';

export const specCaptionOf = (spec: PinSpec): string =>
  spec.detail === undefined ? spec.label : `${spec.label} · ${spec.detail}`;
