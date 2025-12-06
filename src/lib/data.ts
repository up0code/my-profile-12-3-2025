
import type { User, Video, Message, AppSettings, LikeDB, FollowDB } from './types';
import placeholderData from './placeholder-images.json';

const { placeholderImages } = placeholderData;

const findImage = (id: string): string => {
  if (!placeholderImages) return '';
  const image = placeholderImages.find(img => img.id === id);
  return image?.imageUrl || '';
};

export const initialUsers: User[] = [
  {id:'1',username:'alex',name:'Alex',avatar:'👦',pic: findImage('user-alex'),bio:'Having fun!',email:'a@school.com', isAdmin: true},
  {id:'2',username:'sara',name:'Sara',avatar:'👧',pic: findImage('user-sara'),bio:'Creator 🎬'},
  {id:'3',username:'mike',name:'Mike',avatar:'🧑',pic: findImage('user-mike'),bio:'Dancer 💃'}
];

export const initialVideos: Video[] = [
    {id:'1',userId:'2',url:'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',thumb: findImage('video-thumb-1'),caption:'Fun with friends! 🎉', type:'video'},
    {id:'2',userId:'3',url:'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',thumb: findImage('video-thumb-2'),caption:'Cool dance! 💃', type:'video'}
];

export const initialLikes: LikeDB = {
    '1': ['1', '3'],
    '2': ['1']
};

export const initialFollows: FollowDB = {
    '1': ['2'], // Alex follows Sara
    '2': [],
    '3': ['1'], // Mike follows Alex
};


export const initialMessages: Message[] = [
    {id:'1',senderId:'2',receiverId:'1',text:'Loved your video! 😄',read:false, timestamp: Date.now() - 5 * 60 * 1000},
    {id:'2',senderId:'1',receiverId:'2',text:'Thanks! Yours too! 💃',read:true, timestamp: Date.now() - 4 * 60 * 1000},
    {id:'3',senderId:'3',receiverId:'1',text:'Lets collab!',read:false, timestamp: Date.now() - 10 * 60 * 1000}
];

export const initialAppSettings: AppSettings = {
  maintenanceMode: false,
  allowNewRegistrations: true,
  enableAiCaptioning: true,
};
