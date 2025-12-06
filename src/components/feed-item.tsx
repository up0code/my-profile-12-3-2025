
'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import type { Video, User } from '@/lib/types';
import { db } from '@/lib/db';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Button } from './ui/button';
import { Heart, MessageCircle, Share2, Download, Volume2, VolumeX, UserPlus, UserCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';

interface FeedItemProps {
  video: Video;
  currentUser: User;
  onInteraction: () => void;
}

export function FeedItem({ video, currentUser, onInteraction }: FeedItemProps) {
  const uploader = db.getUser(video.userId);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLiked, setIsLiked] = useState(db.isLiked(video.id, currentUser.id));
  const [likeCount, setLikeCount] = useState(db.getLikesForVideo(video.id));
  const [isFollowing, setIsFollowing] = useState(uploader ? db.isFollowing(currentUser.id, uploader.id) : false);

  const { toast } = useToast();
  const { refreshData } = useAuth();

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const handleLike = () => {
    db.toggleLike(video.id, currentUser.id);
    setIsLiked(db.isLiked(video.id, currentUser.id));
    setLikeCount(db.getLikesForVideo(video.id));
    onInteraction();
  };
  
  const handleFollow = () => {
      if (!uploader) return;
      db.toggleFollow(currentUser.id, uploader.id);
      setIsFollowing(db.isFollowing(currentUser.id, uploader.id));
      onInteraction(); // Refresh parent component
      refreshData(); // Refresh auth context data
  };

  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = video.url;
    a.download = `fanfare_${video.id}.${video.type === 'video' ? 'mp4' : 'jpg'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast({ title: 'Downloading...', description: 'Your download has started.' });
  };
  
    const handleShare = async () => {
    const shareData = {
      title: `Check out this post on Fanfare!`,
      text: video.caption,
      url: window.location.href, // In a real app, this would be a deep link to the post
    };

    if (navigator.share && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
        toast({ title: 'Shared successfully!' });
      } catch (error) {
        console.log('Share was cancelled or failed', error)
        toast({
          variant: 'destructive',
          title: 'Share failed',
          description: 'The content could not be shared.',
        });
      }
    } else {
      // Fallback for desktop or unsupported browsers
      try {
        await navigator.clipboard.writeText(shareData.url);
        toast({ title: 'Link Copied!', description: 'Post link copied to your clipboard.' });
      } catch (err) {
        toast({ 
            variant: 'destructive',
            title: 'Failed to copy',
            description: 'Could not copy link to clipboard.',
        });
      }
    }
  };

  const observerCallback = useCallback((entries: IntersectionObserverEntry[]) => {
    const [entry] = entries;
    if (entry.isIntersecting) {
      videoRef.current?.play().catch(() => {});
      setIsPlaying(true);
    } else {
      videoRef.current?.pause();
      setIsPlaying(false);
    }
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(observerCallback, { threshold: 0.5 });
    const currentVideoRef = videoRef.current;
    if (currentVideoRef) observer.observe(currentVideoRef);

    return () => {
      if (currentVideoRef) observer.unobserve(currentVideoRef);
    };
  }, [observerCallback]);

  if (!uploader) return null;
  
  const showFollowButton = currentUser.id !== uploader.id;

  return (
    <div className="video-item relative w-full h-full bg-black">
      {video.type === 'video' ? (
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          loop
          muted={isMuted}
          playsInline
          poster={video.thumb}
          onClick={togglePlay}
          src={video.url}
        />
      ) : (
        <img src={video.url} alt={video.caption} className="w-full h-full object-cover" />
      )}
      
      <div className="absolute bottom-5 left-4 text-white drop-shadow-lg w-[calc(100%-6rem)]">
        <div className="flex items-start gap-3">
          <div className="flex flex-col items-center gap-1">
            <Button variant="ghost" size="icon" className="rounded-full bg-black/50 hover:bg-black/60 w-8 h-8" onClick={handleDownload}>
                <Download className="w-4 h-4 text-white" />
            </Button>
            {video.type === 'video' && (
            <Button variant="ghost" size="icon" className="rounded-full bg-black/50 hover:bg-black/60 w-8 h-8" onClick={() => setIsMuted(!isMuted)}>
                {isMuted ? <VolumeX className="w-4 h-4 text-white" /> : <Volume2 className="w-4 h-4 text-white" />}
            </Button>
            )}
          </div>
          <div className="flex items-center gap-3">
              <Avatar className="w-16 h-16">
                  <AvatarImage src={uploader.pic} alt={uploader.name} />
                  <AvatarFallback>{uploader.avatar}</AvatarFallback>
              </Avatar>
            <div>
              <p className="font-bold text-lg truncate">@{uploader.username}</p>
              <p className="text-sm truncate mb-2">{video.caption}</p>
              {showFollowButton && (
                <Button 
                    size="sm" 
                    variant={isFollowing ? 'secondary' : 'default'}
                    onClick={handleFollow}
                    className={cn("h-7 w-24", isFollowing ? "bg-white/20" : "bg-primary")}>
                   {isFollowing ? <UserCheck size={16} /> : <UserPlus size={16} />}
                   {isFollowing ? 'Following' : 'Follow'}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-5 right-2 flex flex-col items-center gap-4 text-white">
        <div className="flex flex-col items-center">
          <Button variant="ghost" size="icon" className="rounded-full bg-black/50 hover:bg-black/60 w-12 h-12" onClick={handleLike}>
            <Heart className={cn('w-7 h-7', isLiked && 'fill-red-500 text-red-500')} />
          </Button>
          <span className="text-sm font-semibold drop-shadow-md">{likeCount}</span>
        </div>
        <div className="flex flex-col items-center">
          <Button variant="ghost" size="icon" className="rounded-full bg-black/50 hover:bg-black/60 w-12 h-12" onClick={() => toast({title: 'Coming soon!'})}>
            <MessageCircle className="w-7 h-7" />
          </Button>
          <span className="text-sm font-semibold drop-shadow-md">0</span>
        </div>
        <div className="flex flex-col items-center">
          <Button variant="ghost" size="icon" className="rounded-full bg-black/50 hover:bg-black/60 w-12 h-12" onClick={handleShare}>
            <Share2 className="w-7 h-7" />
          </Button>
          <span className="text-sm font-semibold drop-shadow-md">0</span>
        </div>
      </div>
    </div>
  );
}
