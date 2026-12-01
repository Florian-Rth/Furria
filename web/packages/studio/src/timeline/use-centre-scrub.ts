import type { AnimationPlaybackControls, MotionValue } from 'motion/react';
import { animate, useMotionValue, useMotionValueEvent, useReducedMotion } from 'motion/react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { MixPlayer } from '../engine/mix-player';
import { steerPlayback } from '../engine/use-playback-seconds';
import type {
  GestureIntent,
  GesturePoint,
  GesturePolicy,
  GesturePrecisionTier,
} from '../gestures/gesture-recogniser';
import { pickHitTarget } from '../gestures/hit-priority';
import { BOUNCE_BACK, clampToBounds, momentumOf, momentumTargetOf } from '../gestures/pan-bounds';
import type { GestureHandlers } from '../gestures/use-gesture';
import { useGesture } from '../gestures/use-gesture';
import { usePanAxis } from '../gestures/use-pan-axis';
import type { StripWindow } from './centre-scrub';
import {
  centreBoundsOf,
  centreOffsetOf,
  centrePxPerSecondOf,
  centreScaleOf,
  centreSecondsOf,
  centreZoomLimitsOf,
  flickVelocityOf,
  secondsAtX,
  stripChunkOf,
  stripOutrunOf,
  stripSharesOf,
  stripWindowOf,
} from './centre-scrub';
import type { CentreTaps, LaneBand } from './centre-targets';
import { targetHitsOf } from './centre-targets';
import type { TimelineWindow } from './timeline-geometry';

export interface CentreScrub {
  areaRef: (node: HTMLElement | SVGElement | null) => void;
  handlers: GestureHandlers;
  x: MotionValue<number>;
  scale: MotionValue<number>;
  contentWidth: number;
  strip: StripWindow;
  window: TimelineWindow;
  width: number;
  pxPerSecond: number;
}

interface UseCentreScrubOptions {
  player: MixPlayer;
  length: number;
  seek: (seconds: number) => void;
  taps?: CentreTaps | null;
  snap?: ((seconds: number) => number) | null;
}

type CentreDrag =
  | { kind: 'scrub'; tier: GesturePrecisionTier }
  | { kind: 'navigate'; seconds: number };

const POLICY: GesturePolicy = { drag: true, navigate: true, longPress: false, precision: 'x' };
const TAP_GLIDE = { type: 'spring', stiffness: 320, damping: 38 } as const;
const SNAP_GLIDE = { type: 'spring', stiffness: 520, damping: 46 } as const;
const SNAPPED_SECONDS = 0.001;
const WHEEL_COMMIT_MS = 160;
const REACH_STEP = 0.5;
const LANE = '[data-timeline-lane]';

const laneBandsOf = (area: HTMLElement | SVGElement | null): Map<string, LaneBand> => {
  const bands = new Map<string, LaneBand>();
  if (area === null) {
    return bands;
  }
  const top = area.getBoundingClientRect().top;
  for (const lane of area.querySelectorAll<HTMLElement>(LANE)) {
    const key = lane.dataset.timelineLane;
    const box = lane.getBoundingClientRect();
    if (key !== undefined) {
      bands.set(key, { top: box.top - top, height: box.height });
    }
  }

  return bands;
};

