import colour from './assets/stills/final-colour.webp?url';
import copper from './assets/stills/final-copper.webp?url';
import design from './assets/stills/final-design.webp?url';
import flatLay from './assets/stills/final-flat-lay.webp?url';
import gold from './assets/stills/final-gold.webp?url';
import heroColour from './assets/stills/final-hero-colour.webp?url';
import nickel from './assets/stills/final-nickel.webp?url';
import resinGrey from './assets/stills/final-resin-grey.webp?url';
import universe from './assets/stills/final-universe.webp?url';
import xray from './assets/stills/final-xray.webp?url';
import firstPrint from './assets/stills/first-print-july.webp?url';
import hollowHandle from './assets/stills/hollow-handle-july.webp?url';
import workbench from './assets/stills/workbench-may.webp?url';
import type { PinSectionId } from './pin-sections';

export interface PinFallbackStillImage {
  src: string;
  aspectRatio: string;
}

const still = (src: string, width: number, height: number): PinFallbackStillImage => ({
  src,
  aspectRatio: `${width} / ${height}`,
});

export const PIN_FALLBACK_STILLS: Partial<Record<PinSectionId, PinFallbackStillImage>> = {
  opening: still(heroColour, 1080, 1080),
  flight: still(design, 761, 390),
  picture: still(workbench, 645, 616),
  printer: still(firstPrint, 769, 372),
  'hollow-handle': still(hollowHandle, 850, 347),
  backbone: still(xray, 793, 416),
  print: still(resinGrey, 761, 390),
  bath: still(copper, 761, 390),
  saga: still(nickel, 761, 390),
  metals: still(gold, 761, 390),
  colour: still(colour, 1080, 567),
  explode: still(flatLay, 1080, 567),
  universe: still(universe, 1080, 567),
};
