
'use client';

import { useState, useEffect, useCallback } from 'react';
import { db } from '@/lib/db';
import type { Video } from '@/lib/types';
import { FeedItem } from './feed-item';
import { useAuth } from '@/hooks/use-auth';
import { cn } from '@/lib/utils';

type FeedTab = 'foryou' | 'following';

export function HomeFeed() {
  const { user } = useAuth();
  const [videos, setVideos] = useState<Video[]>([]);
  const [activeTab, setActiveTab] = useState<FeedTab>('foryou');
  
  const loadVideos = useCallback(() => {
    if (!user) return;
    if (activeTab === 'foryou') {
      setVideos(db.getVideos());
    } else {
      const followingIds = db.getFollowingList(user.id);
      const allVideos = db.getVideos();
      setVideos(allVideos.filter(v => followingIds.includes(v.userId)));
    }
  }, [user, activeTab]);

  useEffect(() => {
    loadVideos();
  }, [loadVideos]);
  
  const handleInteraction = () => {
    // This is a bit of a hack to force re-render of like counts etc.
    // In a real app, this would be managed by state more granularly
    loadVideos();
  };

  if (!user) return null;

  return (
    <div className="h-full bg-black relative flex flex-col">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 z-10 flex items-center gap-4 text-white font-semibold p-4">
        <button 
          className={cn("transition-colors", activeTab === 'following' ? "text-white" : "text-gray-400")}
          onClick={() => setActiveTab('following')}
        >
          Following
        </button>
        <div className="h-6 w-px bg-white/20"></div>
        <button 
          className={cn("transition-colors", activeTab === 'foryou' ? "text-white" : "text-gray-400")}
          onClick={() => setActiveTab('foryou')}
        >
          For You
        </button>
      </div>

      <div className="video-container overflow-y-scroll flex-1">
        {videos.length > 0 ? videos.map((video) => (
          <FeedItem 
            key={`${activeTab}-${video.id}`} 
            video={video} 
            currentUser={user}
            onInteraction={handleInteraction}
          />
        )) : (
          <div className="w-full h-full flex items-center justify-center text-center text-white p-4">
            <div>
              <h2 className="text-2xl font-bold mb-2">
                {activeTab === 'following' ? "No posts from users you follow" : "No posts yet"}
              </h2>
              <p className="text-muted-foreground">
                {activeTab === 'following' ? "Follow some creators to see their posts here." : "Posts from all users will appear here."}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
