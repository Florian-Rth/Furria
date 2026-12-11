import GlobalStyles from '@mui/material/GlobalStyles';
import Stack from '@mui/material/Stack';
import { MotionConfig, useScroll } from 'motion/react';
import type { ElementType, FC, PropsWithChildren, ReactNode } from 'react';
import { useState } from 'react';
import type { KkChromeMotion } from '../internal/chrome-density';
import { safeArea } from '../internal/safe-area';
import { useReducedMotion } from '../internal/use-reduced-motion';
import type { KkSx } from '../kk-sx';
import { kkTokens } from '../tokens';
import { KkShellActionSlot } from './internal/layout/KkShellActionSlot';
import { KkShellChrome } from './internal/layout/KkShellChrome';
import { KkShellFoot } from './internal/layout/KkShellFoot';
import { KkShellIndex } from './internal/layout/KkShellIndex';
import { KkShellTrack } from './internal/layout/KkShellTrack';
import { createBarMemory } from './internal/logic/bar-memory';
import { liveClearanceOf } from './internal/logic/live-clearance';
import type { KkScreenStance } from './internal/logic/screen-stance';
import { KkShellContext } from './internal/logic/shell-context';
import { KkShellScrollContext } from './internal/logic/shell-scroll';
import { useFootMeasure } from './internal/logic/use-foot-measure';
import { useKeyboardInset } from './internal/logic/use-keyboard-inset';
import { useScrollLead } from './internal/logic/use-scroll-lead';
import { useShellHost } from './internal/logic/use-shell-host';
import { KkShellLive } from './internal/ui/KkShellLive';
import { KkShellNav } from './internal/ui/KkShellNav';
import { KkShellNotice } from './internal/ui/KkShellNotice';
import { KkShellSkipLink } from './internal/ui/KkShellSkipLink';
import type { KkScreenOrigin } from './screen-declaration';
import type { KkScreenMove } from './screen-move';
import type { KkShellDestination } from './shell-destination';
import type { KkShellProfile } from './shell-profile';

const { gutter, barHeight, screen } = kkTokens.shell;

const BAR_CLEARANCE = gutter * 2 + barHeight;
const NO_CLEARANCE = 0;
const NO_INSET = 0;
const FIRST_ARRIVAL_BLOCK = 1;

interface KkShellProps extends PropsWithChildren {
  link: ElementType;
  goBackTo: (origin: KkScreenOrigin) => void;
  destinations: readonly KkShellDestination[];
  profile?: KkShellProfile;
  path: string;
  move: KkScreenMove;
  live?: ReactNode;
  sx?: KkSx;
}

export const KkShell: FC<KkShellProps> = ({
  link,
  goBackTo,
  destinations,
  profile,
  path,
  move,
  live = null,
  sx,
  children,
}) => {
  const { scrollY } = useScroll();
  const keyboardInset = useKeyboardInset();
  const reducedMotion = useReducedMotion();
  const chrome = useShellHost();
  const foot = useShellHost();
  const index = useShellHost();
  const [stance, holdStance] = useState<KkScreenStance | null>(null);
  const [barFolded, holdBarFold] = useState(false);
  const [barMemory] = useState(createBarMemory);
  const ledByUser = useScrollLead(path);

  const motion: KkChromeMotion = reducedMotion ? 'instant' : 'ramped';
  const scroll = { scrollY, motion, ledByUser };

  const section = stance?.section ?? null;
  const fullscreen = stance?.kind === 'fullscreen';
  const showsLive =
    live !== null &&
    stance !== null &&
    !fullscreen &&
    !stance.footBusy &&
    keyboardInset === NO_INSET;
  const liveFoot = useFootMeasure(showsLive);
  const liveClearance = showsLive
    ? liveClearanceOf(liveFoot.measured, section !== null)
    : NO_CLEARANCE;
  const headClearance = stance?.headClearance ?? BAR_CLEARANCE;
  const footClearance = (stance?.footClearance ?? gutter) + liveClearance;
  const indexClearance = stance?.indexClearance ?? NO_CLEARANCE;
  const arrivalBlocks = fullscreen ? FIRST_ARRIVAL_BLOCK : screen.arrivalBlocks;

  const nav = section === null ? null : <KkShellNav section={section} />;

  const scrollClearance = {
    html: {
      scrollPaddingTop: safeArea('top', headClearance),
      scrollPaddingBottom: safeArea('bottom', footClearance),
    },
  };

  return (
    <KkShellContext.Provider
      value={{
        link,
        goBackTo,
        destinations,
        profile: profile ?? null,
        keyboardInset,
        path,
        move,
        chromeHost: chrome.node,
        footHost: foot.node,
        indexHost: index.node,
        holdStance,
        barFolded,
        holdBarFold,
        barMemory,
      }}
    >
      <KkShellScrollContext.Provider value={scroll}>
        <MotionConfig reducedMotion="user">
          <GlobalStyles styles={scrollClearance} />
          <Stack
            data-kk-shell
            sx={[
              { minHeight: '100dvh', minWidth: 0, bgcolor: 'background.default' },
              ...(Array.isArray(sx) ? sx : [sx]),
            ]}
          >
            <KkShellSkipLink />
            <KkShellChrome ref={chrome.hold} />
            <KkShellTrack
              headClearance={headClearance}
              footClearance={footClearance}
              indexClearance={indexClearance}
              arrivalBlocks={arrivalBlocks}
            >
              {children}
            </KkShellTrack>
            <KkShellIndex
              ref={index.hold}
              headClearance={headClearance}
              footClearance={footClearance}
            />
            <KkShellFoot raise={keyboardInset}>
              <KkShellNotice />
              <KkShellActionSlot ref={foot.hold} />
              <KkShellLive shown={showsLive} ref={liveFoot.ref}>
                {live}
              </KkShellLive>
              {nav}
            </KkShellFoot>
          </Stack>
        </MotionConfig>
      </KkShellScrollContext.Provider>
    </KkShellContext.Provider>
  );
};
