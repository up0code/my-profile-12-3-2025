'use client';

import React, { createContext, useState, useEffect, useCallback, ReactNode } from 'react';
import type { User, AppSettings } from '@/lib/types';
import { db } from '@/lib/db';
import placeholderData from '@/lib/placeholder-images.json';

const { placeholderImages } = placeholderData;

interface AuthContextType {
  user: User | null;
  users: User[];
  settings: AppSettings;
  login: (user: User) => void;
  logout: () => void;
  signup: () => void;
  isInitialized: boolean;
  refreshData: () => void;
  refreshSettings: () => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [settings, setSettings] = useState<AppSettings>(db.getSettings());
  const [isInitialized, setIsInitialized] = useState(false);

  const refreshData = useCallback(() => {
    setUsers(db.getUsers());
  }, []);
  
  const refreshSettings = useCallback(() => {
    setSettings(db.getSettings());
  }, []);

  useEffect(() => {
    db.init();
    setUser(db.getCurrentUser());
    setUsers(db.getUsers());
    setSettings(db.getSettings());
    setIsInitialized(true);
  }, []);

  const login = (userToLogin: User) => {
    db.setCurrentUser(userToLogin);
    setUser(userToLogin);
  };

  const logout = () => {
    db.setCurrentUser(null);
    setUser(null);
  };

  const signup = () => {
    if (!db.getSettings().allowNewRegistrations) {
      return;
    }
    const findImage = (id: string) => placeholderImages.find(img => img.id === id)?.imageUrl || '';
    const newUser: User = { 
        id: String(Date.now()), 
        username: `newuser${db.getUsers().length + 1}`,
        name: 'New User', 
        avatar: '👤',
        pic: findImage('user-new'),
        bio: 'Just joined Fanfare!'
    };
    db.saveUser(newUser);
    db.setCurrentUser(newUser);
    setUser(newUser);
    refreshData();
  };

  return (
    <AuthContext.Provider value={{ user, users, settings, login, logout, signup, isInitialized, refreshData, refreshSettings }}>
      {children}
    </AuthContext.Provider>
  );
};
