'use client';

import { useAuth } from '@/hooks/use-auth';
import { LoginScreen } from '@/components/login-screen';
import { MainScreen } from '@/components/main-screen';
import { useEffect, useState } from 'react';

export default function Home() {
  const { user, isInitialized } = useAuth();
  const [showApp, setShowApp] = useState(false);

  useEffect(() => {
    // Prevent hydration mismatch by only showing content after initialization
    if (isInitialized) {
      setShowApp(true);
    }
  }, [isInitialized]);

  if (!showApp) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-background">
        {/* Optional: Add a loading spinner here */}
      </div>
    );
  }

  return user ? <MainScreen /> : <LoginScreen />;
}
