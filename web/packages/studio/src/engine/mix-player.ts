import type { CountMark, MusicSegment, TimelineRange } from '../models/music-timeline';
import { musicLengthOf } from '../models/music-timeline';
import { markAudioContextStale, playableAudioContext, sharedAudioContext } from './audio-context';
import type { CountIn } from './count-in';
import { countInAt, countInOf } from './count-in';
import { studioMediaLoader } from './media-loader';
import type { MixRun } from './mix-schedule';
import {
  mixPiecesOf,
  playRangeOf,
  positionInRuns,
  runEndOf,
  stretchSlicesOf,
} from './mix-schedule';
import { watchPlaybackInterruptions } from './playback-interruptions';
import type { TimeStretch } from './time-stretch';
import { timeStretchOf } from './time-stretch';

const START_LATENCY_SECONDS = 0.05;
const LOOKAHEAD_SECONDS = 3;
const WATCH_INTERVAL_MS = 200;
const FINISHED_RUN_GRACE_SECONDS = 1;
const CLICK_SECONDS = 0.06;
const CLICK_PEAK_GAIN = 0.6;
const SOFT_CLICK_PEAK_GAIN = 0.25;
const FIRST_COUNT = 1;
const CLICK_SILENT_GAIN = 0.0001;
const CLICK_HERTZ = 1046;
const ACCENT_CLICK_HERTZ = 1568;
const STRAIGHT_RATE = 1;
const STALLED_WATCHES = 5;

export type MixLoadState = 'idle' | 'loading' | 'ready' | 'failed';

export interface MixPlayerState {
  load: MixLoadState;
  playing: boolean;
  loop: TimelineRange | null;
  rate: number;
  length: number;
  countInBeats: number;
}

export interface MixPlayer {
  load: () => Promise<void>;
  play: () => void;
  pause: () => void;
  seek: (seconds: number) => void;
  setLoop: (range: TimelineRange | null) => void;
  setRate: (rate: number) => void;
  setCountIn: (beats: number) => void;
  clickCounts: (marks: readonly CountMark[] | null) => void;
  click: () => void;
  position: () => number;
  leadCount: () => number | null;
  state: () => MixPlayerState;
  subscribe: (listener: () => void) => () => void;
  dispose: () => void;
}

interface MixClick {
  tone: OscillatorNode;
  endsAt: number;
}

interface MixLead {
  musicStart: number;
  countIn: CountIn;
}

const leadStartOf = (lead: MixLead): number => lead.musicStart - lead.countIn.leadSeconds;

const scheduleClick = (
  audio: AudioContext,
  at: number,
  accent: boolean,
  peakGain: number = CLICK_PEAK_GAIN,
): MixClick => {
  const tone = audio.createOscillator();
  const level = audio.createGain();
  tone.frequency.value = accent ? ACCENT_CLICK_HERTZ : CLICK_HERTZ;
  level.gain.setValueAtTime(CLICK_SILENT_GAIN, at);
  level.gain.exponentialRampToValueAtTime(peakGain, at + CLICK_SECONDS / 6);
  level.gain.exponentialRampToValueAtTime(CLICK_SILENT_GAIN, at + CLICK_SECONDS);
  tone.connect(level);
  level.connect(audio.destination);
  tone.start(at);
  tone.stop(at + CLICK_SECONDS);
  tone.onended = () => {
    tone.disconnect();
    level.disconnect();
  };

  return { tone, endsAt: at + CLICK_SECONDS };
};

const sameMarks = (
  left: readonly CountMark[] | null,
  right: readonly CountMark[] | null,
): boolean =>
  left === right ||
  (left !== null &&
    right !== null &&
    left.length === right.length &&
    left.every(
      (mark, index) => mark.seconds === right[index]?.seconds && mark.count === right[index]?.count,
    ));

const clampTo = (seconds: number, length: number): number => Math.min(Math.max(0, seconds), length);

