'use client';

import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Camera } from 'lucide-react';

export function LoginScreen() {
  const { users, login, signup, settings } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/50 to-background flex flex-col justify-center items-center p-6">
      <div className="text-center mb-12">
        <h1 className="text-6xl font-headline font-bold mb-2 text-white">Fanfare</h1>
        <p className="text-xl text-foreground/80">Share moments</p>
      </div>
      <div className="w-full max-w-md space-y-4">
        {users.map(u => (
          <button
            key={u.id}
            onClick={() => login(u)}
            className="w-full bg-white/10 rounded-xl p-4 flex items-center gap-4 text-white hover:bg-white/20 transition-colors duration-200"
          >
            <Avatar className="w-16 h-16">
              <AvatarImage src={u.pic} alt={u.name} />
              <AvatarFallback>{u.avatar}</AvatarFallback>
            </Avatar>
            <div className="text-left">
              <div className="font-semibold text-lg">{u.name}</div>
              <div className="text-foreground/70 text-sm">@{u.username}</div>
            </div>
          </button>
        ))}
        <Button 
          onClick={signup} 
          className="w-full bg-green-600 hover:bg-green-700 text-white py-6 text-lg rounded-xl"
          disabled={!settings.allowNewRegistrations}
          title={!settings.allowNewRegistrations ? 'New account creation is currently disabled.' : ''}
        >
          Create Account
        </Button>
      </div>
    </div>
  );
}
