'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/db';
import type { User, Video, AppSettings } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';


export function AdminView() {
  const [users, setUsers] = useState<User[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [appSettings, setAppSettings] = useState<AppSettings>(db.getSettings());
  const { toast } = useToast();
  const { refreshData, refreshSettings } = useAuth();

  useEffect(() => {
    setUsers(db.getUsers());
    setVideos(db.getVideos());
    setAppSettings(db.getSettings());
  }, []);

  const refreshAdminData = () => {
    setUsers(db.getUsers());
    setVideos(db.getVideos());
    refreshData();
    refreshSettings();
  }

  const handleSettingChange = (key: keyof AppSettings, value: boolean) => {
    const newSettings = { ...appSettings, [key]: value };
    setAppSettings(newSettings);
    db.saveSettings(newSettings);
    refreshSettings();
    toast({
        title: "Setting updated",
        description: `Successfully updated ${key}.`
    })
  };

  const handleDeleteUser = (userId: string) => {
    const userToDelete = db.getUser(userId);
    if (userToDelete?.isAdmin) {
        toast({ variant: "destructive", title: "Cannot Delete Admin", description: "Admin users cannot be deleted." });
        return;
    }
    
    // In a real app, you'd call an API. Here we simulate.
    const currentUsers = db.getUsers();
    const newUsers = currentUsers.filter(u => u.id !== userId);
    localStorage.setItem('fanfare_users', JSON.stringify(newUsers)); // This is a bit of a hack, better to have a db method
    
    db.deleteUserVideos(userId);

    refreshAdminData();
    toast({ title: "User Deleted", description: "The user and their posts have been removed." });
  };

  const handleDeletePost = (videoId: string) => {
    db.deleteVideo(videoId);
    refreshAdminData();
    toast({ title: "Post Deleted", description: "The post has been removed." });
  };

  return (
    <div className="h-full bg-background p-6 overflow-y-auto">
      <h1 className="text-3xl font-headline font-bold mb-6">Admin Dashboard</h1>

      <Tabs defaultValue="users" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="posts">Posts</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>
        <TabsContent value="users">
            <Card>
            <CardHeader>
                <CardTitle>Manage Users ({users.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {users.map(user => (
                <div key={user.id} className="flex items-center justify-between p-2 rounded-lg bg-muted">
                    <div className="flex items-center gap-3">
                    <Avatar>
                        <AvatarImage src={user.pic} alt={user.name} />
                        <AvatarFallback>{user.avatar}</AvatarFallback>
                    </Avatar>
                    <div>
                        <p className="font-semibold">{user.name}</p>
                        <p className="text-sm text-muted-foreground">@{user.username} {user.isAdmin && <span className="text-primary">(Admin)</span>}</p>
                    </div>
                    </div>
                    <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="destructive" size="icon" disabled={user.isAdmin}>
                        <Trash2 className="h-4 w-4" />
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will permanently delete the user and all their content. This action cannot be undone.
                        </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDeleteUser(user.id)}>Delete</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                    </AlertDialog>
                </div>
                ))}
            </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="posts">
            <Card>
            <CardHeader>
                <CardTitle>Manage Posts ({videos.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {videos.map(video => {
                const videoUploader = db.getUser(video.userId);
                return (
                    <div key={video.id} className="flex items-center justify-between p-2 rounded-lg bg-muted">
                    <div className="flex items-center gap-3 overflow-hidden">
                        <img src={video.thumb} alt={video.caption} className="w-16 h-16 object-cover rounded-md shrink-0" />
                        <div className="overflow-hidden">
                        <p className="truncate font-semibold">{video.caption}</p>
                        <p className="text-sm text-muted-foreground truncate">by @{videoUploader?.username || 'Unknown'}</p>
                        </div>
                    </div>
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                        <Button variant="destructive" size="icon">
                            <Trash2 className="h-4 w-4" />
                        </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                            This will permanently delete the post. This action cannot be undone.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeletePost(video.id)}>Delete</AlertDialogAction>
                        </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                    </div>
                )
                })}
            </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="settings">
            <Card>
            <CardHeader>
                <CardTitle>Application Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                        <Label htmlFor="maintenance-mode" className="text-base">Maintenance Mode</Label>
                        <p className="text-sm text-muted-foreground">
                            Temporarily disable access to the app for non-admin users.
                        </p>
                    </div>
                    <Switch 
                        id="maintenance-mode" 
                        checked={appSettings.maintenanceMode}
                        onCheckedChange={(value) => handleSettingChange('maintenanceMode', value)}
                    />
                </div>
                <div className="flex items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                        <Label htmlFor="new-registrations" className="text-base">Allow New Registrations</Label>
                        <p className="text-sm text-muted-foreground">
                            Control whether new users can sign up for the service.
                        </p>
                    </div>
                    <Switch 
                        id="new-registrations" 
                        checked={appSettings.allowNewRegistrations}
                        onCheckedChange={(value) => handleSettingChange('allowNewRegistrations', value)}
                    />
                </div>
                 <div className="flex items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                        <Label htmlFor="ai-captioning" className="text-base">Enable AI Captioning</Label>
                        <p className="text-sm text-muted-foreground">
                           Allow users to generate captions for their uploads using AI.
                        </p>
                    </div>
                    <Switch 
                        id="ai-captioning" 
                        checked={appSettings.enableAiCaptioning}
                        onCheckedChange={(value) => handleSettingChange('enableAiCaptioning', value)}
                    />
                </div>
            </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
