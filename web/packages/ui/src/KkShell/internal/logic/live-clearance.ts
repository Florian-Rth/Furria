import { kkTokens } from '../../../tokens';

const { gutter, chromeGap } = kkTokens.shell;
const NO_CLEARANCE = 0;

export const liveClearanceOf = (measured: number | null, onNav: boolean): number =>
  measured === null || measured <= NO_CLEARANCE
    ? NO_CLEARANCE
    : Math.ceil(measured) + (onNav ? chromeGap : gutter);
