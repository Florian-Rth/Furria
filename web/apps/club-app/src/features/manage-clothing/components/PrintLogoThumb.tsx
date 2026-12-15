import { toImageSource } from '@furria/ui/image-source';
import { KkPhoto } from '@furria/ui/KkPhoto';
import type { FC } from 'react';
import { ROW_THUMB } from '../hub-sizes';
import { svgSourceOf } from '../print-logo-file';
import type { PrintLogo } from '../print-schemas';

const SQUARE = 1;
const THUMB_SIZES = '3.5rem';
const THUMB_PAINT = { ...ROW_THUMB, bgcolor: 'grey.300', borderRadius: 1 } as const;

interface PrintLogoThumbProps {
  logo: PrintLogo;
}

export const PrintLogoThumb: FC<PrintLogoThumbProps> = ({ logo }) => {
  const image =
    logo.svgMarkup === null
      ? toImageSource(logo.image, SQUARE, THUMB_SIZES)
      : { src: svgSourceOf(logo.svgMarkup) };

  return (
    <KkPhoto alt={logo.name} image={image} aspectRatio="1 / 1" fit="contain" sx={THUMB_PAINT} />
  );
};
