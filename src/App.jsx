import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, AppContext } from './context/AppContext.jsx';

import Login from './pages/Login.jsx';
import LoginGateway from './pages/LoginGateway.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import Locked from './pages/Locked.jsx';
import Signup from './pages/Signup.jsx';
import Dashboard from './pages/Dashboard.jsx';
import EditDashboard from './pages/EditDashboard.jsx';
import Scenes from './pages/Scenes.jsx';
import Profile from './pages/Profile.jsx';
import Settings from './pages/Settings.jsx';
import EditScene from './pages/EditScene.jsx';
import Integrations from './pages/Integrations.jsx';
import Chat from './pages/Chat.jsx';
import Maps from './pages/Maps.jsx';
import NewArea from './pages/map/NewArea.jsx';
import Calendar from './pages/Calendar.jsx';
import Mqtt from './pages/integrations/Mqtt.jsx';
import OpenWeather from './pages/integrations/OpenWeather.jsx';
import CallMeBot from './pages/integrations/CallMeBot.jsx';
import Matter from './pages/integrations/Matter.jsx';
import Sidebar from './components/Sidebar.jsx';
import config from './config';

function PrivateRoute({ children }) {
  const { state } = useContext(AppContext);
  if (state.isLoading) return <div className="spinner-wrapper"><div className="spinner"></div></div>;
  return state.isAuthenticated ? children : <Navigate to="/login" replace />;
}

function MainLayout({ children }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        {children}
      </div>
    </div>
  );
}

function AppRoutes() {
  const { state } = useContext(AppContext);

  if (state.isLoading) return <div className="spinner-wrapper"><div className="spinner"></div></div>;

  return (
    <Router>
      <Routes>
        <Route 
          path="/login" 
          element={
            !state.isAuthenticated ? (
              config.gatewayMode ? <LoginGateway /> : <Login />
            ) : (
              <Navigate to="/dashboard" />
            )
          } 
        />
        <Route path="/signup" element={!state.isAuthenticated ? <Signup /> : <Navigate to="/dashboard" />} />
        
        <Route 
          path="/forgot-password" 
          element={
            !state.isAuthenticated ? (
              // Note: GatewayForgotPassword not yet implemented, using ForgotPassword as placeholder
              <ForgotPassword />
            ) : (
              <Navigate to="/dashboard" />
            )
          } 
        />
        
        <Route 
          path="/reset-password" 
          element={
            !state.isAuthenticated ? (
              // Note: GatewayResetPassword not yet implemented, using ResetPassword as placeholder
              <ResetPassword />
            ) : (
              <Navigate to="/dashboard" />
            )
          } 
        />

        <Route path="/locked" element={<Locked />} />
        
        <Route path="/dashboard" element={<PrivateRoute><MainLayout><Dashboard /></MainLayout></PrivateRoute>} />
        <Route path="/dashboard/:selector" element={<PrivateRoute><MainLayout><Dashboard /></MainLayout></PrivateRoute>} />
        <Route path="/dashboard/:selector/edit" element={<PrivateRoute><MainLayout><EditDashboard /></MainLayout></PrivateRoute>} />
        
        <Route path="/dashboard/scene" element={<PrivateRoute><MainLayout><Scenes /></MainLayout></PrivateRoute>} />
        <Route path="/dashboard/scene/new" element={<PrivateRoute><MainLayout><EditScene /></MainLayout></PrivateRoute>} />
        <Route path="/dashboard/scene/:selector/edit" element={<PrivateRoute><MainLayout><EditScene /></MainLayout></PrivateRoute>} />
        <Route path="/dashboard/profile" element={<PrivateRoute><MainLayout><Profile /></MainLayout></PrivateRoute>} />
        <Route path="/dashboard/integration/device/mqtt/*" element={<PrivateRoute><MainLayout><Mqtt /></MainLayout></PrivateRoute>} />
        <Route path="/dashboard/integration/device/matter/*" element={<PrivateRoute><MainLayout><Matter /></MainLayout></PrivateRoute>} />
        <Route path="/dashboard/integration/weather/openweather/*" element={<PrivateRoute><MainLayout><OpenWeather /></MainLayout></PrivateRoute>} />
        <Route path="/dashboard/integration/communication/callmebot/*" element={<PrivateRoute><MainLayout><CallMeBot /></MainLayout></PrivateRoute>} />
        <Route path="/dashboard/integration/*" element={<PrivateRoute><MainLayout><Integrations /></MainLayout></PrivateRoute>} />
        <Route path="/dashboard/chat" element={<PrivateRoute><MainLayout><Chat /></MainLayout></PrivateRoute>} />
        <Route path="/dashboard/maps" element={<PrivateRoute><MainLayout><Maps /></MainLayout></PrivateRoute>} />
        <Route path="/dashboard/maps/area/new" element={<PrivateRoute><MainLayout><NewArea /></MainLayout></PrivateRoute>} />
        <Route path="/dashboard/maps/area/edit/:selector" element={<PrivateRoute><MainLayout><NewArea /></MainLayout></PrivateRoute>} />
        <Route path="/dashboard/calendar" element={<PrivateRoute><MainLayout><Calendar /></MainLayout></PrivateRoute>} />
        <Route path="/dashboard/settings/*" element={<PrivateRoute><MainLayout><Settings /></MainLayout></PrivateRoute>} />
        
        <Route path="*" element={<Navigate to={state.isAuthenticated ? "/dashboard" : "/login"} replace />} />
      </Routes>
    </Router>
  );
}

function App() {
  return (
    <AppProvider>
      <AppRoutes />
    </AppProvider>
  );
}

export default App;
