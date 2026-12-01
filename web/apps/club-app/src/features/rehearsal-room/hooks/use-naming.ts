import { useKkSheet } from '@furria/ui/sheet-store';
import { useState } from 'react';
import { useEditor } from '../edit-context';
import {
  NAME_SHEET_ID,
  SONG_NAME_TITLE,
  SONG_RENAMED,
  STEP_NAME_TITLE,
  stepRenamedOf,
  VIDEO_NAME_TITLE,
  VIDEO_RENAMED,
} from '../edit-copy';
import { NAME_MAX_LENGTH } from '../edit-view';
import type { EditorScreen } from './use-editor-screen';

export type NamingTarget =
  | { kind: 'step'; stepId: number; number: number; name: string }
  | { kind: 'song'; songId: number; name: string | null; title: string }
  | { kind: 'video'; videoId: number; name: string | null };

interface NamingRule {
  title: string;
  current: string;
  save: (name: string, editor: EditorScreen) => void;
}

const nameOrNull = (name: string): string | null => (name === '' ? null : name);

const songRuleOf = (songId: number, name: string | null, title: string): NamingRule => ({
  title: SONG_NAME_TITLE,
  current: title,
  save: (next, { writes, undo }) => {
    void writes.rename.mutateAsync({ songId, name: nameOrNull(next) }).then(() => {
      undo.offer({
        text: SONG_RENAMED,
        fact: next === '' ? null : next,
        run: () => writes.rename.mutateAsync({ songId, name }),
      });
    });
  },
});

const ruleOf = (target: NamingTarget): NamingRule => {
  switch (target.kind) {
    case 'step':
      return {
        title: STEP_NAME_TITLE,
        current: target.name,
        save: (name, { edits }) => {
          edits.change(
            { kind: 'stepName', stepId: target.stepId, name },
            stepRenamedOf(target.number),
          );
        },
      };
    case 'song':
      return songRuleOf(target.songId, target.name, target.title);
    case 'video':
      return {
        title: VIDEO_NAME_TITLE,
        current: target.name ?? '',
        save: (name, { edits }) => {
          edits.change(
            { kind: 'videoName', videoId: target.videoId, name: nameOrNull(name) },
            VIDEO_RENAMED,
            name === '' ? undefined : name,
          );
        },
      };
  }
};

export interface Naming {
  title: string;
  draft: string;
  canSave: boolean;
  editing: boolean;
  start: (target: NamingTarget) => void;
  rename: (name: string) => void;
  save: () => void;
  cancel: () => void;
}

const canSaveOf = (rule: NamingRule | null, trimmed: string): boolean =>
  rule !== null && trimmed.length <= NAME_MAX_LENGTH && trimmed !== rule.current;

export const useNaming = (): Naming => {
  const editor = useEditor();
  const sheets = useKkSheet();
  const [target, setTarget] = useState<NamingTarget | null>(null);
  const [draft, setDraft] = useState('');
  const rule = target === null ? null : ruleOf(target);
  const trimmed = draft.trim();
  const canSave = canSaveOf(rule, trimmed);

  return {
    title: rule?.title ?? STEP_NAME_TITLE,
    draft,
    canSave,
    editing: sheets.openSheetId === NAME_SHEET_ID,
    start: (next) => {
      setTarget(next);
      setDraft(ruleOf(next).current);
      sheets.open(NAME_SHEET_ID);
    },
    rename: setDraft,
    save: () => {
      if (rule === null || !canSave) {
        return;
      }
      rule.save(trimmed, editor);
      sheets.close();
    },
    cancel: sheets.close,
  };
};
