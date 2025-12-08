'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  rut?: string;
  role: string;
  active: boolean;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function apiRequest(method: string, url: string, body?: any) {
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'include',
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || 'Request failed');
  }
  return res;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('sicrep_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        localStorage.removeItem('sicrep_user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (username: string, password: string) => {
    const response = await apiRequest('POST', '/api/auth/login', { username, password });
    const userData = await response.json();
    setUser(userData);
    localStorage.setItem('sicrep_user', JSON.stringify(userData));
  };

  const logout = async () => {
    try {
      await apiRequest('POST', '/api/auth/logout', {});
    } catch (error) {
      console.error('Error during logout:', error);
    } finally {
      setUser(null);
      localStorage.removeItem('sicrep_user');
      window.location.href = '/login';
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function getRoleDisplayName(role: string): string {
  const roleNames: Record<string, string> = {
    super_admin: 'Super Administrador',
    admin: 'Administrador',
    gerente_general: 'Gerente General',
    manager_operaciones: 'Manager Operaciones',
    cps: 'CPS',
    evaluador: 'Evaluador',
    auditor: 'Auditor',
    auditor_interno: 'Auditor Interno',
    comite: 'Comité',
    proveedor: 'Proveedor',
    sustentabilidad_empresas: 'Sustentabilidad Empresas',
    cliente_mineria: 'Cliente Minería',
    viewer: 'Visualizador',
    analista: 'Analista ESG',
    coordinador: 'Coordinador',
    tecnico: 'Técnico',
    inspector: 'Inspector',
    supervisor: 'Supervisor',
    monitoreo: 'Monitoreo',
  };
  return roleNames[role] || role;
}
