import { useState } from 'react';
import { NavLink, Link as RouterLink } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Container,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Divider,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';

const NAV_ITEMS = [
  { label: 'Planner', to: '/' },
  { label: 'My Leave', to: '/leave' },
  { label: 'Long Breaks', to: '/breaks' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleDrawer = () => setMobileOpen((prev) => !prev);

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: '#5E1D28',
          borderBottom: '1px solid #4A151E',
          color: '#FAF7F2',
        }}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ justifyContent: 'space-between', minHeight: 60 }}>
            {/* Brand */}
            <Typography
              component={RouterLink}
              to="/"
              variant="h6"
              sx={{
                textDecoration: 'none',
                color: '#FAF7F2',
                fontSize: '1.25rem',
                letterSpacing: '0.01em',
              }}
            >
              Holiday Planner
            </Typography>

            {/* Desktop Navigation */}
            <Box sx={{ display: { xs: 'none', sm: 'flex' }, gap: 3 }}>
              {NAV_ITEMS.map((item) => (
                <Button
                  key={item.to}
                  component={NavLink}
                  to={item.to}
                  end={item.to === '/'}
                  disableRipple
                  sx={{
                    px: 0.5,
                    py: 1,
                    minWidth: 'auto',
                    borderRadius: 0,
                    fontSize: '0.9rem',
                    color: 'rgba(250, 247, 242, 0.72)',
                    borderBottom: '2px solid transparent',
                    '&:hover': {
                      bgcolor: 'transparent',
                      color: '#FAF7F2',
                    },
                    '&.active': {
                      color: '#FAF7F2',
                      fontWeight: 600,
                      borderBottomColor: '#E8D8C3',
                    },
                  }}
                >
                  {item.label}
                </Button>
              ))}
            </Box>

            {/* Mobile Hamburger Button */}
            <IconButton
              aria-label="Open navigation menu"
              onClick={toggleDrawer}
              sx={{ display: { xs: 'inline-flex', sm: 'none' }, color: '#FAF7F2' }}
            >
              <MenuIcon />
            </IconButton>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={toggleDrawer}
        PaperProps={{ sx: { width: 240, bgcolor: 'background.paper' } }}
      >
        <Box sx={{ p: 2.5, bgcolor: '#5E1D28', color: '#FAF7F2' }}>
          <Typography variant="h6" sx={{ color: '#FAF7F2', fontSize: '1.1rem' }}>
            Holiday Planner
          </Typography>
        </Box>
        <Divider />
        <List sx={{ p: 1.5 }}>
          {NAV_ITEMS.map((item) => (
            <ListItem key={item.to} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                component={NavLink}
                to={item.to}
                end={item.to === '/'}
                onClick={toggleDrawer}
                sx={{
                  borderRadius: 1.5,
                  color: 'text.secondary',
                  '&.active': {
                    bgcolor: 'primary.light',
                    color: 'primary.main',
                    '& .MuiListItemText-primary': { fontWeight: 600 },
                  },
                }}
              >
                <ListItemText primary={item.label} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Drawer>
    </>
  );
}