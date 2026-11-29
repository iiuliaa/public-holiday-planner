import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider, CssBaseline, Container, Box } from '@mui/material';
import theme from './theme/theme';
import { PlannerProvider } from './context/PlannerContext';
import Navbar from './components/Navbar';
import PlannerPage from './pages/PlannerPage';
import LeavePage from './pages/LeavePage';
import BreaksPage from './pages/BreaksPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <PlannerProvider>
        <BrowserRouter>
          <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Navbar />
            <Container component="main" maxWidth="lg" sx={{ py: 4, flexGrow: 1 }}>
              <Routes>
                <Route path="/" element={<PlannerPage />} />
                <Route path="/leave" element={<LeavePage />} />
                <Route path="/breaks" element={<BreaksPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Container>
          </Box>
        </BrowserRouter>
      </PlannerProvider>
    </ThemeProvider>
  );
}