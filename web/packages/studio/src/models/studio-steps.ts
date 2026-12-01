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
