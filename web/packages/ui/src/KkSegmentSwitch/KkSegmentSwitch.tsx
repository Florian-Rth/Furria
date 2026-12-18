import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import type { CSSObject, Theme } from '@mui/material/styles';
import type { FC, KeyboardEvent, MouseEvent } from 'react';
import { useEffect, useRef } from 'react';
import { focusRing } from '../internal/focus-ring';
import { redInk } from '../internal/red-ink';
import { nextRovingId } from '../internal/roving-focus';
import { tapArea } from '../internal/tap-area';
import type { KkIconName } from '../KkIcon';
import { KkIcon } from '../KkIcon';
import type { KkSeverity } from '../KkSeverityGlyph';
import { KkSeverityGlyph } from '../KkSeverityGlyph';
import type { KkSx } from '../kk-sx';
import { kkTokens } from '../tokens';

export interface KkSegmentSwitchItem {
  id: string;
  label: string;
  icon: KkIconName;
  count: number | null;
  countLabel: string;
  severity?: KkSeverity | null;
}

const ICON_SIZE = '1rem';
const SEGMENT_ATTRIBUTE = 'data-kk-segment';
const MARK_HEIGHT = '0.1875rem';
const SWITCH_CONTAINER = 'kk-segment-switch';
const ROOMY = `@container ${SWITCH_CONTAINER} (min-width: 36rem)`;

const FRAME: CSSObject = {
  flex: 1,
  minWidth: 0,
  containerType: 'inline-size',
  containerName: SWITCH_CONTAINER,
};

const SCROLLING_FRAME: CSSObject = {
  overflowX: 'auto',
  overscrollBehaviorX: 'contain',
  scrollbarWidth: 'none',
  '&::-webkit-scrollbar': { display: 'none' },
  py: 0.5,
  my: -0.5,
};

const horizontalRevealOf = (frame: HTMLElement, segment: HTMLElement): number => {
  const frameBox = frame.getBoundingClientRect();
  const segmentBox = segment.getBoundingClientRect();

  if (segmentBox.left < frameBox.left) {
    return segmentBox.left - frameBox.left;
  }

  return Math.max(0, segmentBox.right - frameBox.right);
};

const ROW: CSSObject = {
  display: 'grid',
  gridAutoFlow: 'column',
  gridAutoColumns: 'minmax(max-content, 1fr)',
  alignItems: 'stretch',
  [ROOMY]: { gridAutoColumns: 'max-content', justifyContent: 'start' },
};

const ICON: CSSObject = {
  display: 'none',
  width: ICON_SIZE,
  height: ICON_SIZE,
  [ROOMY]: { display: 'inline-flex' },
};

const LABEL: CSSObject = {
  typography: 'body2',
  fontWeight: 800,
  lineHeight: 1,
  whiteSpace: 'nowrap',
};

const segmentPaint = (theme: Theme): CSSObject => ({
  position: 'relative',
  [ROOMY]: { px: 2 },
  height: '2.25rem',
  gap: 0.5,
  px: 0.5,
  borderRadius: `${kkTokens.radius.base}px`,
  color: 'text.secondary',
  ...focusRing(theme),
  ...tapArea('before'),
  '&::after': {
    content: '""',
    position: 'absolute',
    left: '18%',
    right: '18%',
    bottom: 0,
    height: MARK_HEIGHT,
    borderRadius: `${kkTokens.radius.pill}px`,
    backgroundColor: 'transparent',
  },
  '&[aria-checked="true"]': { color: 'text.primary' },
  '&[aria-checked="true"]::after': { ...redInk(theme), backgroundColor: 'currentColor' },
  '@media (hover: hover)': {
    '&:hover:not([aria-checked="true"])': { color: 'text.primary' },
  },
});

const countPaint =
  (severity: KkSeverity | null) =>
  (theme: Theme): CSSObject => ({
    typography: 'caption',
    fontWeight: 800,
    lineHeight: 1,
    fontVariantNumeric: 'tabular-nums',
    color: 'text.secondary',
    ...(severity === 'conflict' ? redInk(theme) : {}),
  });

interface KkSegmentSwitchProps {
  label: string;
  items: readonly KkSegmentSwitchItem[];
  value: string;
  onChange: (id: string) => void;
  landing?: string;
  scrollable?: boolean;
  sx?: KkSx;
}

export const KkSegmentSwitch: FC<KkSegmentSwitchProps> = ({
  label,
  items,
  value,
  onChange,
  landing,
  scrollable = false,
  sx,
}) => {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const ids = items.map((item) => item.id);

  useEffect(() => {
    const frame = frameRef.current;
    if (!scrollable || frame === null) {
      return;
    }
    const segment = Array.from(frame.querySelectorAll<HTMLElement>(`[${SEGMENT_ATTRIBUTE}]`)).find(
      (candidate) => candidate.dataset.kkSegment === value,
    );
    if (segment !== undefined) {
      frame.scrollBy({ left: horizontalRevealOf(frame, segment) });
    }
  }, [scrollable, value]);
  const choose = (event: MouseEvent<HTMLButtonElement>): void => {
    const id = event.currentTarget.dataset.kkSegment;

    if (id !== undefined) {
      onChange(id);
    }
  };
  const move = (event: KeyboardEvent<HTMLDivElement>): void => {
    const target = nextRovingId(ids, value, event.key);

    if (target === null) {
      return;
    }
    event.preventDefault();
    onChange(target);
    event.currentTarget
      .querySelector<HTMLButtonElement>(`[${SEGMENT_ATTRIBUTE}="${target}"]`)
      ?.focus();
  };
  const segments = items.map((item) => {
    const selected = item.id === value;
    const accessibleName =
      item.countLabel === '' ? item.label : `${item.label}, ${item.countLabel}`;
    const severity = item.severity ?? null;
    const glyph =
      severity === null || severity === 'met' ? null : <KkSeverityGlyph state={severity} />;
    const count =
      item.count === null ? null : (
        <Box component="span" sx={countPaint(severity)}>
          {item.count}
        </Box>
      );

    return (
      <ButtonBase
        key={item.id}
        role="radio"
        aria-checked={selected}
        aria-label={accessibleName}
        tabIndex={selected ? 0 : -1}
        data-kk-segment={item.id}
        onClick={choose}
        sx={segmentPaint}
      >
        <KkIcon name={item.icon} sx={ICON} />
        <Box component="span" sx={LABEL}>
          {item.label}
        </Box>
        {glyph}
        {count}
      </ButtonBase>
    );
  });

  return (
    <Box
      ref={frameRef}
      data-kk-landing={landing}
      sx={[FRAME, scrollable ? SCROLLING_FRAME : {}, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      <Box role="radiogroup" aria-label={label} onKeyDown={move} data-kk-segment-switch sx={ROW}>
        {segments}
      </Box>
    </Box>
  );
};
