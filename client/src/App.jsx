import { Navigate, Routes, Route, NavLink } from 'react-router-dom';
import { LogOut, LayoutDashboard, ReceiptText } from 'lucide-react';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Expenses from './pages/Expenses';
import { Brand } from './components/Common';
export default function App() {
  const { user, logout } = useAuth();
  if (!user)
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<Navigate replace to="/login" />} />
      </Routes>
    );
  return (
    <>
      <header>
        <div className="wrap">
          <Brand />
          <nav>
            <NavLink to="/dashboard">
              <LayoutDashboard />
              Dashboard
            </NavLink>
            <NavLink to="/expenses">
              <ReceiptText />
              Expenses
            </NavLink>
          </nav>
          <div className="profile">
            <b>{user.name[0].toUpperCase()}</b>
            <span>{user.name}</span>
            <button
              onClick={logout}
              className="icon"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut />
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/expenses" element={<Expenses />} />
          <Route path="*" element={<Navigate replace to="/dashboard" />} />
        </Routes>
      </main>
    </>
  );
}
