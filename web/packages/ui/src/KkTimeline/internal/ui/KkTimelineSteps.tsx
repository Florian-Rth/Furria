import Box from '@mui/material/Box';
import type { FC } from 'react';
import { inkWash } from '../../../internal/ink-wash';
import { percentOf } from '../../../internal/score-paint';
import { kkTokens } from '../../../tokens';
import { stepsBottom, waveTop } from '../timeline-paint';
import type { KkTimelinePan } from '../use-sticky-name';
import type { KkTimelineStepBlock } from './KkTimelineStep';
import { KkTimelineStep } from './KkTimelineStep';

interface KkTimelineStepsProps {
  blocks: readonly KkTimelineStepBlock[];
  activeKey: number | null;
  selectedKey: number | null;
  pan: KkTimelinePan;
}

export const KkTimelineSteps: FC<KkTimelineStepsProps> = ({
  blocks,
  activeKey,
  selectedKey,
  pan,
}) => {
  const selected = blocks.find((block) => block.key === selectedKey) ?? null;
  const band =
    selected === null ? null : (
      <Box
        aria-hidden
        data-kk-timeline-selection
        style={{
          left: percentOf(selected.from),
          width: percentOf(selected.to - selected.from),
        }}
        sx={(theme) => ({
          position: 'absolute',
          top: waveTop,
          bottom: stepsBottom,
          backgroundColor: inkWash(theme, '7%'),
          borderLeft: `${kkTokens.line.hair}px solid ${(theme.vars ?? theme).palette.text.secondary}`,
          borderRight: `${kkTokens.line.hair}px solid ${(theme.vars ?? theme).palette.text.secondary}`,
          pointerEvents: 'none',
        })}
      />
    );
  const steps = blocks.map((block) => (
    <KkTimelineStep
      key={block.key}
      block={block}
      active={block.key === activeKey}
      selected={block.key === selectedKey}
      pan={pan}
    />
  ));

  return (
    <Box
      aria-hidden
      data-kk-timeline-steps
      sx={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      {band}
      {steps}
    </Box>
  );
};
