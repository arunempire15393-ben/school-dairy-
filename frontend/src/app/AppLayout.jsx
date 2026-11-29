import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  AppBar, Avatar, Box, Chip, Divider, Drawer, IconButton, List,
  ListItemButton, ListItemIcon, ListItemText, Toolbar, Typography,
} from '@mui/material';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded';
import ChatRoundedIcon from '@mui/icons-material/ChatRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import { useAuth } from '../features/auth/AuthContext';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import NotificationBell from '../features/notifications/NotificationBell';

const WIDTH = 250;

const NAV = [
  { label: 'Dashboard', to: '/dashboard', icon: <DashboardRoundedIcon />, roles: ['student', 'teacher', 'parent'] },
  { label: 'Homework', to: '/homework', icon: <MenuBookRoundedIcon />, roles: ['student', 'teacher', 'parent'] },
  { label: 'Messages', to: '/messages', icon: <ChatRoundedIcon />, roles: ['teacher', 'parent'] },
    { label: 'AI Assistant', to: '/assistant', icon: <AutoAwesomeRoundedIcon />, roles: ['student', 'teacher', 'parent'] },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  const drawer = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box sx={{ p: 2.5, display: 'flex', alignItems: 'center', gap: 1 }}>
        <SchoolRoundedIcon color="primary" />
        <Typography variant="h6" color="primary">SchoolConnect</Typography>
      </Box>
      <Divider />

      <List sx={{ p: 1.5, flexGrow: 1 }}>
        {NAV.filter((item) => item.roles.includes(user.role)).map((item) => (
          <ListItemButton
            key={item.to}
            component={Link}
            to={item.to}
            selected={pathname === item.to}
            onClick={() => setOpen(false)}
            sx={{ borderRadius: 2, mb: 0.5 }}
          >
            <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItemButton>
        ))}
      </List>

      <Divider />
      <Box sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
          <Avatar sx={{ bgcolor: 'primary.main' }}>{user.name.charAt(0)}</Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography fontWeight={600} noWrap>{user.name}</Typography>
            <Chip size="small" label={user.role} sx={{ textTransform: 'capitalize' }} />
          </Box>
        </Box>
        <ListItemButton onClick={logout} sx={{ borderRadius: 2 }}>
          <ListItemIcon sx={{ minWidth: 40 }}><LogoutRoundedIcon /></ListItemIcon>
          <ListItemText primary="Sign out" />
        </ListItemButton>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppBar
        position="fixed"
        color="inherit"
        elevation={0}
        sx={{ display: { md: 'none' }, borderBottom: '1px solid #e5e9f2' }}
      >
        <Toolbar>
          <IconButton edge="start" onClick={() => setOpen(true)} sx={{ mr: 1 }}>
            <MenuRoundedIcon />
          </IconButton>
          <Typography variant="h6" color="primary">SchoolConnect</Typography>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { md: WIDTH }, flexShrink: { md: 0 } }}>
        <Drawer
          variant="temporary"
          open={open}
          onClose={() => setOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': { width: WIDTH } }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          open
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': { width: WIDTH, borderRight: '1px solid #e5e9f2' },
          }}
        >
          {drawer}
        </Drawer>
      </Box>

              <Box sx={{ maxWidth: 900, mx: 'auto' }}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1 }}>
            <NotificationBell />
          </Box>
          <Outlet />
        </Box>
    </Box>
  );
}