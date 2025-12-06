'use client';

import { Home, PlusSquare, User as UserIcon, Shield } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Tab } from './main-screen';
import { useAuth } from '@/hooks/use-auth';

interface BottomNavProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
}

const navItems: { id: Tab; icon: React.ReactNode; label: string; adminOnly?: boolean }[] = [
  { id: 'home', icon: <Home />, label: 'Home' },
  { id: 'admin', icon: <Shield />, label: 'Admin', adminOnly: true },
  { id: 'upload', icon: <PlusSquare />, label: 'Upload' },
  { id: 'profile', icon: <UserIcon />, label: 'Profile' },
];

export function BottomNav({ activeTab, setActiveTab }: BottomNavProps) {
  const { user } = useAuth();

  const filteredNavItems = navItems.filter(item => !item.adminOnly || user?.isAdmin);

  return (
    <nav className="bg-background border-t border-white/10 py-2 flex justify-around items-center h-[60px] shrink-0">
      {filteredNavItems.map(item => {
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              'flex flex-col items-center gap-1 transition-colors duration-200',
              isActive && item.id === 'admin' ? 'text-red-500' : 
              isActive ? 'text-accent' : 
              'text-gray-400 hover:text-white'
            )}
          >
            {item.icon}
            <span className="text-xs font-medium">{item.label}</span>
          </button>
        )
      })}
    </nav>
  );
}
