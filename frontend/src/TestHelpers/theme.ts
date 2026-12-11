import { green } from '../compat/antd-mui/colors';
import { createTheme } from '../compat/antd-mui/styles';

export const theme = createTheme({
  palette: {
    primary: {
      contrastText: '#fff',
      main: import.meta.env.VITE_PRIMARY_COLOR || '#000',
    },
    success: {
      main: green['800'],
      ...green,
    },
  },
  typography: {
    fontFamily: 'Overpass, sans-serif',
  },
});
