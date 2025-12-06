'use client';

import { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/hooks/use-auth';
import type { User } from '@/lib/types';
import { SearchIcon } from 'lucide-react';

interface SearchModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onStartChat: (user: User) => void;
}

export function SearchModal({ isOpen, onOpenChange, onStartChat }: SearchModalProps) {
  const { users, user: currentUser } = useAuth();
  const [query, setQuery] = useState('');

  const results = query
    ? users.filter(
        u =>
          u.id !== currentUser?.id &&
          (u.name.toLowerCase().includes(query.toLowerCase()) ||
            u.username.toLowerCase().includes(query.toLowerCase()))
      )
    : [];

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent side="top" className="bg-background text-foreground h-full md:h-auto md:max-h-[80vh] flex flex-col">
        <SheetHeader>
          <SheetTitle className="text-2xl font-headline">Search Users</SheetTitle>
        </SheetHeader>
        <div className="relative p-4">
          <SearchIcon className="absolute left-7 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search by name or @username..."
            className="w-full bg-muted rounded-full px-10 py-6 text-lg"
            autoFocus
          />
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          {query && results.length === 0 && (
            <p className="text-center text-muted-foreground">No users found.</p>
          )}
          <div className="space-y-2">
            {results.map(u => (
              <button
                key={u.id}
                onClick={() => onStartChat(u)}
                className="w-full p-3 flex items-center gap-4 text-left hover:bg-muted rounded-lg transition-colors"
              >
                <Avatar className="w-12 h-12">
                  <AvatarImage src={u.pic} alt={u.name} />
                  <AvatarFallback>{u.avatar}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="font-semibold">{u.name}</div>
                  <div className="text-sm text-muted-foreground">@{u.username}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
