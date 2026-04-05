import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Extinguishers } from './pages/Extinguishers';
import { EmergencyLightingPage } from './pages/EmergencyLighting';
import { FireHosesPage } from './pages/FireHoses';
import { FirstAidKitsPage } from './pages/FirstAidKits';
import { Inspections } from './pages/Inspections';
import { Reports } from './pages/Reports';
import { CompaniesPage } from './pages/Companies';
import { UsersPage } from './pages/Users';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ForgotPassword } from './pages/ForgotPassword';
import { ScanPage } from './pages/ScanPage';
import { AuthProvider, useAuth } from './components/AuthContext';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, profile, loading, isAuthReady } = useAuth();
  
  if (!isAuthReady || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-light">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  return (
    <Layout 
      userRole={profile?.role} 
      userName={profile?.displayName || user.displayName || 'Usuário'} 
      companyName="FireSafe Solutions" // This could be fetched from companyId
    >
      {children}
    </Layout>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Register />} />
          <Route path="/recuperar-senha" element={<ForgotPassword />} />
          <Route path="/scan/:equipmentInfo" element={<ScanPage />} />
          
          <Route 
            path="/" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/extintores" 
            element={
              <ProtectedRoute>
                <Extinguishers />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/luminarias" 
            element={
              <ProtectedRoute>
                <EmergencyLightingPage />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/hidrantes" 
            element={
              <ProtectedRoute>
                <FireHosesPage />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/primeiros-socorros" 
            element={
              <ProtectedRoute>
                <FirstAidKitsPage />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/inspecoes" 
            element={
              <ProtectedRoute>
                <Inspections />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/relatorios" 
            element={
              <ProtectedRoute>
                <Reports />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/empresas" 
            element={
              <ProtectedRoute>
                <CompaniesPage />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/usuarios" 
            element={
              <ProtectedRoute>
                <UsersPage />
              </ProtectedRoute>
            } 
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
