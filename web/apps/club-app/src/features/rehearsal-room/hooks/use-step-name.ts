import { useKkSheetCommands } from '@furria/ui/sheet-store';
import { useState } from 'react';
import { useEditor } from '../edit-context';
import { STEP_NAME_SHEET_ID, stepRenamedOf } from '../edit-copy';
import { STEP_NAME_MAX_LENGTH } from '../edit-view';

export interface NamedStep {
  stepId: number;
  number: number;
  name: string;
}

export interface StepName {
  draft: string;
  canSave: boolean;
  start: (step: NamedStep) => void;
  rename: (name: string) => void;
  save: () => void;
}

export const useStepName = (): StepName => {
  const { edits } = useEditor();
  const sheets = useKkSheetCommands();
  const [named, setNamed] = useState<NamedStep | null>(null);
  const [draft, setDraft] = useState('');
  const trimmed = draft.trim();
  const canSave =
    named !== null && trimmed !== named.name && trimmed.length <= STEP_NAME_MAX_LENGTH;

  return {
    draft,
    canSave,
    start: (step) => {
      setNamed(step);
      setDraft(step.name);
      sheets.open(STEP_NAME_SHEET_ID);
    },
    rename: setDraft,
    save: () => {
      if (named === null || !canSave) {
        return;
      }
      edits.change(
        { kind: 'stepName', stepId: named.stepId, name: trimmed },
        stepRenamedOf(named.number),
      );
      sheets.close();
    },
  };
};
