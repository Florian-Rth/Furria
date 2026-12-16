import type { PathCommand } from 'opentype.js';

const PATH_DECIMALS = 3;

const numberOf = (value: number): string => {
  const rounded = Number(value.toFixed(PATH_DECIMALS));

  return String(Object.is(rounded, -0) ? 0 : rounded);
};

const separatedOf = (text: string, index: number): string =>
  index > 0 && !text.startsWith('-') ? ` ${text}` : text;

const pointsOf = (values: readonly number[]): string =>
  values.map((value, index) => separatedOf(numberOf(value), index)).join('');

const commandDataOf = (command: PathCommand): string => {
  switch (command.type) {
    case 'M':
    case 'L':
      return `${command.type}${pointsOf([command.x, command.y])}`;
    case 'Q':
      return `Q${pointsOf([command.x1, command.y1, command.x, command.y])}`;
    case 'C':
      return `C${pointsOf([command.x1, command.y1, command.x2, command.y2, command.x, command.y])}`;
    case 'Z':
      return 'Z';
  }
};

export const pathDataOf = (commands: readonly PathCommand[]): string =>
  commands.map(commandDataOf).join('');
