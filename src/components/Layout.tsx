import React from 'react'
import {
  AppBar,
  Box,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  useMediaQuery,
} from '@mui/material'
import { useTheme } from '@mui/material/styles'
import MenuIcon from '@mui/icons-material/Menu'
import DashboardIcon from '@mui/icons-material/Dashboard'
import PeopleIcon from '@mui/icons-material/People'
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline'
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined'
import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined'

const drawerWidth = 240

function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

const navItems: Array<
  | { id: string; label: string; icon: React.ReactNode; onClick: () => void }
  | { id: string; label: string; icon: React.ReactNode; href: string }
> = [
  { id: 'dashboard', label: 'Dashboard', icon: <DashboardIcon />, onClick: () => scrollToId('users') },
  { id: 'users', label: 'Users', icon: <PeopleIcon />, onClick: () => scrollToId('users') },
  { id: 'add-user', label: 'Add User', icon: <AddCircleOutlineIcon />, onClick: () => scrollToId('add-user') },
  { id: 'settings', label: 'Settings', icon: <SettingsOutlinedIcon />, onClick: () => scrollToId('settings') },
  { id: 'help', label: 'Help', icon: <HelpOutlineOutlinedIcon />, href: 'https://mui.com/material-ui/getting-started/' },
]

export default function Layout({ children }: { children: React.ReactNode }) {
  const theme = useTheme()
  const isMdUp = useMediaQuery(theme.breakpoints.up('md'))
  const [mobileOpen, setMobileOpen] = React.useState(false)

  const handleDrawerToggle = () => setMobileOpen((v) => !v)

  const drawer = (
    <Box role="navigation" aria-label="Sidebar menu">
      <Toolbar>
        <Typography variant="h6" component="div" noWrap>
          User Management
        </Typography>
      </Toolbar>
      <Divider />
      <List>
        {navItems.map((item) => (
          <ListItem key={item.id} disablePadding>
            {'href' in item ? (
              <ListItemButton component="a" href={item.href} target="_blank" rel="noreferrer">
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItemButton>
            ) : (
              <ListItemButton
                onClick={() => {
                  item.onClick()
                  if (!isMdUp) setMobileOpen(false)
                }}
              >
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItemButton>
            )}
          </ListItem>
        ))}
      </List>
    </Box>
  )

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppBar position="fixed" sx={{ zIndex: (t) => t.zIndex.drawer + 1 }}>
        <Toolbar>
          {!isMdUp && (
            <IconButton
              color="inherit"
              aria-label="open sidebar menu"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ mr: 2 }}
            >
              <MenuIcon />
            </IconButton>
          )}
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            User Management
          </Typography>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { md: `calc(100% - ${drawerWidth}px)` },
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Toolbar />
        {children}
        <Box
          component="footer"
          sx={{
            mt: 'auto',
            pt: 2,
            pb: 2,
            color: 'text.secondary',
            borderTop: '1px solid',
            borderColor: 'divider',
            textAlign: 'center',
          }}
        >
          <Typography variant="body2">© {new Date().getFullYear()} User Management</Typography>
        </Box>
      </Box>
    </Box>
  )
}
