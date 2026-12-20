import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#5E1D28',
      light: '#F0E4E6',
      dark: '#46131C',
      contrastText: '#FAF7F2',
    },
    secondary: {
      main: '#8A3B48',
      light: '#F3E9EB',
      dark: '#6A2A35',
      contrastText: '#FAF7F2',
    },
    info: {
      main: '#6E4C52',
    },
    warning: {
      main: '#9C5E3C',
    },
    error: {
      main: '#9B2226',
    },
    background: {
      default: '#F4EFE6',
      paper: '#FAF7F2',
    },
    text: {
      primary: '#241A1C',
      secondary: '#756865',
    },
    divider: '#E2D9CC',
    action: {
      hover: '#EFE8DC',
      selected: '#E9E0D2',
    },
  },
  typography: {
    fontFamily: '"DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h4: {
      fontWeight: 700,
      letterSpacing: '-0.02em',
      color: '#241A1C',
    },
    h6: {
      fontWeight: 600,
      letterSpacing: '-0.01em',
    },
    button: {
      textTransform: 'none',
      fontWeight: 500,
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: '#F4EFE6',
          color: '#241A1C',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
        outlined: {
          backgroundColor: '#FAF7F2',
          borderColor: '#E2D9CC',
          boxShadow: 'none',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: '#FAF7F2',
          borderColor: '#E2D9CC',
          boxShadow: 'none',
          transition: 'border-color 0.2s ease',
          '&:hover': {
            borderColor: '#C5B6A3',
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none',
          },
        },
        outlined: {
          borderColor: '#CFC3B2',
          color: '#5E1D28',
          '&:hover': {
            borderColor: '#5E1D28',
            backgroundColor: '#F0E4E6',
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 500,
          borderRadius: 6,
          fontSize: '0.78rem',
        },
        filledSecondary: {
          backgroundColor: '#F0E4E6',
          color: '#5E1D28',
        },
        outlinedDefault: {
          borderColor: '#DDD3C5',
          color: '#756865',
          backgroundColor: 'transparent',
        },
        outlinedPrimary: {
          borderColor: '#D6BFC3',
          color: '#5E1D28',
          backgroundColor: 'transparent',
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          backgroundColor: '#FFFDF9',
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: '#D8CEBF',
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: '#8A3B48',
          },
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        standardInfo: {
          backgroundColor: '#EFE7DC',
          color: '#3B282B',
          border: '1px solid #DDD2C3',
        },
      },
    },
  },
});

export default theme;