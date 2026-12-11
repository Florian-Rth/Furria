import { useState } from 'react';

export interface OrderEditing {
  editing: boolean;
  start: () => void;
  stop: () => void;
}

export const useOrderEditing = (canEdit: boolean): OrderEditing => {
  const [isEditing, setEditing] = useState(false);

  const start = (): void => {
    setEditing(true);
  };
  const stop = (): void => {
    setEditing(false);
  };

  return { editing: canEdit && isEditing, start, stop };
};
