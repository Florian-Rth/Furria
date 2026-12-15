import type { KkStepState } from '@furria/ui/step-state';
import { BATCH_STEP_LABELS } from './clothing-hub-copy';
import type { ClothingBatchSummary } from './schemas';

export type BatchStage = 'collecting' | 'closed' | 'ordered' | 'arrived' | 'cancelled';

export type BatchStep = keyof typeof BATCH_STEP_LABELS;

export interface BatchStepView {
  step: BatchStep;
  label: string;
  state: KkStepState;
}

export interface BatchClock {
  state: ClothingBatchSummary['state'];
  isClosed: boolean;
  orderDeadline: string;
}

export const isBatchClosed = (batch: BatchClock, now: Date): boolean =>
  batch.isClosed || new Date(batch.orderDeadline).getTime() <= now.getTime();

export const batchStageOf = (batch: BatchClock, now: Date): BatchStage => {
  switch (batch.state) {
    case 'open':
      return isBatchClosed(batch, now) ? 'closed' : 'collecting';
    case 'ordered':
      return 'ordered';
    case 'arrived':
      return 'arrived';
    case 'cancelled':
      return 'cancelled';
  }
};

export const BATCH_STAGE_STATES: Record<BatchStage, KkStepState> = {
  collecting: 'current',
  closed: 'overdue',
  ordered: 'waiting',
  arrived: 'done',
  cancelled: 'off',
};

const STEP_STATES: Record<BatchStage, Record<BatchStep, KkStepState>> = {
  collecting: { open: 'current', ordered: 'open', arrived: 'open' },
  closed: { open: 'done', ordered: 'overdue', arrived: 'open' },
  ordered: { open: 'done', ordered: 'done', arrived: 'waiting' },
  arrived: { open: 'done', ordered: 'done', arrived: 'done' },
  cancelled: { open: 'off', ordered: 'off', arrived: 'off' },
};

const STEPS: readonly BatchStep[] = ['open', 'ordered', 'arrived'];

export const batchStepsOf = (stage: BatchStage): BatchStepView[] =>
  STEPS.map((step) => ({ step, label: BATCH_STEP_LABELS[step], state: STEP_STATES[stage][step] }));
