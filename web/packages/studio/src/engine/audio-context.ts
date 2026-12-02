type AudioSessionType =
  | 'auto'
  | 'playback'
  | 'transient'
  | 'transient-solo'
  | 'ambient'
  | 'play-and-record';

interface AudioSession {
  type: AudioSessionType;
}

declare global {
  interface Navigator {
    readonly audioSession?: AudioSession;
  }
}

const BROKEN_STATES: ReadonlySet<string> = new Set(['closed', 'interrupted']);

let sharedContext: AudioContext | null = null;
let staleContext: AudioContext | null = null;

const preferPlaybackSession = (): void => {
  const session = navigator.audioSession;

  if (session !== undefined) {
    session.type = 'playback';
  }
};

export const sharedAudioContext = (): AudioContext => {
  if (sharedContext === null) {
    preferPlaybackSession();
    sharedContext = new AudioContext();
  }

  return sharedContext;
};

const renewedAudioContext = (): AudioContext => {
  const replaced = sharedContext;
  sharedContext = null;
  if (replaced !== null && replaced.state !== 'closed') {
    void replaced.close().catch(() => undefined);
  }

  return sharedAudioContext();
};

export const markAudioContextStale = (audio: AudioContext): void => {
  staleContext = audio;
};

export const playableAudioContext = (): AudioContext => {
  const audio = sharedAudioContext();

  return audio === staleContext || BROKEN_STATES.has(audio.state) ? renewedAudioContext() : audio;
};
