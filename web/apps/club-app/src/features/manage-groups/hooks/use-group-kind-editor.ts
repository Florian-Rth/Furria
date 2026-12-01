import type { UseFormReturn } from 'react-hook-form';
import { useController } from 'react-hook-form';
import { useWriteForm } from '@/features/write/hooks/use-write-form';
import { useCreateGroupKindMutation, useUpdateGroupKindMutation } from '../api';
import { withGroupToolSwitched } from '../group-tools';
import type { GroupKindEntry } from '../manage-groups-labels';
import type { GroupKindForm, GroupTool } from '../schemas';
import { GroupKindFormSchema } from '../schemas';

const LANDING_KIND = 'group-kind';

export interface GroupKindEditorControl {
  form: UseFormReturn<GroupKindForm>;
  tools: readonly GroupTool[];
  switchTool: (tool: GroupTool, on: boolean) => void;
  isDirty: boolean;
  canSubmit: boolean;
  isSaving: boolean;
  rejection: string | null;
  submit: () => void;
}

export const useGroupKindEditor = (entry: GroupKindEntry | null): GroupKindEditorControl => {
  const create = useCreateGroupKindMutation();
  const update = useUpdateGroupKindMutation();

  const write = useWriteForm({
    schema: GroupKindFormSchema,
    defaults: { name: entry?.name ?? '', tools: entry?.tools ?? [] },
    mutate: (values) =>
      entry === null
        ? create.mutateAsync(values).then((created) => created.groupKindId)
        : update
            .mutateAsync({ groupKindId: entry.groupKindId, form: values })
            .then(() => entry.groupKindId),
    landing: (groupKindId) =>
      entry === null
        ? { to: '/manage/groups', mark: { kind: LANDING_KIND, id: groupKindId } }
        : {
            to: '/manage/groups/kinds/$groupKindId',
            params: { groupKindId },
            mark: { kind: LANDING_KIND, id: groupKindId },
          },
  });
  const tools = useController({ control: write.form.control, name: 'tools' });

  return {
    form: write.form,
    tools: tools.field.value,
    switchTool: (tool, on) => {
      tools.field.onChange(withGroupToolSwitched(tools.field.value, tool, on));
    },
    isDirty: write.isDirty,
    canSubmit: write.canSubmit,
    isSaving: write.isSaving,
    rejection: write.rejection,
    submit: write.submit,
  };
};
