
'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/db';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Heart, Camera, Grid, MessageSquare, Settings, LogOut } from 'lucide-react';
import { EditProfileModal } from './modals/edit-profile-modal';
import { cn } from '@/lib/utils';
import { InboxView } from './inbox-view';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

type ProfileTab = 'posts' | 'inbox' | 'settings';

export function ProfileView() {
  const { user, logout } = useAuth();
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ProfileTab>('posts');
  
  if (!user) return null;

  const userVideos = db.getVideos().filter(v => v.userId === user.id);
  const totalLikes = userVideos.reduce((acc, video) => acc + db.getLikesForVideo(video.id), 0);
  const followersCount = db.getFollowersCount(user.id);
  const followingCount = db.getFollowingCount(user.id);

  const renderActiveTab = () => {
    if (activeTab === 'posts') {
      return (
        <div className="p-4 border-t border-white/10">
          {userVideos.length > 0 ? (
            <div className="grid grid-cols-3 gap-1">
              {userVideos.map(v => (
                <div key={v.id} className="aspect-w-9 aspect-h-16 bg-muted rounded-md relative group overflow-hidden">
                  <img src={v.thumb || v.url} alt={v.caption} className="w-full h-full object-cover rounded-md" />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-200 flex items-center justify-center">
                    <div className="flex items-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                      <Heart size={16} className="mr-1 fill-white"/>
                      <span className="text-sm font-bold">{db.getLikesForVideo(v.id)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-foreground/50">
              <Camera size={48} className="mx-auto mb-4" />
              <p>No posts yet</p>
              <p className="text-sm">Time to create your first masterpiece!</p>
            </div>
          )}
        </div>
      )
    }
    if (activeTab === 'inbox') {
        return <InboxView />;
    }
    if (activeTab === 'settings') {
      return (
        <div className="p-6 space-y-4">
           <Card>
            <CardHeader>
                <CardTitle>Appearance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                        <Label htmlFor="dark-mode">Dark Mode</Label>
                        <p className="text-sm text-muted-foreground">
                            Enjoy the app in a darker, eye-friendly theme.
                        </p>
                    </div>
                    <Switch id="dark-mode" defaultChecked onCheckedChange={(checked) => {
                        document.documentElement.classList.toggle('dark', checked);
                    }}/>
                </div>
            </CardContent>
           </Card>
           <Card>
            <CardHeader>
                <CardTitle>Content</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                        <Label htmlFor="autoplay">Autoplay Videos</Label>
                        <p className="text-sm text-muted-foreground">
                            Play videos automatically as you scroll.
                        </p>
                    </div>
                    <Switch id="autoplay" defaultChecked />
                </div>
            </CardContent>
           </Card>
           <Button onClick={logout} className="w-full py-3" variant="destructive">
              <LogOut className="mr-2" />
              Logout
            </Button>
        </div>
      );
    }
  }

  return (
    <>
      <div className="h-full bg-background overflow-y-auto">
        <div className="p-6">
          <div className="flex flex-col items-center gap-4 mb-4">
            <Avatar className="w-24 h-24 border-4 border-primary">
              <AvatarImage src={user.pic} alt={user.name} />
              <AvatarFallback className="text-4xl">{user.avatar}</AvatarFallback>
            </Avatar>
            <div className="text-center">
              <h1 className="text-2xl font-bold">{user.name}</h1>
              <p className="text-foreground/70">@{user.username}</p>
              <p className="text-sm mt-2 max-w-sm mx-auto">{user.bio}</p>
            </div>
          </div>
          
          <div className="flex justify-center gap-4 md:gap-8 mb-6 text-center py-4 bg-white/5 rounded-xl">
            <div>
              <div className="font-bold text-xl">{userVideos.length}</div>
              <div className="text-foreground/70 text-sm">Posts</div>
            </div>
            <div>
              <div className="font-bold text-xl">{totalLikes}</div>
              <div className="text-foreground/70 text-sm">Likes</div>
            </div>
            <div>
              <div className="font-bold text-xl">{followersCount}</div>
              <div className="text-foreground/70 text-sm">Followers</div>
            </div>
            <div>
              <div className="font-bold text-xl">{followingCount}</div>
              <div className="text-foreground/70 text-sm">Following</div>
            </div>
          </div>

          <div className="flex gap-2">
            <Button onClick={() => setIsEditProfileOpen(true)} className="flex-1 py-3" variant="secondary">
              Edit Profile
            </Button>
          </div>
        </div>

        <div className="border-b border-border flex">
          <button onClick={() => setActiveTab('posts')} className={cn("flex-1 p-3 flex justify-center items-center gap-2", activeTab === 'posts' ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground')}>
            <Grid size={20} />
            <span className="hidden sm:inline">My Posts</span>
          </button>
          <button onClick={() => setActiveTab('inbox')} className={cn("flex-1 p-3 flex justify-center items-center gap-2", activeTab === 'inbox' ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground')}>
            <MessageSquare size={20} />
            <span className="hidden sm:inline">Inbox</span>
          </button>
           <button onClick={() => setActiveTab('settings')} className={cn("flex-1 p-3 flex justify-center items-center gap-2", activeTab === 'settings' ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground')}>
            <Settings size={20} />
            <span className="hidden sm:inline">Settings</span>
          </button>
        </div>
        
        {renderActiveTab()}

      </div>
      <EditProfileModal isOpen={isEditProfileOpen} onOpenChange={setIsEditProfileOpen} />
    </>
  );
}
