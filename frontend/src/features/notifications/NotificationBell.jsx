import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, Box, Button, Divider, IconButton, Menu, MenuItem, Typography } from '@mui/material';
import NotificationsRoundedIcon from '@mui/icons-material/NotificationsRounded';
import { getNotifications, markRead, markAllRead } from './notifications.service';

export default function NotificationBell() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [anchor, setAnchor] = useState(null);

  const load = useCallback(async () => {
    try {
      const data = await getNotifications();
      setItems(data.items);
      setUnread(data.unread);
    } catch (err) {
      // a failed refresh should never break the page
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, [load]);

  function handleOpen(e) {
    setAnchor(e.currentTarget);
    load();
  }

  async function handleClick(n) {
    setAnchor(null);
    try {
      if (!n.read) await markRead(n._id);
    } catch (err) {
      // ignore, we still open the page
    }
    load();
    if (n.link) navigate(n.link);
  }

  async function handleReadAll() {
    try {
      await markAllRead();
    } catch (err) {
      // ignore
    }
    load();
  }

  return (
    <>
      <IconButton onClick={handleOpen} aria-label="Notifications">
        <Badge badgeContent={unread} color="error">
          <NotificationsRoundedIcon />
        </Badge>
      </IconButton>

      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        slotProps={{ paper: { sx: { width: 340, maxWidth: '92vw' } } }}
      >
        <Box sx={{ px: 2, py: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography fontWeight={700}>Notifications</Typography>
          <Button size="small" onClick={handleReadAll} disabled={unread === 0}>
            Mark all read
          </Button>
        </Box>
        <Divider />

        {items.length === 0 && (
          <Typography color="text.secondary" sx={{ p: 2 }}>
            No notifications yet.
          </Typography>
        )}

        {items.map((n) => (
          <MenuItem
            key={n._id}
            onClick={() => handleClick(n)}
            sx={{
              whiteSpace: 'normal',
              alignItems: 'flex-start',
              bgcolor: n.read ? 'transparent' : 'action.hover',
            }}
          >
            <Box>
              <Typography fontWeight={n.read ? 400 : 700}>{n.title}</Typography>
              <Typography variant="body2" color="text.secondary">{n.body}</Typography>
              <Typography variant="caption" color="text.secondary">
                {new Date(n.createdAt).toLocaleString()}
              </Typography>
            </Box>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}