import { useState } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import type { NotifySwitch } from '@/features/calendar/notify-reach';
import { useWriteForm } from '@/features/write/hooks/use-write-form';
import { useCreateEventMutation, useUpdateEventMutation } from '../api';
import type { EveningKind } from '../event-form';
import {
  eveningKindOf,
  toEventFormValues,
  toEventPayload,
  togglePresaleVenue,
  toKindSwitchedValues,
} from '../event-form';
import type { EventDetails, EventForm } from '../schemas';
import { EventFormSchema } from '../schemas';
import type { StagedEventPictureDesk } from './use-staged-event-picture';
import { useStagedEventPicture } from './use-staged-event-picture';

const LANDING_KIND = 'event';
const DETAILS_STEP = { step: 'details' } as const;
const FIELD_EDIT = { shouldDirty: true, shouldValidate: true } as const;
const NO_DAY = '';
const KEEP_EDIT_STATE = { keepDefaultValues: true, keepDirty: false } as const;
const START_DEPENDENTS: (keyof EventForm)[] = ['doorsOpenAt', 'presaleTime'];

export interface EventEditorControl {
  form: UseFormReturn<EventForm>;
  values: EventForm;
  kind: EveningKind;
  setKind: (value: string) => void;
  notify: NotifySwitch | null;
  setStartDay: (value: string | null) => void;
  setStartTime: (value: string) => void;
  setDoorsOpenAt: (value: string) => void;
  setVenue: (value: string) => void;
  setTeaser: (value: string) => void;
  setDescription: (value: string) => void;
  setAgeHint: (value: string) => void;
  setPrice: (value: string) => void;
  setPresaleDay: (value: string | null) => void;
  setPresaleTime: (value: string) => void;
  togglePresaleVenue: (value: string) => void;
  isEditing: boolean;
  isDirty: boolean;
  canSubmit: boolean;
  isSaving: boolean;
  stagedPicture: StagedEventPictureDesk;
  rejection: string | null;
  submit: () => void;
}

export const useEventEditor = (event: EventDetails | null): EventEditorControl => {
  const [today] = useState(() => new Date());
  const createMutation = useCreateEventMutation();
  const updateMutation = useUpdateEventMutation();
  const stagedPicture = useStagedEventPicture();

  const write = useWriteForm({
    schema: EventFormSchema,
    defaults: toEventFormValues(event, today),
    mutate: (submitted) => {
      const payload = toEventPayload(submitted);

      return event === null
        ? createMutation.mutateAsync(payload).then(async (written) => {
            if (!payload.isDressRehearsal) {
              await stagedPicture.sendTo(written.eventId);
            }

            return written;
          })
        : updateMutation.mutateAsync({ eventId: event.eventId, payload });
    },
    landing: ({ eventId }) => ({
      to: '/events/$eventId',
      params: { eventId },
      search: event === null ? undefined : DETAILS_STEP,
      mark: { kind: LANDING_KIND, id: eventId },
    }),
  });
  const { form, values } = write;
  const kind = eveningKindOf(values);
  const offersNotify = event === null && kind === 'dressRehearsal';

  const setField =
    (
      name:
        | 'startTime'
        | 'doorsOpenAt'
        | 'venueId'
        | 'teaser'
        | 'description'
        | 'ageHint'
        | 'price'
        | 'presaleTime',
    ) =>
    (value: string): void => {
      form.setValue(name, value, FIELD_EDIT);
    };

  const setDay =
    (name: 'startDay' | 'presaleDay') =>
    (value: string | null): void => {
      form.setValue(name, value ?? NO_DAY, FIELD_EDIT);
    };

  return {
    form,
    values,
    kind,
    setKind: (value) => {
      const next: EveningKind = value === 'dressRehearsal' ? 'dressRehearsal' : 'event';

      form.reset(toKindSwitchedValues(values, next, today), KEEP_EDIT_STATE);
    },
    notify: offersNotify
      ? {
          checked: values.notify,
          set: (checked) => {
            form.setValue('notify', checked, FIELD_EDIT);
          },
        }
      : null,
    setStartDay: (value) => {
      setDay('startDay')(value);
      void form.trigger(START_DEPENDENTS);
    },
    setStartTime: (value) => {
      setField('startTime')(value);
      void form.trigger(START_DEPENDENTS);
    },
    setDoorsOpenAt: setField('doorsOpenAt'),
    setVenue: setField('venueId'),
    setTeaser: setField('teaser'),
    setDescription: setField('description'),
    setAgeHint: setField('ageHint'),
    setPrice: setField('price'),
    setPresaleDay: setDay('presaleDay'),
    setPresaleTime: setField('presaleTime'),
    togglePresaleVenue: (value) => {
      form.setValue(
        'presaleVenueIds',
        togglePresaleVenue(values.presaleVenueIds, Number(value)),
        FIELD_EDIT,
      );
    },
    isEditing: event !== null,
    isDirty: write.isDirty,
    canSubmit: write.canSubmit,
    isSaving: write.isSaving,
    stagedPicture,
    rejection: write.rejection,
    submit: write.submit,
  };
};
