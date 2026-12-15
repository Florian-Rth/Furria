import type { FC } from 'react';
import type { StartBoard } from '../hooks/use-start-view';
import type { BoardPanel } from '../schemas';
import { AnnouncementsTile } from './AnnouncementsTile';
import { BeerDeskTile } from './BeerDeskTile';
import { BeerTabTile } from './BeerTabTile';
import { CalendarTile } from './CalendarTile';
import { ClothingTile } from './ClothingTile';
import { GalleryTile } from './GalleryTile';
import { GroupsTile } from './GroupsTile';
import { MineTile } from './MineTile';
import { NewsTile } from './NewsTile';
import { PracticeTile } from './PracticeTile';
import { ToDosTile } from './ToDosTile';

interface TileOfProps {
  panel: BoardPanel;
  board: StartBoard;
  order: number;
}

export const PanelTile: FC<TileOfProps> = ({ panel, board, order }) => {
  if (panel.kind === 'calendar') {
    return <CalendarTile panel={panel} board={board} order={order} />;
  }
  if (panel.kind === 'announcements') {
    return <AnnouncementsTile panel={panel} board={board} order={order} />;
  }
  if (panel.kind === 'mine') {
    return <MineTile panel={panel} board={board} order={order} />;
  }
  if (panel.kind === 'groups') {
    return <GroupsTile panel={panel} order={order} />;
  }
  if (panel.kind === 'gallery') {
    return <GalleryTile panel={panel} order={order} />;
  }
  if (panel.kind === 'news') {
    return <NewsTile panel={panel} board={board} order={order} />;
  }
  if (panel.kind === 'beerTab') {
    return <BeerTabTile panel={panel} board={board} order={order} />;
  }
  if (panel.kind === 'clothing') {
    return <ClothingTile panel={panel} order={order} />;
  }
  if (panel.kind === 'beerDesk') {
    return <BeerDeskTile panel={panel} order={order} />;
  }
  if (panel.kind === 'practice') {
    return <PracticeTile panel={panel} order={order} />;
  }

  return <ToDosTile panel={panel} order={order} />;
};
