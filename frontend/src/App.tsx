import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Box } from '@mui/material';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import HomePage from './pages/HomePage';
import UniversitiesPage from './pages/UniversitiesPage';
import ProgramsPage from './pages/ProgramsPage';
import UniversityDetailPage from './pages/UniversityDetailPage';
import ProgramDetailPage from './pages/ProgramDetailPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ProfilePage from './pages/user/ProfilePage';
import ApplicationsPage from './pages/user/ApplicationsPage';
import FavoritesPage from './pages/user/FavoritesPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import { useAuth } from './contexts/AuthContext';

const App: React.FC = () => {
  const { user } = useAuth();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />
      <Box component="main" sx={{ flexGrow: 1 }}>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/universities" element={<UniversitiesPage />} />
          <Route path="/programs" element={<ProgramsPage />} />
          <Route path="/universities/:id" element={<UniversityDetailPage />} />
          <Route path="/programs/:id" element={<ProgramDetailPage />} />
          
          {/* Auth routes */}
          <Route 
            path="/login" 
            element={user ? <Navigate to="/profile" /> : <LoginPage />} 
          />
          <Route 
            path="/register" 
            element={user ? <Navigate to="/profile" /> : <RegisterPage />} 
          />
          
          {/* Protected routes */}
          <Route 
            path="/profile" 
            element={user ? <ProfilePage /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/applications" 
            element={user ? <ApplicationsPage /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/favorites" 
            element={user ? <FavoritesPage /> : <Navigate to="/login" />} 
          />
          
          {/* Admin routes */}
          <Route 
            path="/admin/*" 
            element={user?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/" />} 
          />
          
          {/* 404 route */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Box>
      <Footer />
    </Box>
  );
};

export default App;
