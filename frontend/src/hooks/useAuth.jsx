import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const storage = typeof window !== 'undefined' ? window.localStorage : null;
      const raw = storage && typeof storage.getItem === 'function' ? storage.getItem('autointel_user') : null;
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const saveSession = (token, userData) => {
    localStorage.setItem('autointel_token', token);
    localStorage.setItem('autointel_user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('autointel_token');
    localStorage.removeItem('autointel_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, saveSession, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
