import { NeutralToneMapping, SRGBColorSpace, WebGLRenderer } from 'three';
import type { Viewport } from './pose';

export interface PinRenderer {
  renderer: WebGLRenderer;
  viewport: () => Viewport;
  resize: () => boolean;
  setPixelRatio: (ratio: number) => void;
  dispose: () => void;
}

const MAX_PIXEL_RATIO = 2;
const ANDROID_PIXEL_RATIO = 1.75;
const ANDROID_AGENT = /Android/i;
const TOOLBAR_TOLERANCE = 0.25;

export const basePixelRatio = (): number =>
  Math.min(
    window.devicePixelRatio || 1,
    ANDROID_AGENT.test(navigator.userAgent) ? ANDROID_PIXEL_RATIO : MAX_PIXEL_RATIO,
  );

export const createPinRenderer = (host: HTMLElement): PinRenderer => {
  const renderer = new WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.localClippingEnabled = true;
  renderer.setClearColor(0x000000, 1);
  renderer.setPixelRatio(basePixelRatio());
  const canvas = renderer.domElement;
  canvas.style.display = 'block';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  host.appendChild(canvas);
  let viewport: Viewport = { width: 0, height: 0 };

  const resize = (): boolean => {
    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    const toolbarOnly =
      width === viewport.width &&
      viewport.height > 0 &&
      Math.abs(height - viewport.height) / viewport.height < TOOLBAR_TOLERANCE;
    if ((width === viewport.width && height === viewport.height) || toolbarOnly) {
      return false;
    }
    viewport = { width, height };
    renderer.setSize(width, height, false);
    return true;
  };

  resize();

  return {
    renderer,
    viewport: () => viewport,
    resize,
    setPixelRatio: (ratio) => {
      renderer.setPixelRatio(ratio);
      renderer.setSize(viewport.width, viewport.height, false);
    },
    dispose: () => {
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
};
