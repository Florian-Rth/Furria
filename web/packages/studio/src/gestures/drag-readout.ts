export const formatReadoutMetres = (metres: number): string =>
  `${Math.abs(metres).toFixed(1).replace('.', ',')} m`;
