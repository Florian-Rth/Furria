import { KkIcon } from '@furria/ui/KkIcon';
import { KkStatePill } from '@furria/ui/KkStatePill';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { Fragment } from 'react';
import type { BatchStage } from '../batch-stages';
import { batchStepsOf } from '../batch-stages';
import { BATCH_STEPS_LABEL } from '../clothing-hub-copy';

const ARROW = { color: 'text.secondary' } as const;
const PILL = { ml: 0 } as const;

interface ClothingBatchStagesProps {
  stage: BatchStage;
}

export const ClothingBatchStages: FC<ClothingBatchStagesProps> = ({ stage }) => {
  const steps = batchStepsOf(stage).map((view, index) => {
    const arrow = index === 0 ? null : <KkIcon name="chevron" size="small" sx={ARROW} />;

    return (
      <Fragment key={view.step}>
        {arrow}
        <KkStatePill state={view.state} label={view.label} sx={PILL} />
      </Fragment>
    );
  });

  return (
    <Stack
      direction="row"
      role="group"
      aria-label={BATCH_STEPS_LABEL}
      sx={{ alignItems: 'center', gap: 0.75, flexWrap: 'wrap', minWidth: 0 }}
    >
      {steps}
    </Stack>
  );
};
