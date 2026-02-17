import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AppBar, Toolbar, Typography, Button, Container, Box, IconButton, Menu, MenuItem } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import AccountCircle from '@mui/icons-material/AccountCircle';

import theme from './theme';
import { AuthProvider, useAuth } from './context/AuthContext';

import CourtList from './components/CourtList'
import CourtMap from './components/CourtMap';
import ReservationForm from './components/ReservationForm'
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import AdminDashboard from './pages/AdminDashboard'; // New Import

import './App.css'

function NavBar() {
  const { user, logout } = useAuth();
  const [anchorEl, setAnchorEl] = useState(null);

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleClose();
    logout();
  };

  return (
    <AppBar position="static" color="default" elevation={0} sx={{ borderBottom: '1px solid rgba(255, 255, 255, 0.12)' }}>
      <Container maxWidth="lg">
        <Toolbar disableGutters>
          <Typography
            variant="h6"
            noWrap
            component={Link}
            to="/"
            sx={{
              mr: 2,
              display: { xs: 'flex' },
              fontFamily: 'monospace',
              fontWeight: 700,
              letterSpacing: '.1rem',
              color: 'primary.main',
              textDecoration: 'none',
              flexGrow: 1
            }}
          >
            ÁREA CHICA
          </Typography>

          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            {user && user.role === 'admin' && (
              <Button component={Link} to="/admin" variant="outlined" color="primary" size="small">
                Admin
              </Button>
            )}

            {!user ? (
              <>
                <Button component={Link} to="/login" color="inherit">Login</Button>
                <Button component={Link} to="/register" variant="contained" color="primary">
                  Registro
                </Button>
              </>
            ) : (
              <div>
                <Button
                  size="large"
                  aria-label="account of current user"
                  aria-controls="menu-appbar"
                  aria-haspopup="true"
                  onClick={handleMenu}
                  color="inherit"
                  startIcon={<AccountCircle />}
                >
                  {user.nombre}
                </Button>
                <Menu
                  id="menu-appbar"
                  anchorEl={anchorEl}
                  anchorOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                  }}
                  keepMounted
                  transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                  }}
                  open={Boolean(anchorEl)}
                  onClose={handleClose}
                >
                  <MenuItem onClick={handleClose} component={Link} to="/">Inicio</MenuItem>
                  {user.role === 'admin' && (
                    <MenuItem onClick={handleClose} component={Link} to="/admin">Panel Admin</MenuItem>
                  )}
                  <MenuItem onClick={handleLogout}>Cerrar Sesión</MenuItem>
                </Menu>
              </div>
            )}
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
}

function Home() {
  const [selectedCourt, setSelectedCourt] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [viewMode, setViewMode] = useState('map'); // 'map' or 'list'
  const { user } = useAuth();

  const handleReservationSuccess = () => {
    setShowSuccess(true);
    setSelectedCourt(null);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handleSelectCourt = (court) => {
    if (!user) {
      alert('Debes iniciar sesión para reservar.');
      return;
    }
    setSelectedCourt(court);
  }

  return (
    <Box component="main" sx={{ flexGrow: 1 }}>
      <section className="hero">
        <div className="hero-content">
          <h1>JUEGA COMO UN PRO</h1>
          <p>Reserva las mejores canchas sintéticas de Montería.</p>
        </div>
      </section>

      {showSuccess && (
        <div className="success-banner">
          ¡Reserva completada con éxito!
        </div>
      )}

      <div className="view-toggle-container" style={{ textAlign: 'center', margin: '20px 0' }}>
        <button
          className={`toggle-btn ${viewMode === 'map' ? 'active' : ''}`}
          onClick={() => setViewMode('map')}
          style={{
            marginRight: '10px',
            padding: '10px 20px',
            background: viewMode === 'map' ? '#ccff00' : '#333',
            color: viewMode === 'map' ? '#000' : '#fff',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            fontWeight: 'bold'
          }}
        >
          Ver Mapa
        </button>
        <button
          className={`toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
          onClick={() => setViewMode('list')}
          style={{
            padding: '10px 20px',
            background: viewMode === 'list' ? '#ccff00' : '#333',
            color: viewMode === 'list' ? '#000' : '#fff',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            fontWeight: 'bold'
          }}
        >
          Ver Lista
        </button>
      </div>

      <Container maxWidth="lg">
        {viewMode === 'map' ? (
          <CourtMap onSelectCourt={handleSelectCourt} />
        ) : (
          <CourtList onSelectCourt={handleSelectCourt} />
        )}
      </Container>

      {selectedCourt && (
        <ReservationForm
          court={selectedCourt}
          onCancel={() => setSelectedCourt(null)}
          onSuccess={handleReservationSuccess}
        />
      )}
    </Box>
  );
}

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null; // Or a loading spinner
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

// Public Route (redirects to home if already logged in)
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/" replace />;
  return children;
};

// Admin Route Component
const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user || user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
};

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <div className="app-container" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <NavBar />

            <Routes>
              <Route path="/" element={
                // Allow public access to home, but restrict actions inside
                <Home />
              } />
              <Route path="/login" element={
                <PublicRoute>
                  <LoginPage />
                </PublicRoute>
              } />
              <Route path="/register" element={
                <PublicRoute>
                  <RegisterPage />
                </PublicRoute>
              } />
              <Route path="/forgot-password" element={
                <PublicRoute>
                  <ForgotPasswordPage />
                </PublicRoute>
              } />
              <Route path="/reset-password/:token" element={
                <PublicRoute>
                  <ResetPasswordPage />
                </PublicRoute>
              } />

              {/* Admin Route */}
              <Route path="/admin" element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              } />
            </Routes>

            <Box component="footer" sx={{ py: 3, px: 2, mt: 'auto', backgroundColor: 'background.paper', textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                &copy; 2024 Complejo Deportivo Área Chica. Todos los derechos reservados.
              </Typography>
            </Box>
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
