import type { LiftPlacement } from './lift-placement';

export interface DragReadout<Value> {
  value: Value;
  placement: LiftPlacement;
}