export const createMixPlayer = (segments: readonly MusicSegment[]): MixPlayer => {
  const length = musicLengthOf(segments);
  const listeners = new Set<() => void>();
  const buffers = new Map<number, AudioBuffer>();
  let sources: AudioBufferSourceNode[] = [];
  let clicks: MixClick[] = [];
  let leads: MixLead[] = [];
  let runs: MixRun[] = [];
  let watch: ReturnType<typeof setInterval> | null = null;
  let restingAt = 0;
  let stretch: TimeStretch | null = null;
  let stretchFor: AudioContext | null = null;
  let stretching = false;
  let clockSeen = Number.NaN;
  let stillWatches = 0;
  let stopWatchingInterruptions: (() => void) | null = null;
  const owner = {};
  let current: MixPlayerState = {
    load: 'idle',
    playing: false,
    loop: null,
    rate: 1,
    length,
    countInBeats: 0,
  };
  let countClicks: readonly CountMark[] | null = null;

  const publish = (next: Partial<MixPlayerState>): void => {
    current = { ...current, ...next };
    for (const listener of listeners) {
      listener();
    }
  };

  const position = (): number => {
    if (!current.playing) {
      return restingAt;
    }

    return positionInRuns(runs, sharedAudioContext().currentTime) ?? restingAt;
  };

  const silence = (): void => {
    for (const source of sources) {
      source.stop();
      source.disconnect();
    }
    sources = [];
    for (const { tone } of clicks) {
      tone.stop();
      tone.disconnect();
    }
    clicks = [];
    leads = [];
    runs = [];
    if (stretching) {
      stretch?.silence();
      stretching = false;
    }
    stopWatchingInterruptions?.();
    stopWatchingInterruptions = null;
    if (watch !== null) {
      clearInterval(watch);
      watch = null;
    }
  };

  const clockStalled = (audio: AudioContext): boolean => {
    if (audio.currentTime !== clockSeen) {
      clockSeen = audio.currentTime;
      stillWatches = 0;
      return false;
    }
    stillWatches += 1;
    return stillWatches >= STALLED_WATCHES;
  };

  const engageStretch = (audio: AudioContext): void => {
    if (stretch === null || current.rate === STRAIGHT_RATE) {
      return;
    }

    stretch.hold(owner, stretchSlicesOf(segments, length, audio.sampleRate), buffers);
    stretching = true;
  };

  const stretchLeadSeconds = (): number =>
    stretching && stretch !== null ? stretch.leadSeconds : 0;

  const scheduleSources = (audio: AudioContext, run: MixRun): void => {
    for (const piece of mixPiecesOf(segments, run.from, run.to)) {
      const buffer = buffers.get(piece.mediaItemId);

      if (buffer !== undefined) {
        const source = audio.createBufferSource();
        source.buffer = buffer;
        source.playbackRate.value = run.rate;
        source.connect(audio.destination);
        source.start(
          run.contextStart + (piece.timelineStart - run.from) / run.rate,
          piece.sourceOffset,
          piece.duration,
        );
        source.onended = () => {
          sources = sources.filter((playing) => playing !== source);
        };
        sources.push(source);
      }
    }
  };

  const leadBefore = (from: number, musicStart: number): number => {
    const countIn = countInOf(segments, from, current.rate, current.countInBeats);

    if (countIn === null) {
      return musicStart;
    }

    const audio = sharedAudioContext();
    const counted = musicStart + countIn.leadSeconds;
    const keptSince = audio.currentTime - FINISHED_RUN_GRACE_SECONDS;
    clicks = [
      ...clicks.filter((click) => click.endsAt >= keptSince),
      ...countIn.clicks.map((click, index) =>
        scheduleClick(audio, musicStart + click.offsetSeconds, index === 0),
      ),
    ];
    leads = [
      ...leads.filter((kept) => kept.musicStart >= keptSince),
      { musicStart: counted, countIn },
    ];

    return counted;
  };

  const countClicksIn = (audio: AudioContext, run: MixRun): MixClick[] =>
    (countClicks ?? [])
      .filter((mark) => mark.seconds >= run.from && mark.seconds < run.to)
      .map((mark) => {
        const first = mark.count === FIRST_COUNT;

        return scheduleClick(
          audio,
          run.contextStart + (mark.seconds - run.from) / run.rate,
          first,
          first ? CLICK_PEAK_GAIN : SOFT_CLICK_PEAK_GAIN,
        );
      });

  const scheduleRun = (from: number, to: number, contextStart: number): MixRun => {
    const audio = sharedAudioContext();
    const run: MixRun = { contextStart, from, to, rate: current.rate };

    if (stretching && stretch !== null) {
      stretch.play(run);
    } else {
      scheduleSources(audio, run);
    }

    const keptSince = audio.currentTime - FINISHED_RUN_GRACE_SECONDS;
    runs = [...runs.filter((kept) => runEndOf(kept) >= keptSince), run];
    clicks = [...clicks.filter((click) => click.endsAt >= keptSince), ...countClicksIn(audio, run)];
    return run;
  };

  const keepGoing = (): void => {
    const audio = sharedAudioContext();
    const last = runs.at(-1);

    if (clockStalled(audio)) {
      markAudioContextStale(audio);
      pause();
      return;
    }

    if (last === undefined) {
      return;
    }

    const loop = current.loop;

    if (loop !== null && loop.end > loop.start) {
      let scheduledUntil = runEndOf(last);
      while (scheduledUntil - audio.currentTime < LOOKAHEAD_SECONDS) {
        scheduledUntil = runEndOf(
          scheduleRun(loop.start, loop.end, leadBefore(loop.start, scheduledUntil)),
        );
      }
      return;
    }

    if (loop === null && audio.currentTime >= runEndOf(last)) {
      silence();
      restingAt = last.to;
      publish({ playing: false });
    }
  };

  const pause = (): void => {
    restingAt = position();
    silence();
    publish({ playing: false });
  };

  const interrupt = (): void => {
    if (current.playing) {
      pause();
    }
  };

  const startFrom = (from: number, counted = true): void => {
    const audio = sharedAudioContext();
    silence();
    const range = playRangeOf(clampTo(from, length), current.loop, length);

    if (range.end - range.start <= 0) {
      restingAt = range.start;
      publish({ playing: false });
      return;
    }

    restingAt = range.start;
    clockSeen = Number.NaN;
    stillWatches = 0;
    void audio.resume().catch(interrupt);
    prepareStretch(audio);
    engageStretch(audio);
    const startAt = audio.currentTime + START_LATENCY_SECONDS + stretchLeadSeconds();
    scheduleRun(range.start, range.end, counted ? leadBefore(range.start, startAt) : startAt);
    watch = setInterval(keepGoing, WATCH_INTERVAL_MS);
    stopWatchingInterruptions = watchPlaybackInterruptions(audio, interrupt);
    publish({ playing: true });
  };

  const prepareStretch = (audio: AudioContext): void => {
    if (stretchFor === audio) {
      return;
    }

    stretchFor = audio;
    stretch = null;
    void timeStretchOf(audio).then((ready) => {
      if (stretchFor !== audio) {
        return;
      }
      stretch = ready;
      if (ready !== null && current.playing && current.rate !== STRAIGHT_RATE) {
        startFrom(position(), false);
      }
    });
  };

  return {
    load: async () => {
      if (current.load === 'loading' || current.load === 'ready') {
        return;
      }

      publish({ load: 'loading' });
      prepareStretch(sharedAudioContext());
      try {
        await Promise.all(
          segments
            .filter((segment) => segment.audible)
            .map(async (segment) => {
              buffers.set(
                segment.mediaItemId,
                await studioMediaLoader.audioBuffer(segment.mediaItemId, segment.audioUrl),
              );
            }),
        );
        publish({ load: 'ready' });
      } catch {
        publish({ load: 'failed' });
      }
    },
    play: () => {
      if (current.load !== 'ready' || current.playing) {
        return;
      }
      playableAudioContext();
      startFrom(restingAt >= length ? 0 : restingAt);
    },
    pause,
    seek: (seconds) => {
      restingAt = clampTo(seconds, length);
      if (current.playing) {
        startFrom(restingAt);
      } else {
        publish({});
      }
    },
    setLoop: (range) => {
      const at = position();
      publish({ loop: range });
      if (current.playing) {
        startFrom(at);
      } else if (range !== null && (at < range.start || at >= range.end)) {
        restingAt = range.start;
        publish({});
      }
    },
    setRate: (rate) => {
      const at = position();
      publish({ rate });
      if (current.playing) {
        startFrom(at, false);
      }
    },
    setCountIn: (beats) => {
      publish({ countInBeats: beats });
    },
    clickCounts: (marks) => {
      if (sameMarks(countClicks, marks)) {
        return;
      }
      countClicks = marks;
      if (current.playing) {
        startFrom(position(), false);
      }
    },
    click: () => {
      const audio = sharedAudioContext();
      scheduleClick(audio, audio.currentTime + START_LATENCY_SECONDS, false, SOFT_CLICK_PEAK_GAIN);
    },
    position,
    leadCount: () => {
      if (!current.playing) {
        return null;
      }

      const now = sharedAudioContext().currentTime;
      const lead = leads.find(
        (candidate) => now >= leadStartOf(candidate) && now < candidate.musicStart,
      );

      return lead === undefined ? null : countInAt(lead.countIn, now - leadStartOf(lead));
    },
    state: () => current,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispose: () => {
      restingAt = position();
      silence();
      stretch?.forget(owner);
      publish({ playing: false });
    },
  };
};
