export const LOGO_HIDDEN_NOTICE = 'Logo ausgeblendet';
export const LOGO_ADDED_NOTICE = 'Logo hinzugefügt';
export const LOGO_NAME_LABEL = 'Name';
export const LOGO_NAME_HINT = 'Leer lassen für den Dateinamen';
export const LOGO_NAME_MAX = 60;
export const LOGO_UPLOAD = 'Logo hochladen';
export const LOGO_UPLOADING = 'Lädt hoch …';
export const LOGO_HIDE = 'Ausblenden';
export const LOGO_HIDE_CONFIRM = {
  eyebrow: 'Logo',
  question: 'Logo ausblenden?',
  explanation: 'Es steht nicht mehr zur Wahl und lässt sich nicht wieder einblenden.',
  confirmLabel: LOGO_HIDE,
  cancelLabel: 'Behalten',
  closeLabel: 'Schließen',
};
export const LOGO_VECTOR = 'SVG';
export const LOGO_RASTER = 'Druck';
export const NO_LOGOS = 'Noch kein Logo.';
export const LOGO_TOO_LARGE = 'Das SVG ist größer als 256 KB.';
export const LOGO_WRONG_TYPE = 'Nur SVG, PNG, JPEG oder WebP.';
export const LOGO_ACCEPT = '.svg,image/svg+xml,image/png,image/jpeg,image/webp';
export const LOGO_SVG_MAX_BYTES = 256 * 1024;
export const LOGOS_LOAD_FAILED = 'Konnte nicht geladen werden.';
export const LOGOS_NOT_FOUND = 'Gibt es nicht mehr.';
export const LOGOS_RETRY = 'Erneut versuchen';

export const PRINT_LOGO_SPOTS = {
  upload: 'print-logo-upload',
} as const;
