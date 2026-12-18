export interface ScreenFrame {
  top: number;
  bottom: number;
}

export const screenFrame: ScreenFrame = { top: 0, bottom: 1 };

export const framedY = (y: number): number =>
  screenFrame.top + y * (screenFrame.bottom - screenFrame.top);

export const framedHeight = (height: number): number =>
  height * (screenFrame.bottom - screenFrame.top);
