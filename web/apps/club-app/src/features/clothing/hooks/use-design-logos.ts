import type { PrintLogoUpload } from '@/features/print-logos/hooks/use-print-logo-upload';
import { usePrintLogoUpload } from '@/features/print-logos/hooks/use-print-logo-upload';
import type { PrintLogo } from '@/features/print-logos/schemas';
import { withFreshAccessToken } from '@/lib/api/session/session-store';
import { useMyPrintLogoCreation, useMyPrintLogosQuery } from '../api';
import type { DesignLogoChoice, LogoUsability } from '../design-garment';
import { designLogoChoiceOf } from '../design-garment';
import { requestMyPrintLogoHiding } from '../requests';
import { useLogoReadings } from './use-logo-aspects';
import type { OwnLogoHide } from './use-own-logo-hide';
import { useOwnLogoHide } from './use-own-logo-hide';

const NO_LOGOS: readonly PrintLogo[] = [];

export interface DesignLogoEvents {
  onAdded: (printLogoId: number) => void;
  onHidden: (printLogoId: number) => void;
}

export interface DesignLogos {
  logos: readonly PrintLogo[];
  isLoaded: boolean;
  isSettled: boolean;
  isFailed: boolean;
  isRead: boolean;
  aspects: ReadonlyMap<number, number>;
  unreadable: ReadonlySet<number>;
  usableIds: ReadonlySet<number>;
  choicesOf: (hasVectorFoil: boolean) => readonly DesignLogoChoice[];
  upload: PrintLogoUpload;
  logoHide: OwnLogoHide;
}

export const useDesignLogos = (events: DesignLogoEvents): DesignLogos => {
  const logosQuery = useMyPrintLogosQuery(true);
  const creation = useMyPrintLogoCreation();
  const logos = logosQuery.data?.logos ?? NO_LOGOS;
  const readings = useLogoReadings(logos);

  const upload = usePrintLogoUpload({
    create: (draft) => creation.mutateAsync(draft),
    discard: (printLogoId) =>
      withFreshAccessToken((accessToken) => requestMyPrintLogoHiding(printLogoId, accessToken)),
    onAdded: events.onAdded,
  });
  const logoHide = useOwnLogoHide(logos, events.onHidden);
  const isFailed = logosQuery.data === undefined && logosQuery.error !== null;

  const choicesOf = (hasVectorFoil: boolean): readonly DesignLogoChoice[] => {
    const usability: LogoUsability = { unreadable: readings.unreadable, hasVectorFoil };

    return logos.map((logo) => designLogoChoiceOf(logo, usability));
  };

  return {
    logos,
    isLoaded: logosQuery.data !== undefined,
    isSettled: logosQuery.data !== undefined || isFailed,
    isFailed,
    isRead: readings.isRead,
    aspects: readings.aspects,
    unreadable: readings.unreadable,
    usableIds: new Set(
      logos.flatMap((logo) =>
        logo.isPending || readings.unreadable.has(logo.printLogoId) ? [] : [logo.printLogoId],
      ),
    ),
    choicesOf,
    upload,
    logoHide,
  };
};
