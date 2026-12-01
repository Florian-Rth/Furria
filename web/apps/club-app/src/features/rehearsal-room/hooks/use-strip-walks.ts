import { walkKeyOf } from '@furria/studio/timeline-rows';
import { useEditor } from '../edit-context';
import type { EditorStripWalks } from './use-editor-strip';

export const useStripWalks = (): EditorStripWalks => {
  const { playback, routes } = useEditor();
  const { player } = playback;
  const route = routes.picture;
  const onWalkPane = route?.pane === 'walk';

  return {
    selectedKey: route === null || !onWalkPane ? null : walkKeyOf(route.stepId),
    onTap: (walk) => {
      player.pause();
      player.seek(walk.range.start);
      if (onWalkPane) {
        routes.showWalk(walk.stepId);
      } else {
        routes.openWalk(walk.stepId);
      }
    },
  };
};
