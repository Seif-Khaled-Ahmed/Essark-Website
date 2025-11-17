import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from "react";
import { useNavigate, useLocation } from 'react-router-dom';
import type { User } from '../types';

interface AuthContextType {
  currentUser: User | null;
  isLoading: boolean;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    getCurrentUser();
  }, []);

const getCurrentUser = async () => {
  console.log('🔍 getCurrentUser called');
  
  try {
    const response = await fetch('http://localhost:5000/api/auth/me', {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    console.log('📡 /api/auth/me response status:', response.status);

    if (!response.ok) {
      console.log('❌ User not authenticated');
      setCurrentUser(null);
      return;
    }

    const data = await response.json();
    console.log('✅ User data received:', data);
    
    const user: User = {
      id: data.user.id || data.user.usercode,
      email: data.user.email || data.user.email_address,
      name: data.user.name || data.user.fullname,
      type: data.user.type,
    };
    
    console.log('👤 Setting currentUser:', user);
    setCurrentUser(user);
  } catch (error) {
    console.error('💥 Error getting current user:', error);
    setCurrentUser(null);
  } finally {
    console.log('✅ Setting isLoading to false');
    setIsLoading(false);
  }
};

const logout = async () => {
  try {
    const response = await fetch('http://localhost:5000/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      console.warn('Logout request failed, but clearing local session anyway');
    }

    const data = await response.json();
    console.log('Logout successful:', data.message);
  } catch (error) {
    console.error('Logout error:', error);
  } finally {
    setCurrentUser(null);
    navigate('/');
  }
};
  const refreshUser = async () => {
    await getCurrentUser();
  };

  return (
    <AuthContext.Provider value={{ currentUser, isLoading, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}