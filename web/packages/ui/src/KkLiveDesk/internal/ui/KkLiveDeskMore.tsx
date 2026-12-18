import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import type { FC } from 'react';
import { KkBottomDrawer } from '../../../KkBottomDrawer/KkBottomDrawer';
import { KkIcon } from '../../../KkIcon';
import type { KkLiveDeskMoreItem } from '../../live-desk-types';

interface KkLiveDeskMoreProps {
  label: string;
  closeLabel: string;
  open: boolean;
  items: readonly KkLiveDeskMoreItem[];
  onClose: () => void;
}

export const KkLiveDeskMore: FC<KkLiveDeskMoreProps> = ({
  label,
  closeLabel,
  open,
  items,
  onClose,
}) => {
  const entries = items.map((item) => {
    const choose = (): void => {
      onClose();
      item.onSelect();
    };
    const color = item.tone === 'danger' ? 'error.main' : 'text.primary';

    return (
      <ListItemButton
        key={item.id}
        onClick={choose}
        sx={{ typography: 'body1', fontWeight: 700, color, minHeight: '3.25rem', px: 3 }}
      >
        <ListItemIcon sx={{ color: 'inherit' }}>
          <KkIcon name={item.icon} size="small" />
        </ListItemIcon>
        {item.label}
      </ListItemButton>
    );
  });

  return (
    <KkBottomDrawer open={open} label={label} closeLabel={closeLabel} onClose={onClose}>
      <List aria-label={label} sx={{ pb: 2 }}>
        {entries}
      </List>
    </KkBottomDrawer>
  );
};
