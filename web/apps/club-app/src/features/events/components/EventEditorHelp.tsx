import { KkHelp } from '@furria/ui/KkHelp';
import type { FC } from 'react';
import { ScreenHelp } from '@/features/help/components/ScreenHelp';
import { ScreenHelpShow } from '@/features/help/components/ScreenHelpShow';
import {
  EVENT_EDITOR_HELP_COPY,
  EVENT_EDITOR_HELP_SPOTS,
  toSavingHelp,
} from '../event-editor-help-copy';
import type { EventEditorHelpViewer } from '../hooks/use-event-editor-help-viewer';
import { EventEditorHelpTimesPreview } from './EventEditorHelpTimesPreview';

interface EventEditorHelpProps {
  viewer: EventEditorHelpViewer;
}

export const EventEditorHelp: FC<EventEditorHelpProps> = ({ viewer }) => {
  const pictureLive = viewer.isEditing ? (
    <KkHelp.Text>{EVENT_EDITOR_HELP_COPY.picture.live}</KkHelp.Text>
  ) : null;
  const newPlace = viewer.addsPlaces ? (
    <KkHelp.Text>{EVENT_EDITOR_HELP_COPY.tickets.newPlace}</KkHelp.Text>
  ) : null;
  const isDressRehearsal = viewer.kind === 'dressRehearsal';
  const saving = toSavingHelp(viewer.isEditing, viewer.kind);
  const kindHint = viewer.isEditing ? null : (
    <KkHelp.Hint>
      <KkHelp.Title>{EVENT_EDITOR_HELP_COPY.kind.title}</KkHelp.Title>
      <KkHelp.Text>{EVENT_EDITOR_HELP_COPY.kind.text}</KkHelp.Text>
      <KkHelp.Text>{EVENT_EDITOR_HELP_COPY.kind.notify}</KkHelp.Text>
      <ScreenHelpShow spot={EVENT_EDITOR_HELP_SPOTS.kind} />
    </KkHelp.Hint>
  );
  const pictureHint = isDressRehearsal ? null : (
    <KkHelp.Hint>
      <KkHelp.Title>{EVENT_EDITOR_HELP_COPY.picture.title}</KkHelp.Title>
      <KkHelp.Text>{EVENT_EDITOR_HELP_COPY.picture.text}</KkHelp.Text>
      {pictureLive}
      <ScreenHelpShow spot={EVENT_EDITOR_HELP_SPOTS.picture} />
    </KkHelp.Hint>
  );
  const publicHints = isDressRehearsal ? null : (
    <>
      <KkHelp.Hint>
        <KkHelp.Title>{EVENT_EDITOR_HELP_COPY.texts.title}</KkHelp.Title>
        <KkHelp.Text>{EVENT_EDITOR_HELP_COPY.texts.text}</KkHelp.Text>
        <ScreenHelpShow spot={EVENT_EDITOR_HELP_SPOTS.texts} />
      </KkHelp.Hint>
      <KkHelp.Hint>
        <KkHelp.Title>{EVENT_EDITOR_HELP_COPY.tickets.title}</KkHelp.Title>
        <KkHelp.Text>{EVENT_EDITOR_HELP_COPY.tickets.text}</KkHelp.Text>
        {newPlace}
        <ScreenHelpShow spot={EVENT_EDITOR_HELP_SPOTS.tickets} />
      </KkHelp.Hint>
    </>
  );
  const scheduleText = isDressRehearsal
    ? EVENT_EDITOR_HELP_COPY.schedule.dressRehearsal
    : EVENT_EDITOR_HELP_COPY.schedule.text;
  const publishNote = isDressRehearsal ? null : (
    <KkHelp.Text>{EVENT_EDITOR_HELP_COPY.save.publish}</KkHelp.Text>
  );

  return (
    <ScreenHelp>
      {kindHint}
      {pictureHint}
      <KkHelp.Hint>
        <KkHelp.Preview>
          <EventEditorHelpTimesPreview />
        </KkHelp.Preview>
        <KkHelp.Title>{EVENT_EDITOR_HELP_COPY.schedule.title}</KkHelp.Title>
        <KkHelp.Text>{scheduleText}</KkHelp.Text>
        <ScreenHelpShow spot={EVENT_EDITOR_HELP_SPOTS.schedule} />
      </KkHelp.Hint>
      {publicHints}
      <KkHelp.Hint>
        <KkHelp.Title>{EVENT_EDITOR_HELP_COPY.save.title}</KkHelp.Title>
        <KkHelp.Text>{saving}</KkHelp.Text>
        {publishNote}
      </KkHelp.Hint>
    </ScreenHelp>
  );
};
