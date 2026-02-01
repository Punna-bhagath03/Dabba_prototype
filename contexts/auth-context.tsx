import React, { createContext, useContext, useState, ReactNode } from 'react';
import { User } from '@/types/trading';

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
  updateUserStatus: (status: 'active' | 'frozen') => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock users for prototype
const MOCK_USERS: User[] = [
  {
    id: '1',
    username: 'trader1',
    password: 'password123',
    deposit: 1000,
    leverage: 20,
    status: 'active',
  },
  {
    id: '2',
    username: 'trader2',
    password: 'password123',
    deposit: 2000,
    leverage: 20,
    status: 'active',
  },
];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const login = async (username: string, password: string): Promise<boolean> => {
    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    const foundUser = MOCK_USERS.find(
      (u) => u.username === username && u.password === password
    );

    if (foundUser) {
      setUser({ ...foundUser });
      return true;
    }

    return false;
  };

  const logout = () => {
    setUser(null);
  };

  const updateUserStatus = (status: 'active' | 'frozen') => {
    setUser((prev) => (prev ? { ...prev, status } : null));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isAuthenticated: !!user,
        updateUserStatus,
      }}>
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

