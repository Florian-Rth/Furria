export interface StepNameInput {
  stepId: number;
  name: string;
}

export interface StepBorderInput {
  stepId: number;
  atSeconds: number;
}

export interface StepSpanInput {
  startSeconds: number;
  endSeconds: number;
}

export interface PartOpening {
  firstStepId: number;
  lastStepId: number;
  name: string;
}

export interface PartSettings {
  name: string;
  firstStepId: number;
  lastStepId: number;
}

export interface PartSettingsInput {
  partId: number;
  settings: PartSettings;
}
