'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Header } from '@/components/header';
import { BottomNav } from '@/components/bottom-nav';
import { HomeFeed } from '@/components/home-feed';
import { UploadView } from '@/components/upload-view';
import { ProfileView } from '@/components/profile-view';
import { AdminView } from '@/components/admin-view';
import { ServerCrash } from 'lucide-react';

export type Tab = 'home' | 'admin' | 'upload' | 'profile';

export function MainScreen() {
  const { user, settings } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('home');

  if (settings.maintenanceMode && !user?.isAdmin) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-background text-foreground p-4">
        <ServerCrash className="w-24 h-24 mb-4 text-primary" />
        <h1 className="text-4xl font-headline mb-2">Down for Maintenance</h1>
        <p className="text-lg text-muted-foreground text-center">
          We are currently performing scheduled maintenance. <br/>
          Please check back later.
        </p>
      </div>
    );
  }


  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return <HomeFeed />;
      case 'upload':
        return <UploadView onUploadSuccess={() => setActiveTab('home')} />;
      case 'profile':
        return <ProfileView />;
      case 'admin':
         if (user?.isAdmin) {
          return <AdminView />;
        }
        // Fallback for non-admins trying to access admin tab
        setActiveTab('home');
        return <HomeFeed />;
      default:
        return <HomeFeed />;
    }
  };

  return (
    <div className="h-screen w-full flex flex-col bg-background">
      <Header onAdminClick={() => setActiveTab('admin')} onSettingsClick={() => setActiveTab('profile')} />
      <main className="flex-1 overflow-hidden">{renderContent()}</main>
      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}
