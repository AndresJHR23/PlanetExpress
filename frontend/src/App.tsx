import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Layout from './components/Layout';
import { ToastContainer } from './components/Toast';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import CreateShipment from './pages/CreateShipment';
import MyShipments from './pages/MyShipments';
import ProcessShipments from './pages/ProcessShipments';
import AllShipments from './pages/AllShipments';
import ShipmentDetail from './pages/ShipmentDetail';
import Users from './pages/Users';

function PrivateRoute({ children, roles }: { children: React.ReactNode; roles?: string[] }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="page-loading">Cargando...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={user.role === 'customer' ? '/mis-envios' : '/'} replace />;
  return <Layout>{children}</Layout>;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <ToastContainer />
          <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<PrivateRoute roles={['admin', 'agent']}><Dashboard /></PrivateRoute>} />
          <Route path="/procesar" element={<PrivateRoute roles={['admin', 'agent']}><ProcessShipments /></PrivateRoute>} />
          <Route path="/solicitudes" element={<PrivateRoute roles={['admin', 'agent']}><AllShipments /></PrivateRoute>} />
          <Route path="/solicitudes/:id" element={<PrivateRoute><ShipmentDetail /></PrivateRoute>} />
          <Route path="/nueva-solicitud" element={<PrivateRoute roles={['customer']}><CreateShipment /></PrivateRoute>} />
          <Route path="/mis-envios" element={<PrivateRoute roles={['customer']}><MyShipments /></PrivateRoute>} />
          <Route path="/usuarios" element={<PrivateRoute roles={['admin']}><Users /></PrivateRoute>} />
          <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
