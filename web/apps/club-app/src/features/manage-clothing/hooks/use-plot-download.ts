import { useKkNotice } from '@furria/ui/KkNotice';
import { useMutation } from '@tanstack/react-query';
import { withFreshAccessToken } from '@/lib/api/session/session-store';
import { failureNoticeOf } from '../api';
import { PLOT_FILES_FAILED, PLOT_FILES_READY, PLOT_FILES_SAVE } from '../plot-copy';
import type { PlotBundle } from '../plot-requests';
import { requestPlotFiles } from '../plot-requests';
import { savePlotFile, sharePlotFile } from '../plot-save';

export interface PlotDownload {
  busy: boolean;
  start: () => void;
}

export const usePlotDownload = (bundle: PlotBundle): PlotDownload => {
  const raiseNotice = useKkNotice();
  const offerTap = (file: File): void => {
    raiseNotice({
      tone: 'info',
      message: PLOT_FILES_READY,
      icon: 'download',
      actions: [
        {
          id: 'save',
          label: PLOT_FILES_SAVE,
          onSelect: () => {
            void sharePlotFile(file);
          },
        },
      ],
    });
  };

  const deliver = (file: File): void => {
    void savePlotFile(file).then((outcome) => {
      if (outcome === 'needsTap') {
        offerTap(file);
      }
    });
  };

  const download = useMutation({
    mutationFn: () => withFreshAccessToken((accessToken) => requestPlotFiles(bundle, accessToken)),
    onSuccess: deliver,
    onError: (error) => {
      raiseNotice({ tone: 'error', message: failureNoticeOf(error) ?? PLOT_FILES_FAILED });
    },
  });

  return {
    busy: download.isPending,
    start: () => {
      download.mutate();
    },
  };
};
