export type KkLinkSearchValues = Record<string, string | number | boolean>;

export type KkLinkSearch =
  | KkLinkSearchValues
  | ((previous: KkLinkSearchValues) => KkLinkSearchValues);
