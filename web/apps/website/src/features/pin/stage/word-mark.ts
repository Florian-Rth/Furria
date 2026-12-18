import { CanvasTexture } from 'three';

const WORD_FONT = '400 1em Anton';
const CANVAS_WIDTH = 1024;
const CANVAS_HEIGHT = 320;

export const WORD_ASPECT = CANVAS_WIDTH / CANVAS_HEIGHT;

export interface WordMark {
  texture: CanvasTexture;
  ready: () => boolean;
  dispose: () => void;
}

const draw = (canvas: HTMLCanvasElement, word: string): boolean => {
  const context = canvas.getContext('2d');
  if (context === null) {
    return false;
  }
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  context.fillStyle = '#000';
  context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  context.fillStyle = '#fff';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.shadowColor = '#fff';
  context.shadowBlur = 6;
  context.font = `400 ${Math.round(CANVAS_HEIGHT * 0.78)}px Anton, sans-serif`;
  context.fillText(word, CANVAS_WIDTH / 2, CANVAS_HEIGHT * 0.53);
  return true;
};

export const createWordMark = (word: string): WordMark => {
  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  const texture = new CanvasTexture(canvas);
  let drawn = false;
  let disposed = false;
  document.fonts
    .load(WORD_FONT)
    .then(() => {
      if (disposed) {
        return;
      }
      drawn = draw(canvas, word);
      texture.needsUpdate = true;
    })
    .catch(() => {});
  return {
    texture,
    ready: () => drawn,
    dispose: () => {
      disposed = true;
      texture.dispose();
    },
  };
};
