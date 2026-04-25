import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Influencers from './pages/Influencers';
import Sales from './pages/Sales';
import Payments from './pages/Payments';
import AIInsights from './pages/AIInsights';
import MyDashboard from './pages/MyDashboard';

function Private({ children, roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
  return children;
}

export default function App() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        element={
          <Private>
            <Layout />
          </Private>
        }
      >
        <Route
          path="/"
          element={
            user?.role === 'influencer' ? <MyDashboard /> : <Dashboard />
          }
        />
        <Route
          path="/influencers"
          element={
            <Private roles={['admin', 'finance']}>
              <Influencers />
            </Private>
          }
        />
        <Route path="/sales" element={<Sales />} />
        <Route path="/payments" element={<Payments />} />
        <Route
          path="/ai"
          element={
            <Private roles={['admin', 'finance']}>
              <AIInsights />
            </Private>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
