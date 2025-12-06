'use client';

import { useState } from 'react';
import { Search, Shield, Settings } from 'lucide-react';
import { SearchModal } from './modals/search-modal';
import { useToast } from '@/hooks/use-toast';
import type { User } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';

interface HeaderProps {
    onAdminClick: () => void;
    onSettingsClick: () => void;
}

export function Header({ onAdminClick, onSettingsClick }: HeaderProps) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const handleStartChat = (user: User) => {
    // This function can be used to navigate to the profile and open the inbox.
    // For now, we'll just close the search and assume the user navigates manually.
    setIsSearchOpen(false);
    toast({
      title: "Starting Chat",
      description: `Navigate to your profile to chat with @${user.username}`,
    });
  };

  return (
    <>
      <header className="bg-background border-b border-white/10 p-4 flex justify-between items-center h-[60px] shrink-0">
        <h1 className="text-3xl font-headline font-bold text-white">Fanfare</h1>
        <div className="flex gap-4 items-center">
          <button onClick={() => setIsSearchOpen(true)} aria-label="Search">
            <Search className="text-white hover:text-accent transition-colors" />
          </button>
           <button onClick={onSettingsClick} aria-label="Settings">
              <Settings className="text-white hover:text-accent transition-colors" />
          </button>
          {user?.isAdmin && (
             <button onClick={onAdminClick} aria-label="Admin">
                <Shield className="text-white hover:text-accent transition-colors" />
            </button>
          )}
        </div>
      </header>
      <SearchModal isOpen={isSearchOpen} onOpenChange={setIsSearchOpen} onStartChat={handleStartChat} />
    </>
  );
}