export const useCentreScrub = ({
  player,
  length,
  seek,
  taps = null,
  snap = null,
}: UseCentreScrubOptions): CentreScrub => {
  const reducedMotion = useReducedMotion() ?? false;
  const [chosenPxPerSecond, setChosenPxPerSecond] = useState<number | null>(null);
  const [anchor, setAnchor] = useState(0);
  const [reach, setReach] = useState(1);
  const drag = useRef<CentreDrag | null>(null);
  const steering = useRef(false);
  const resume = useRef(false);
  const stopTap = useRef(false);
  const wheelCommit = useRef<ReturnType<typeof setTimeout> | null>(null);
  const glide = useRef<AnimationPlaybackControls | null>(null);
  const lastNow = useRef(0);
  const seenPlayer = useRef<MixPlayer | null>(null);
  const area = useRef<HTMLElement | SVGElement | null>(null);
  const scale = useMotionValue(1);

  const onIntent = (intent: GestureIntent): void => {
    handleIntent(intent);
  };
  const gesture = useGesture({ policy: POLICY, onIntent });
  const size = gesture.areaSize;
  const width = size?.width ?? 0;
  const centre = width / 2;
  const limits = centreZoomLimitsOf(length, width);
  const pxPerSecond = centrePxPerSecondOf(chosenPxPerSecond, limits);
  const bounds = centreBoundsOf(length, pxPerSecond, centre);
  const contentWidth = length * pxPerSecond;
  const reachWidth = width / reach;
  const strip = stripWindowOf(
    stripChunkOf(anchor * pxPerSecond, reachWidth),
    reachWidth,
    contentWidth,
  );
  const axis = usePanAxis({ bounds, dimension: width, initial: centre });
  const x = axis.value;

  const nowOf = (): number => centreSecondsOf(x.get(), pxPerSecond * scale.get(), centre, length);
  const secondsAt = (pointX: number): number => secondsAtX(pointX, x.get(), pxPerSecond, length);

  useMotionValueEvent(x, 'change', () => {
    const now = nowOf();
    lastNow.current = now;
    if (steering.current) {
      steerPlayback(player, now);
    }
    if (stripOutrunOf(strip, now * pxPerSecond, reachWidth, contentWidth)) {
      setAnchor(now);
    }
  });

  useLayoutEffect(() => {
    let frame: number | null = null;
    scale.jump(1);
    if (seenPlayer.current !== null && seenPlayer.current !== player) {
      glide.current?.stop();
      glide.current = null;
      steering.current = false;
      resume.current = false;
      steerPlayback(seenPlayer.current, null);
      player.seek(lastNow.current);
    }
    seenPlayer.current = player;
    const tick = (): void => {
      if (!steering.current) {
        x.jump(centreOffsetOf(player.position(), pxPerSecond * scale.get(), centre));
      }
      frame = player.state().playing ? requestAnimationFrame(tick) : null;
    };
    const wake = (): void => {
      if (frame === null) {
        tick();
      }
    };
    const unsubscribe = player.subscribe(wake);
    wake();
    setAnchor(lastNow.current);

    return () => {
      unsubscribe();
      if (frame !== null) {
        cancelAnimationFrame(frame);
      }
    };
  }, [player, pxPerSecond, centre, x, scale]);

  useEffect(
    () => () => {
      glide.current?.stop();
      if (wheelCommit.current !== null) {
        clearTimeout(wheelCommit.current);
      }
    },
    [],
  );

  useEffect(
    () => () => {
      const left = seenPlayer.current;
      if (left === null || !steering.current) {
        return;
      }
      if (resume.current) {
        left.seek(lastNow.current);
        left.play();
      }
      steerPlayback(left, null);
    },
    [],
  );

  const takeOver = (): void => {
    glide.current?.stop();
    glide.current = null;
    if (!steering.current) {
      steering.current = true;
      steerPlayback(player, nowOf());
      resume.current = player.state().playing;
      if (resume.current) {
        player.pause();
      }
    }
  };

  const glidesToCount = (): boolean => {
    if (snap === null) {
      return false;
    }
    const now = nowOf();
    const counted = snap(now);
    if (Math.abs(counted - now) < SNAPPED_SECONDS) {
      return false;
    }
    const target = centreOffsetOf(counted, pxPerSecond * scale.get(), centre);
    if (reducedMotion) {
      axis.jumpTo(target);
      return false;
    }
    glide.current = animate(x, target, { ...SNAP_GLIDE, onComplete: glideDone });

    return true;
  };

  const settle = (): void => {
    if (!steering.current || glidesToCount()) {
      return;
    }
    glide.current = null;
    steering.current = false;
    seek(nowOf());
    steerPlayback(player, null);
    if (resume.current) {
      resume.current = false;
      player.play();
    }
  };

  const glideDone = (): void => {
    settle();
  };

  const release = (velocityPerMs: number, tier: GesturePrecisionTier): void => {
    const resting = clampToBounds(x.get(), bounds);
    const flick = flickVelocityOf(velocityPerMs, tier);
    if (resting !== x.get() && !reducedMotion) {
      glide.current = animate(x, resting, { ...BOUNCE_BACK, onComplete: glideDone });
      return;
    }
    if (flick === 0 || reducedMotion) {
      axis.jumpTo(resting);
      settle();
      return;
    }
    const momentum = momentumOf(flick, bounds);
    glide.current = animate(x, momentumTargetOf(x.get(), momentum), {
      type: 'inertia',
      ...momentum,
      onComplete: glideDone,
    });
  };

  const glideTo = (seconds: number): void => {
    takeOver();
    const target = centreOffsetOf(seconds, pxPerSecond, centre);
    if (reducedMotion) {
      axis.jumpTo(target);
      settle();
      return;
    }
    glide.current = animate(x, target, { ...TAP_GLIDE, onComplete: glideDone });
  };

  const tappedKeyAt = (point: GesturePoint): string | null =>
    taps === null
      ? null
      : pickHitTarget(
          targetHitsOf(taps.targets, x.get(), pxPerSecond, laneBandsOf(area.current)),
          point,
        );

  const navigate = (intent: Extract<GestureIntent, { kind: 'navigate' }>): void => {
    const current = drag.current;
    if (current !== null && current.kind !== 'navigate') {
      return;
    }
    const oneShot = current === null;
    if (oneShot) {
      takeOver();
    }
    const from = current?.seconds ?? nowOf();
    const zoom = centreScaleOf(pxPerSecond, scale.get() * intent.scale, limits);
    const shownPxPerSecond = pxPerSecond * zoom;
    const seconds = Math.min(Math.max(from - intent.dx / shownPxPerSecond, 0), length);
    scale.jump(zoom);
    x.jump(centreOffsetOf(seconds, shownPxPerSecond, centre));
    if (zoom < reach * REACH_STEP) {
      setReach(zoom);
    }
    if (oneShot) {
      commitWheel(seconds);
      return;
    }
    drag.current = { kind: 'navigate', seconds };
  };

  const commitZoom = (seconds: number): void => {
    settle();
    setReach(1);
    setAnchor(seconds);
    setChosenPxPerSecond(pxPerSecond * scale.get());
  };

  const commitWheel = (seconds: number): void => {
    if (wheelCommit.current !== null) {
      clearTimeout(wheelCommit.current);
    }
    wheelCommit.current = setTimeout(() => {
      wheelCommit.current = null;
      commitZoom(seconds);
    }, WHEEL_COMMIT_MS);
  };

  const endDrag = (velocityPerMs: number): void => {
    const current = drag.current;
    drag.current = null;
    if (current?.kind === 'scrub') {
      release(velocityPerMs, current.tier);
    }
  };

  const handleIntent = (intent: GestureIntent): void => {
    switch (intent.kind) {
      case 'press':
        if (glide.current !== null) {
          takeOver();
          axis.grab();
          stopTap.current = true;
        }
        return;
      case 'tap': {
        if (stopTap.current) {
          stopTap.current = false;
          settle();
          return;
        }
        const tapped = tappedKeyAt(intent.point);
        if (tapped !== null) {
          taps?.onTap(tapped);
          return;
        }
        glideTo(secondsAt(intent.point.x));
        return;
      }
      case 'pressCancel':
        stopTap.current = false;
        return;
      case 'dragStart':
        stopTap.current = false;
        takeOver();
        axis.grab();
        drag.current = { kind: 'scrub', tier: 'full' };
        return;
      case 'drag':
        if (drag.current?.kind === 'scrub') {
          drag.current = { kind: 'scrub', tier: intent.precision };
          axis.follow(intent.delta.x);
        }
        return;
      case 'dragEnd':
        endDrag(intent.velocity.x);
        return;
      case 'dragCancel':
        endDrag(0);
        return;
      case 'navigateStart':
        takeOver();
        drag.current = { kind: 'navigate', seconds: nowOf() };
        return;
      case 'navigate':
        navigate(intent);
        return;
      case 'navigateEnd': {
        const current = drag.current;
        drag.current = null;
        if (current?.kind !== 'navigate') {
          return;
        }
        commitZoom(current.seconds);
        return;
      }
      default:
        return;
    }
  };

  const attachArea = (node: HTMLElement | SVGElement | null): void => {
    area.current = node;
    gesture.areaRef(node);
  };

  return {
    areaRef: attachArea,
    handlers: gesture.handlers,
    x,
    scale,
    contentWidth,
    strip,
    window: stripSharesOf(strip, contentWidth),
    width,
    pxPerSecond,
  };
};
