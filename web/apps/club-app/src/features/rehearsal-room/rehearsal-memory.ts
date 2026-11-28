import { practiceMemoryKeyOf } from '@furria/studio/practice-memory';

export const rememberStep = (actId: number, personId: number | null, stepId: number): void => {
  try {
    window.localStorage.setItem(practiceMemoryKeyOf(actId, personId), String(stepId));
  } catch {
    return;
  }
};

export const rememberedStepIdOf = (actId: number, personId: number | null): number | null => {
  try {
    const stored = window.localStorage.getItem(practiceMemoryKeyOf(actId, personId));
    const stepId = stored === null ? Number.NaN : Number(stored);

    return Number.isInteger(stepId) ? stepId : null;
  } catch {
    return null;
  }
};
