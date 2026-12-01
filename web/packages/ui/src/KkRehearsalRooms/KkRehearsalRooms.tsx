import { KkRehearsalRoomsActions } from './internal/layout/KkRehearsalRoomsActions';
import { KkRehearsalRoomsRoot } from './internal/layout/KkRehearsalRoomsRoot';
import { KkRehearsalRoomsAdd } from './internal/ui/KkRehearsalRoomsAdd';
import { KkRehearsalRoomsEmptyRoom } from './internal/ui/KkRehearsalRoomsEmptyRoom';
import { KkRehearsalRoomsLabel } from './internal/ui/KkRehearsalRoomsLabel';
import { KkRehearsalRoomsPastRoom } from './internal/ui/KkRehearsalRoomsPastRoom';
import { KkRehearsalRoomsRoom } from './internal/ui/KkRehearsalRoomsRoom';

export const KkRehearsalRooms = Object.assign(KkRehearsalRoomsRoot, {
  Room: KkRehearsalRoomsRoom,
  EmptyRoom: KkRehearsalRoomsEmptyRoom,
  Actions: KkRehearsalRoomsActions,
  Add: KkRehearsalRoomsAdd,
  Label: KkRehearsalRoomsLabel,
  PastRoom: KkRehearsalRoomsPastRoom,
});
