import type { UseFormReturn } from 'react-hook-form';
import { useController } from 'react-hook-form';
import { useWriteForm } from '@/features/write/hooks/use-write-form';
import { isFromGroupKind, spreadChoiceOf } from '../act-kinds-list';
import { ACT_KIND_LANDING, ACT_KINDS_PATH } from '../act-kinds-paths';
import { useCreateActKindMutation, useUpdateActKindMutation } from '../api';
import type { ActKind, ActKindForm, SpreadChoice } from '../schemas';
import { ActKindFormSchema, SpreadChoiceSchema } from '../schemas';

export interface ActKindEditorControl {
  form: UseFormReturn<ActKindForm>;
  isNameLocked: boolean;
  spread: SpreadChoice;
  chooseSpread: (id: string) => void;
  isDirty: boolean;
  canSubmit: boolean;
  isSaving: boolean;
  rejection: string | null;
  submit: () => void;
}

export const useActKindEditor = (kind: ActKind | null): ActKindEditorControl => {
  const create = useCreateActKindMutation();
  const update = useUpdateActKindMutation();
  const write = useWriteForm({
    schema: ActKindFormSchema,
    defaults: { name: kind?.name ?? '', spread: spreadChoiceOf(kind?.spread ?? null) },
    mutate: (values) =>
      kind === null
        ? create.mutateAsync(values).then((created) => created.actKindId)
        : update
            .mutateAsync({ actKindId: kind.actKindId, form: values })
            .then(() => kind.actKindId),
    landing: (actKindId) => ({
      to: ACT_KINDS_PATH,
      mark: { kind: ACT_KIND_LANDING, id: actKindId },
    }),
  });
  const spread = useController({ control: write.form.control, name: 'spread' });

  return {
    form: write.form,
    isNameLocked: kind !== null && isFromGroupKind(kind),
    spread: spread.field.value,
    chooseSpread: (id) => {
      const parsed = SpreadChoiceSchema.safeParse(id);

      if (parsed.success) {
        spread.field.onChange(parsed.data);
      }
    },
    isDirty: write.isDirty,
    canSubmit: write.canSubmit,
    isSaving: write.isSaving,
    rejection: write.rejection,
    submit: write.submit,
  };
};
