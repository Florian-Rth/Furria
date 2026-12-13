import Box from '@mui/material/Box';
import type { CSSObject } from '@mui/material/styles';
import type { FC, PropsWithChildren } from 'react';
import { useMapFocus } from '../logic/use-map-focus';

const FADE =
  'linear-gradient(180deg, transparent 0, #000 1.25rem, #000 calc(100% - 1.75rem), transparent 100%)';

const ROOM: CSSObject = {
  position: 'relative',
  minHeight: 0,
  overflowY: 'auto',
  overscrollBehavior: 'contain',
  scrollbarWidth: 'none',
  '&::-webkit-scrollbar': { display: 'none' },
  maskImage: FADE,
  WebkitMaskImage: FADE,
  mx: -1.5,
};

const LIST: CSSObject = {
  position: 'relative',
  m: 0,
  px: 0,
  pt: 1.5,
  pb: 3,
  listStyle: 'none',
};

interface KkLiveFollowMapProps extends PropsWithChildren {
  label: string;
  focusKey: string;
}

export const KkLiveFollowMap: FC<KkLiveFollowMapProps> = ({ label, focusKey, children }) => {
  const room = useMapFocus(focusKey);

  return (
    <Box ref={room} component="section" aria-label={label} data-kk-live-follow-map sx={ROOM}>
      <Box component="ol" sx={LIST}>
        {children}
      </Box>
    </Box>
  );
};
