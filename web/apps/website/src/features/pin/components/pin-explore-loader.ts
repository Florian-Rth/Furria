type ExploreViewModule = typeof import('./PinExploreView');

let pending: Promise<ExploreViewModule> | null = null;

export const loadExploreView = (): Promise<ExploreViewModule> => {
  pending ??= import('./PinExploreView').catch((error: Error) => {
    pending = null;
    throw error;
  });
  return pending;
};
