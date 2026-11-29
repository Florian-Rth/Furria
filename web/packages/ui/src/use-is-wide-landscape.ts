import useMediaQuery from '@mui/material/useMediaQuery';

const TABLET_LANDSCAPE_MIN_WIDTH = 1000;

export const useIsWideLandscape = (): boolean =>
  useMediaQuery(`(min-width: ${TABLET_LANDSCAPE_MIN_WIDTH}px) and (orientation: landscape)`, {
    noSsr: true,
  });
