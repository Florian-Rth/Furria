import type { StudioMusicTool } from '@furria/studio/studio-schemas';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { ACT_EDIT_PATH, actScreenPathOf } from '@/features/acts/act-screens';
import { originSearchOf } from '@/features/acts/acts-origin';
import { ActScreenSearchSchema } from '@/features/acts/schemas';

export const useStudioMusicRoute = (actId: number): ((tool: StudioMusicTool) => void) => {
  const navigate = useNavigate();
  const search = ActScreenSearchSchema.parse(useSearch({ strict: false }));

  return (tool) => {
    void navigate(
      tool === 'video'
        ? { to: actScreenPathOf(actId, { kind: 'videos' }), search: originSearchOf(search) }
        : {
            to: `${ACT_EDIT_PATH}/songs`,
            params: { actId: String(actId) },
            search: originSearchOf(search),
          },
    );
  };
};
