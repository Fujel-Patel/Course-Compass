'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

type UserContextType = {
  isAdmin: boolean;
  userEmail: string | null;
  setIsAdmin: (isAdmin: boolean) => void;
  setUserEmail: (email: string | null) => void;
  logout: () => void;
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    // Basic check for session on mount
    const checkSession = async () => {
      try {
        const response = await fetch('/api/auth/me'); // I'll need to create this endpoint
        if (response.ok) {
          const data = await response.json();
          setIsAdmin(data.isAdmin);
          setUserEmail(data.email);
        }
      } catch {
        // Not logged in
      }
    };
    checkSession();
  }, []);

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setIsAdmin(false);
      setUserEmail(null);
      window.location.href = '/admin/login';
    } catch {
      // Ignore
    }
  };

  return (
    <UserContext.Provider value={{ isAdmin, userEmail, setIsAdmin, setUserEmail, logout }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
