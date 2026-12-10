import { KkCalendarDetail } from '@furria/ui/KkCalendarDetail';
import type { FC } from 'react';
import { FACT_LABELS } from '../calendar-agenda-copy';
import type { CalendarHelpDetailSample } from '../calendar-help-samples';

interface CalendarHelpDetailPreviewProps {
  sample: CalendarHelpDetailSample;
}

export const CalendarHelpDetailPreview: FC<CalendarHelpDetailPreviewProps> = ({ sample }) => (
  <KkCalendarDetail label={sample.title}>
    <KkCalendarDetail.Body>
      <KkCalendarDetail.Head
        kind={sample.kind}
        kindLabel={sample.kindLabel}
        title={sample.title}
        when={sample.when}
        liveLabel={null}
        mark="club"
      />
      <KkCalendarDetail.Facts>
        <KkCalendarDetail.Fact icon="place" label={FACT_LABELS.where}>
          {sample.venue}
        </KkCalendarDetail.Fact>
        <KkCalendarDetail.Fact icon="visibility" label={FACT_LABELS.audience}>
          {sample.audience}
        </KkCalendarDetail.Fact>
      </KkCalendarDetail.Facts>
    </KkCalendarDetail.Body>
  </KkCalendarDetail>
);
