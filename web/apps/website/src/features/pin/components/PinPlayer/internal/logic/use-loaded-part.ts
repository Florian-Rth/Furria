import { useEffect, useState } from 'react';

export const useLoadedPart = <T>(load: () => Promise<T>, wanted: boolean): T | null => {
  const [part, setPart] = useState<{ module: T } | null>(null);

  useEffect(() => {
    if (!wanted || part !== null) {
      return undefined;
    }
    let alive = true;
    load()
      .then((module) => {
        if (alive) {
          setPart({ module });
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [wanted, part, load]);

  return part === null ? null : part.module;
};
