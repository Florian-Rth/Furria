import { KkFormSection } from '@furria/ui/KkFormSection';
import { KkMomentField } from '@furria/ui/KkMomentField';
import { KkNote } from '@furria/ui/KkNote';
import { KkTextField } from '@furria/ui/KkTextField';
import type { ChangeEvent, FC } from 'react';
import {
  BATCH_FACTS_LABEL,
  BATCH_ISSUES,
  BATCH_LOCKED_NOTE,
  BATCH_TITLE_LABEL,
  BATCH_TITLE_PLACEHOLDER,
  DEADLINE_LABEL,
  DEADLINE_QUICK_TIMES,
  DELIVERY_HINT,
  DELIVERY_LABEL,
  DELIVERY_PLACEHOLDER,
  deadlineLineOf,
} from '../clothing-hub-copy';
import { CLOTHING_HUB_SPOTS } from '../clothing-hub-help-copy';
import type { BatchForm } from '../hooks/use-batch-form';
import { BATCH_DELIVERY_MAX, BATCH_TITLE_MAX } from '../limits';

interface ClothingBatchBasicsProps {
  form: BatchForm;
}

type TextChange = ChangeEvent<HTMLInputElement | HTMLTextAreaElement>;

const issueOf = (form: BatchForm, ...codes: (keyof typeof BATCH_ISSUES)[]): string | undefined => {
  const code = codes.find((candidate) => form.issues.has(candidate));

  return code === undefined ? undefined : BATCH_ISSUES[code];
};

export const ClothingBatchBasics: FC<ClothingBatchBasicsProps> = ({ form }) => {
  const changeTitle = (event: TextChange): void => {
    form.setTitle(event.target.value);
  };
  const changeDelivery = (event: TextChange): void => {
    form.setDeliveryText(event.target.value);
  };
  const titleIssue = issueOf(form, 'titleMissing', 'titleTooLong');
  const deliveryIssue = issueOf(form, 'deliveryTooLong');
  const deadlineIssue = issueOf(form, 'deadlineMissing', 'deadlinePast');
  const heldDeadline = form.deadline.held;
  const deadline =
    form.locked && heldDeadline !== null ? (
      <KkNote tone="warning" icon="clock">
        {deadlineLineOf(heldDeadline)}
        {'. '}
        {BATCH_LOCKED_NOTE}
      </KkNote>
    ) : (
      <KkMomentField>
        <KkMomentField.Head>
          <KkMomentField.Label label={DEADLINE_LABEL} required />
        </KkMomentField.Head>
        <KkMomentField.Picker
          label={DEADLINE_LABEL}
          day={form.deadline.day}
          time={form.deadline.time}
          onDayChange={form.setDeadlineDay}
          onTimeChange={form.setDeadlineTime}
          quickTimes={DEADLINE_QUICK_TIMES}
          error={deadlineIssue}
        />
      </KkMomentField>
    );

  return (
    <KkFormSection title={BATCH_FACTS_LABEL} landing={CLOTHING_HUB_SPOTS.batchBasics}>
      <KkTextField
        name="batch-title"
        label={BATCH_TITLE_LABEL}
        placeholder={BATCH_TITLE_PLACEHOLDER}
        value={form.title}
        onChange={changeTitle}
        maxLength={BATCH_TITLE_MAX}
        required
        error={titleIssue !== undefined}
        helperText={titleIssue}
      />
      {deadline}
      <KkTextField
        name="batch-delivery"
        label={DELIVERY_LABEL}
        placeholder={DELIVERY_PLACEHOLDER}
        value={form.deliveryText}
        onChange={changeDelivery}
        maxLength={BATCH_DELIVERY_MAX}
        hint={DELIVERY_HINT}
        error={deliveryIssue !== undefined}
        helperText={deliveryIssue}
      />
    </KkFormSection>
  );
};
