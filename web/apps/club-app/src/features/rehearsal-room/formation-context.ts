import { createContext, useContext } from 'react';
import type { FormationMode } from './hooks/use-formation-mode';

export const FormationContext = createContext<FormationMode | null>(null);

export const useFormation = (): FormationMode => {
  const formation = useContext(FormationContext);

  if (formation === null) {
    throw new Error('useFormation must be used inside the Aufstellung of the Probenraum editor.');
  }

  return formation;
};
