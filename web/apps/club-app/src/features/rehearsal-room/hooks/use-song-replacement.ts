import type { UploadFailure } from '@furria/api-client/upload-failure';
import { useEffect, useRef, useState } from 'react';
import { toWriteErrorMessage } from '@/lib/write-error';
import { readySongMatchOf } from '../api';
import { MATCH_TIMED_OUT, songsAddedOf, songsReplacedOf } from '../edit-copy';
import type { ChainSong } from '../edit-view';
import type { SongMatch } from '../schemas';
import type { EditorScreen } from './use-editor-screen';
import type { SongFiles } from './use-song-files';
import { useSongFiles } from './use-song-files';

interface ReplacementTarget {
  songId: number;
  number: number;
  name: string;
}

type ReplacementStage =
  | { kind: 'picking' }
  | { kind: 'analysing'; mediaItemId: number }
  | { kind: 'asking'; mediaItemId: number; neighbourIds: readonly number[] }
  | { kind: 'noMatch'; mediaItemId: number }
  | { kind: 'applying' }
  | { kind: 'failed'; message: string };

interface ReplacementFlow {
  target: ReplacementTarget;
  stage: ReplacementStage;
  run: number;
}

export type ReplacementView =
  | { kind: 'uploading'; share: number; failure: UploadFailure | null }
  | { kind: 'analysing' }
  | { kind: 'asking'; neighbourNumbers: readonly number[] }
  | { kind: 'noMatch' }
  | { kind: 'applying' }
  | { kind: 'failed'; message: string };

export interface ActiveReplacement {
  target: ReplacementTarget;
  view: ReplacementView;
}

export interface SongReplacement {
  files: SongFiles;
  active: ActiveReplacement | null;
  start: (chainSong: ChainSong) => void;
  cancel: () => void;
  withNeighbours: () => void;
  onlyThis: () => void;
  appendAsNew: () => void;
}

const numbersOf = (chain: readonly ChainSong[], songIds: readonly number[]): number[] =>
  chain.flatMap((chainSong) => (songIds.includes(chainSong.song.songId) ? [chainSong.number] : []));

const uploadViewOf = (files: SongFiles): ReplacementView | null => {
  const [row] = files.rows;

  return row === undefined ? null : { kind: 'uploading', share: row.share, failure: row.failure };
};

const stageViewOf = (
  stage: ReplacementStage,
  chain: readonly ChainSong[],
): ReplacementView | null => {
  switch (stage.kind) {
    case 'picking':
      return null;
    case 'asking':
      return { kind: 'asking', neighbourNumbers: numbersOf(chain, stage.neighbourIds) };
    case 'analysing':
      return { kind: 'analysing' };
    case 'noMatch':
    case 'applying':
      return { kind: stage.kind };
    case 'failed':
      return { kind: 'failed', message: stage.message };
  }
};

type MatchedStage = Extract<ReplacementStage, { kind: 'asking' | 'noMatch' }>;

const nextStageOf = (
  match: SongMatch,
  target: ReplacementTarget,
  mediaItemId: number,
): MatchedStage => {
  const neighbourIds = match.songs
    .map((found) => found.songId)
    .filter((songId) => songId !== target.songId);

  return match.songs.length === 0
    ? { kind: 'noMatch', mediaItemId }
    : { kind: 'asking', mediaItemId, neighbourIds };
};

export const useSongReplacement = (
  screen: EditorScreen,
  chain: readonly ChainSong[],
  openCrop: (songId: number) => void,
  onReplaced: () => void,
): SongReplacement => {
  const { actId, writes, undo } = screen;
  const [flow, setFlow] = useState<ReplacementFlow | null>(null);
  const run = useRef(0);
  useEffect(
    () => () => {
      run.current += 1;
    },
    [],
  );

  const staged = (stage: ReplacementStage): void => {
    setFlow((current) => (current === null ? null : { ...current, stage }));
  };
  const apply = (
    target: ReplacementTarget,
    mediaItemId: number,
    withIds: readonly number[],
  ): void => {
    staged({ kind: 'applying' });
    undo.clear();
    void writes.replace
      .mutateAsync({ songId: target.songId, mediaItemId, withSongIds: withIds })
      .then(({ songId }) => {
        setFlow(null);
        onReplaced();
        undo.offer({
          text: songsReplacedOf([target.number, ...numbersOf(chain, withIds)]),
          fact: null,
          run: () => writes.unreplace.mutateAsync(songId),
        });
      })
      .catch(() => {
        setFlow(null);
      });
  };
  const matched = (target: ReplacementTarget, mediaItemId: number, match: SongMatch): void => {
    const next = nextStageOf(match, target, mediaItemId);
    if (next.kind === 'asking' && next.neighbourIds.length === 0) {
      apply(target, mediaItemId, []);
      return;
    }
    staged(next);
  };

  const files = useSongFiles(actId, false, ([mediaItemId]) => {
    if (flow === null || flow.run !== run.current || mediaItemId === undefined) {
      return;
    }
    const { target, run: ownRun } = flow;
    staged({ kind: 'analysing', mediaItemId });
    void readySongMatchOf(actId, target.songId, mediaItemId, () => run.current === ownRun)
      .then((match) => {
        if (match !== null && run.current === ownRun) {
          matched(target, mediaItemId, match);
        }
      })
      .catch((error) => {
        if (run.current === ownRun) {
          const known = error instanceof Error ? error : null;
          staged({ kind: 'failed', message: toWriteErrorMessage(known) ?? MATCH_TIMED_OUT });
        }
      });
  });
  const stage = flow?.stage ?? null;
  const view = flow === null ? null : (uploadViewOf(files) ?? stageViewOf(flow.stage, chain));

  return {
    files,
    active: flow === null || view === null ? null : { target: flow.target, view },
    start: ({ song, number, name }) => {
      run.current += 1;
      setFlow({
        target: { songId: song.songId, number, name },
        stage: { kind: 'picking' },
        run: run.current,
      });
      files.open();
    },
    cancel: () => {
      run.current += 1;
      files.dismiss();
      setFlow(null);
    },
    withNeighbours: () => {
      if (flow !== null && stage?.kind === 'asking') {
        apply(flow.target, stage.mediaItemId, stage.neighbourIds);
      }
    },
    onlyThis: () => {
      if (flow !== null && stage?.kind === 'asking') {
        apply(flow.target, stage.mediaItemId, []);
      }
    },
    appendAsNew: () => {
      if (stage?.kind !== 'noMatch') {
        return;
      }
      run.current += 1;
      const ownRun = run.current;
      setFlow(null);
      undo.clear();
      void writes.add
        .mutateAsync({ mediaItemIds: [stage.mediaItemId], beforeSongId: null })
        .then((added) => {
          undo.offer({
            text: songsAddedOf(added.length),
            fact: null,
            run: () => writes.remove.mutateAsync(added),
          });
          const [only] = added;
          if (only !== undefined && run.current === ownRun) {
            openCrop(only);
          }
        })
        .catch(() => undefined);
    },
  };
};
