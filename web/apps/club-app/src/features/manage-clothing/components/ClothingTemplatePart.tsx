import { KkButton } from '@furria/ui/KkButton';
import { KkColourDot } from '@furria/ui/KkColourDot';
import { KkIconButton } from '@furria/ui/KkIconButton';
import { KkNumberField } from '@furria/ui/KkNumberField';
import { KkPanel } from '@furria/ui/KkPanel';
import { KkSelectField } from '@furria/ui/KkSelectField';
import { KkText } from '@furria/ui/KkText';
import { KkTextField } from '@furria/ui/KkTextField';
import Stack from '@mui/material/Stack';
import type { ChangeEvent, FC } from 'react';
import { PLOT_FONT_LABELS, PLOT_FONTS } from '@/features/clothing/plot-fonts';
import { PlotFontSchema } from '@/features/clothing/print-schemas';
import type { PrintLogoKeeping } from '@/features/print-logos/hooks/use-print-logo-keeper';
import type { PartControl } from '../hooks/use-template-form';
import {
  CHARS_STEP_LABELS,
  FIXED_TEXT_MAX,
  PART_CENTRE,
  PART_FOIL_LABEL,
  PART_FONT_LABEL,
  PART_FULL_WIDTH,
  PART_KIND_LABELS,
  PART_MAX_CHARS_LABEL,
  PART_REMOVE,
  PART_TEXT_LABEL,
} from '../print-copy';
import { charsLimitOf, isLogoPart } from '../template-parts';
import { ClothingTemplatePartLogo } from './ClothingTemplatePartLogo';

const FONT_OPTIONS = PLOT_FONTS.map((font) => ({ value: font, label: PLOT_FONT_LABELS[font] }));

interface ClothingTemplatePartProps {
  control: PartControl;
  clubLogos: PrintLogoKeeping;
}

export const ClothingTemplatePart: FC<ClothingTemplatePartProps> = ({ control, clubLogos }) => {
  const { part } = control;
  const fieldName = `part-${part.key}`;
  const changeText = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    control.edit({ fixedText: event.target.value });
  };
  const changeMaxChars = (maxChars: string): void => {
    control.edit({ maxChars });
  };
  const chooseLogo = (fixedLogoId: number): void => {
    control.edit({ fixedLogoId });
  };
  const chooseFont = (value: string): void => {
    const font = PlotFontSchema.safeParse(value);
    if (font.success) {
      control.edit({ fontKey: font.data });
    }
  };
  const chooseFoil = (value: string): void => {
    control.edit({ plotFoilId: Number(value) });
  };
  const limit = charsLimitOf(part.kind);
  const text =
    part.kind === 'fixedText' ? (
      <KkTextField
        name={`${fieldName}-text`}
        label={PART_TEXT_LABEL}
        value={part.fixedText}
        onChange={changeText}
        maxLength={FIXED_TEXT_MAX}
        autoComplete="off"
        required
      />
    ) : null;
  const logo =
    part.kind === 'fixedLogo' ? (
      <ClothingTemplatePartLogo
        logos={clubLogos}
        printLogoId={part.fixedLogoId}
        onPick={chooseLogo}
      />
    ) : null;
  const chars =
    limit === null ? null : (
      <KkNumberField
        name={`${fieldName}-chars`}
        label={PART_MAX_CHARS_LABEL}
        value={part.maxChars}
        onChange={changeMaxChars}
        stepLabels={CHARS_STEP_LABELS}
        min={1}
        max={limit}
      />
    );
  const font = isLogoPart(part.kind) ? null : (
    <KkSelectField
      name={`${fieldName}-font`}
      label={PART_FONT_LABEL}
      value={part.fontKey}
      options={FONT_OPTIONS}
      onChange={chooseFont}
    />
  );
  const foilDot = control.foilHex === null ? null : <KkColourDot colour={control.foilHex} />;
  const foilValue = part.plotFoilId === null ? '' : String(part.plotFoilId);

  return (
    <KkPanel variant="block" highlight>
      <Stack data-clothing-template-part sx={{ gap: 1.5, minWidth: 0 }}>
        <Stack direction="row" sx={{ alignItems: 'center', gap: 1, minWidth: 0 }}>
          <Stack sx={{ flex: 1, minWidth: 0 }}>
            <KkText variant="subtitle1">{PART_KIND_LABELS[part.kind]}</KkText>
            <KkText variant="caption" tone="secondary">
              {control.size}
            </KkText>
          </Stack>
          <KkIconButton label={PART_REMOVE} icon="delete" onClick={control.remove} />
        </Stack>
        {text}
        {logo}
        {chars}
        {font}
        <Stack direction="row" sx={{ gap: 1, alignItems: 'center', minWidth: 0 }}>
          {foilDot}
          <KkSelectField
            name={`${fieldName}-foil`}
            label={PART_FOIL_LABEL}
            value={foilValue}
            options={control.foilOptions}
            onChange={chooseFoil}
            sx={{ flex: 1 }}
          />
        </Stack>
        <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>
          <KkButton variant="outlined" size="small" onClick={control.centre}>
            {PART_CENTRE}
          </KkButton>
          <KkButton variant="outlined" size="small" onClick={control.fillWidth}>
            {PART_FULL_WIDTH}
          </KkButton>
        </Stack>
      </Stack>
    </KkPanel>
  );
};
