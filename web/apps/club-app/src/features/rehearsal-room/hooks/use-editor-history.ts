import type { KkRehearsalEditorVersionMark } from '@furria/ui/KkRehearsalEditor';
import {
  useChoreographyRestore,
  useChoreographyVersionsQuery,
} from '@/features/act-studio/history-api';
import type { ChoreographyVersion } from '@/features/act-studio/schemas';
import {
  restoreLabelOf,
  VERSIONS_EMPTY,
  VERSIONS_FAILED,
  VERSIONS_OLDER,
  VERSIONS_OLDER_RETRY,
  versionLabelOf,
  versionMetaOf,
} from '@/features/act-studio/undo-copy';
import { useEditor } from '../edit-context';
import {
  VERSION_CURRENT,
  VERSION_RESTORE,
  VERSIONS_LOADING,
  versionRestoredOf,
} from '../edit-copy';

export interface HistoryRow {
  key: string;
  title: string;
  meta: string;
  mark: KkRehearsalEditorVersionMark;
}

export interface EditorHistory {
  note: string | null;
  rows: readonly HistoryRow[];
  olderText: string | null;
  loadingOlder: boolean;
  loadOlder: () => void;
}

const olderTextOf = (hasOlder: boolean, failed: boolean): string | null => {
  if (!hasOlder) {
    return null;
  }

  return failed ? VERSIONS_OLDER_RETRY : VERSIONS_OLDER;
};

export const useEditorHistory = (open: boolean, close: () => void): EditorHistory => {
  const { actId, full, undo } = useEditor();
  const current = full.choreography?.version ?? null;
  const query = useChoreographyVersionsQuery(actId, open && current !== null);
  const restoring = useChoreographyRestore(actId);
  const versions = (query.data?.pages ?? []).flatMap((page) => page.versions);
  const restore = (version: number): void => {
    undo.clear();
    void restoring
      .mutateAsync(version)
      .then(() => {
        if (current !== null) {
          undo.offer({
            text: versionRestoredOf(version),
            fact: null,
            run: async () => {
              await restoring.mutateAsync(current);
            },
          });
        }
        close();
      })
      .catch(() => undefined);
  };
  const markOf = (version: ChoreographyVersion): KkRehearsalEditorVersionMark =>
    version.version === current
      ? { kind: 'current', text: VERSION_CURRENT }
      : {
          kind: 'restore',
          text: VERSION_RESTORE,
          label: restoreLabelOf(version),
          busy: restoring.isPending,
          onPress: () => {
            restore(version.version);
          },
        };
  const noteOf = (): string | null => {
    if (query.error !== null && query.data === undefined) {
      return VERSIONS_FAILED;
    }
    if (query.data === undefined && current !== null) {
      return VERSIONS_LOADING;
    }

    return versions.length === 0 ? VERSIONS_EMPTY : null;
  };

  return {
    note: noteOf(),
    rows: versions.map((version) => ({
      key: String(version.version),
      title: versionLabelOf(version),
      meta: versionMetaOf(version),
      mark: markOf(version),
    })),
    olderText: olderTextOf(query.hasNextPage, query.isFetchNextPageError),
    loadingOlder: query.isFetchingNextPage,
    loadOlder: () => {
      void query.fetchNextPage();
    },
  };
};
