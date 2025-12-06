
export type User = {
  id: string;
  username: string;
  name: string;
  avatar: string; // Emoji
  pic: string;
  bio: string;
  email?: string;
  isAdmin?: boolean;
};

export type Video = {
  id: string;
  userId: string;
  url: string;
  thumb: string;
  caption: string;
  type: 'video' | 'photo';
};

export type Message = {
  id:string;
  senderId: string;
  receiverId: string;
  text: string;
  timestamp: number;
  read: boolean;
};

export type LikeDB = {
  [videoId: string]: string[]; // array of userIds
};

export type FollowDB = {
  [followerId: string]: string[]; // array of userIds being followed
};

export type Conversation = {
  user: User;
  messages: Message[];
};

export type AppSettings = {
  maintenanceMode: boolean;
  allowNewRegistrations: boolean;
  enableAiCaptioning: boolean;
};
