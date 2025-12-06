
'use client';

import type { User, Video, Message, LikeDB, AppSettings, FollowDB } from './types';
import { initialUsers, initialVideos, initialMessages, initialLikes, initialAppSettings, initialFollows } from './data';

const USERS_KEY = 'fanfare_users';
const VIDEOS_KEY = 'fanfare_videos';
const MESSAGES_KEY = 'fanfare_messages';
const LIKES_KEY = 'fanfare_likes';
const FOLLOWS_KEY = 'fanfare_follows';
const CURRENT_USER_KEY = 'fanfare_current_user';
const SETTINGS_KEY = 'fanfare_settings';

const get = <T>(key: string, defaultValue: T): T => {
  if (typeof window === 'undefined') {
    return defaultValue;
  }
  const value = localStorage.getItem(key);
  try {
    return value ? JSON.parse(value) : defaultValue;
  } catch (e) {
    return defaultValue;
  }
};

const set = <T>(key: string, value: T) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(value));
};

export const db = {
  init: () => {
    if (typeof window === 'undefined') return;
    if (!localStorage.getItem(USERS_KEY)) {
      set(USERS_KEY, initialUsers);
      set(VIDEOS_KEY, initialVideos);
      set(MESSAGES_KEY, initialMessages);
      set(LIKES_KEY, initialLikes);
      set(FOLLOWS_KEY, initialFollows);
      set(CURRENT_USER_KEY, initialUsers[0]);
      set(SETTINGS_KEY, initialAppSettings);
    }
  },

  // Users
  getUsers: (): User[] => get(USERS_KEY, []),
  saveUser: (user: User) => {
    const users = db.getUsers();
    const userIndex = users.findIndex(u => u.id === user.id);
    if (userIndex > -1) {
      users[userIndex] = user;
    } else {
      users.push(user);
    }
    set(USERS_KEY, users);
  },
  getUser: (id: string): User | undefined => db.getUsers().find(u => u.id === id),
  getCurrentUser: (): User | null => get(CURRENT_USER_KEY, null),
  setCurrentUser: (user: User | null) => set(CURRENT_USER_KEY, user),
  deleteUser: (userId: string) => {
    let users = db.getUsers();
    users = users.filter(u => u.id !== userId);
    set(USERS_KEY, users);
  },

  // Videos
  getVideos: (): Video[] => get(VIDEOS_KEY, []),
  saveVideo: (video: Video) => {
    const videos = db.getVideos();
    set(VIDEOS_KEY, [video, ...videos]);
  },
  deleteVideo: (videoId: string) => {
    let videos = db.getVideos();
    videos = videos.filter(v => v.id !== videoId);
    set(VIDEOS_KEY, videos);
  },
  deleteUserVideos: (userId: string) => {
    let videos = db.getVideos();
    videos = videos.filter(v => v.userId !== userId);
    set(VIDEOS_KEY, videos);
  },

  // Likes
  getLikes: (): LikeDB => get(LIKES_KEY, {}),
  getLikesForVideo: (videoId: string): number => (db.getLikes()[videoId] || []).length,
  isLiked: (videoId: string, userId: string): boolean => (db.getLikes()[videoId] || []).includes(userId),
  toggleLike: (videoId: string, userId: string): boolean => {
    const likes = db.getLikes();
    likes[videoId] = likes[videoId] || [];
    const userIndex = likes[videoId].indexOf(userId);
    if (userIndex > -1) {
      likes[videoId].splice(userIndex, 1);
    } else {
      likes[videoId].push(userId);
    }
    set(LIKES_KEY, likes);
    return userIndex === -1;
  },

  // Follows
  getFollows: (): FollowDB => get(FOLLOWS_KEY, {}),
  isFollowing: (currentUserId: string, targetUserId: string): boolean => {
    const follows = db.getFollows();
    return (follows[currentUserId] || []).includes(targetUserId);
  },
  toggleFollow: (currentUserId: string, targetUserId: string): boolean => {
    const follows = db.getFollows();
    follows[currentUserId] = follows[currentUserId] || [];
    const targetIndex = follows[currentUserId].indexOf(targetUserId);
    if (targetIndex > -1) {
      follows[currentUserId].splice(targetIndex, 1);
    } else {
      follows[currentUserId].push(targetUserId);
    }
    set(FOLLOWS_KEY, follows);
    return targetIndex === -1;
  },
  getFollowingList: (userId: string): string[] => {
    const follows = db.getFollows();
    return follows[userId] || [];
  },
  getFollowingCount: (userId: string): number => {
    return db.getFollowingList(userId).length;
  },
  getFollowersCount: (userId: string): number => {
    const follows = db.getFollows();
    let count = 0;
    for (const followerId in follows) {
      if (follows[followerId].includes(userId)) {
        count++;
      }
    }
    return count;
  },

  // Messages
  getMessages: (): Message[] => get(MESSAGES_KEY, []),
  saveMessage: (message: Message) => {
    const messages = db.getMessages();
    set(MESSAGES_KEY, [...messages, message]);
  },
  deleteMessage: (messageId: string) => {
    let messages = db.getMessages();
    messages = messages.filter(m => m.id !== messageId);
    set(MESSAGES_KEY, messages);
  },

  // Settings
  getSettings: (): AppSettings => get(SETTINGS_KEY, initialAppSettings),
  saveSettings: (settings: AppSettings) => set(SETTINGS_KEY, settings),
};
