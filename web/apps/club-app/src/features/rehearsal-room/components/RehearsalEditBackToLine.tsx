import { Navigate } from '@tanstack/react-router';
import type { FC } from 'react';
import { useEditor } from '../edit-context';

export const RehearsalEditBackToLine: FC = () => {
  const { editor } = useEditor().routes;

  if (editor === null) {
    return null;
  }

  return <Navigate to={editor.to} params={editor.params} search={editor.search} replace />;
};
