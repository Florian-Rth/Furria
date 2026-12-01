import { createContext, useContext } from 'react';
import type { EditorScreen } from './hooks/use-editor-screen';

export const EditorContext = createContext<EditorScreen | null>(null);

export const useEditor = (): EditorScreen => {
  const editor = useContext(EditorContext);

  if (editor === null) {
    throw new Error('useEditor must be used inside the Probenraum editor.');
  }

  return editor;
};
