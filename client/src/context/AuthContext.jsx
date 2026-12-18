import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api';
const Context = createContext(null);
export const useAuth = () => useContext(Context);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('token'));
  const [error, setError] = useState('');
  useEffect(() => {
    function clear() {
      setUser(null);
    }
    window.addEventListener('signedOut', clear);
    const token = localStorage.getItem('token');
    if (token)
      api
        .get('/auth/me')
        .then((profile) => {
          if (token === localStorage.getItem('token')) setUser(profile);
        })
        .catch((e) => {
          if (localStorage.getItem('token')) setError(e.message);
        })
        .finally(() => setLoading(false));
    return () => window.removeEventListener('signedOut', clear);
  }, []);
  async function authenticate(path, values) {
    const result = await api.post('/auth/' + path, values);
    localStorage.setItem('token', result.token);
    setUser(result.user);
  }
  function logout() {
    localStorage.removeItem('token');
    setUser(null);
    setError('');
  }
  if (error)
    return (
      <main role="alert">
        {error} <button onClick={() => location.reload()}>Retry</button>{' '}
        <button onClick={logout}>Sign out</button>
      </main>
    );
  if (loading) return <main role="status">Opening SpendWise…</main>;
  return (
    <Context.Provider value={{ user, authenticate, logout }}>
      {children}
    </Context.Provider>
  );
}
