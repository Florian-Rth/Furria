const ENCODED_NAME = /filename\*\s*=\s*([^']*)'[^']*'([^;]+)/i;
const PLAIN_NAME = /filename\s*=\s*("([^"]*)"|[^;]+)/i;
const PATH_PARTS = /[\\/]/;

const lastPathPartOf = (name: string): string => name.split(PATH_PARTS).pop()?.trim() ?? '';

const decodedOf = (encoded: string): string | null => {
  try {
    return decodeURIComponent(encoded.trim());
  } catch {
    return null;
  }
};

const encodedNameOf = (header: string): string | null => {
  const match = ENCODED_NAME.exec(header);
  const encoded = match?.[2];

  return encoded === undefined ? null : decodedOf(encoded);
};

const plainNameOf = (header: string): string | null => {
  const match = PLAIN_NAME.exec(header);

  return match === null ? null : (match[2] ?? match[1] ?? null);
};

export const plotFileNameOf = (header: string | null, fallback: string): string => {
  if (header === null) {
    return fallback;
  }
  const name = lastPathPartOf(encodedNameOf(header) ?? plainNameOf(header) ?? '');

  return name === '' ? fallback : name;
};
