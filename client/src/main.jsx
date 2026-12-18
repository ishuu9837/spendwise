import { createRoot } from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import App from './App';
import '@fontsource-variable/dm-sans';
import './style.css';
const Router = import.meta.env.MODE === 'showcase' ? HashRouter : BrowserRouter;
createRoot(document.getElementById('root')).render(
  <Router>
    <AuthProvider>
      <App />
    </AuthProvider>
  </Router>,
);
