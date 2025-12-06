'use client';

import { useState, useEffect, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/db';
import type { Conversation, Message } from '@/lib/types';
import { Send, Trash2 } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';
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
} from "@/components/ui/alert-dialog"

export function InboxView() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConvo, setSelectedConvo] = useState<Conversation | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const refreshConversations = () => {
    if (user) {
      const allMessages = db.getMessages();
      const convosMap: { [userId: string]: Conversation } = {};

      allMessages.forEach(msg => {
        if (msg.senderId === user.id || msg.receiverId === user.id) {
          const otherUserId = msg.senderId === user.id ? msg.receiverId : msg.senderId;
          const otherUser = db.getUser(otherUserId);
          if (otherUser) {
            if (!convosMap[otherUserId]) {
              convosMap[otherUserId] = { user: otherUser, messages: [] };
            }
            convosMap[otherUserId].messages.push(msg);
          }
        }
      });
      
      const convosArray = Object.values(convosMap).sort((a,b) => {
        const lastMsgA = a.messages[a.messages.length - 1]?.timestamp || 0;
        const lastMsgB = b.messages[b.messages.length - 1]?.timestamp || 0;
        return lastMsgB - lastMsgA;
      });

      setConversations(convosArray);
      
      if (selectedConvo) {
        const updatedSelectedConvo = convosArray.find(c => c.user.id === selectedConvo.user.id) || null;
        setSelectedConvo(updatedSelectedConvo);
      }
    }
  }

  useEffect(() => {
    refreshConversations();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);
  
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedConvo?.messages]);


  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user || !selectedConvo) return;

    const message: Message = {
      id: String(Date.now()),
      senderId: user.id,
      receiverId: selectedConvo.user.id,
      text: newMessage,
      timestamp: Date.now(),
      read: false,
    };

    db.saveMessage(message);
    setNewMessage('');
    refreshConversations();
  };

  const handleDeleteMessage = (messageId: string) => {
    db.deleteMessage(messageId);
    refreshConversations();
  };

  return (
    <div className="h-full flex flex-col">
        <div className="flex flex-1 overflow-hidden">
          <div className="w-1/3 border-r overflow-y-auto">
            {conversations.map(convo => (
              <button
                key={convo.user.id}
                onClick={() => setSelectedConvo(convo)}
                className="w-full p-3 border-b border-border flex items-center gap-3 text-left hover:bg-muted"
              >
                <Avatar>
                  <AvatarImage src={convo.user.pic} alt={convo.user.name} />
                  <AvatarFallback>{convo.user.avatar}</AvatarFallback>
                </Avatar>
                <div className="flex-1 overflow-hidden">
                  <p className="font-semibold truncate">{convo.user.name}</p>
                  <p className="text-sm text-muted-foreground truncate">{convo.messages[convo.messages.length - 1]?.text}</p>
                </div>
              </button>
            ))}
          </div>
          <div className="flex-1 flex flex-col">
            {selectedConvo && user ? (
              <>
                <div className="p-3 border-b flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={selectedConvo.user.pic} />
                    <AvatarFallback>{selectedConvo.user.avatar}</AvatarFallback>
                  </Avatar>
                  <h3 className="font-semibold">{selectedConvo.user.name}</h3>
                </div>
                <ScrollArea className="flex-1 p-4">
                  <div className="space-y-4">
                  {selectedConvo.messages.map(msg => (
                    <div
                      key={msg.id}
                      className={`flex items-end gap-2 group ${msg.senderId === user.id ? 'justify-end' : 'justify-start'}`}
                    >
                      {msg.senderId === user.id && (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Trash2 className="h-3 w-3 text-muted-foreground"/>
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Message?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteMessage(msg.id)}>Delete</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      )}
                      <div className={`max-w-[70%] p-3 rounded-2xl ${msg.senderId === user.id ? 'bg-accent text-accent-foreground' : 'bg-muted'}`}>
                        {msg.text}
                      </div>
                    </div>
                  ))}
                  </div>
                  <div ref={messagesEndRef} />
                </ScrollArea>
                <form onSubmit={handleSendMessage} className="p-4 border-t">
                  <div className="relative">
                    <Input
                      value={newMessage}
                      onChange={e => setNewMessage(e.target.value)}
                      placeholder="Type a message..."
                      className="rounded-full py-5 pr-14"
                    />
                    <Button type="submit" size="icon" className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full">
                      <Send size={20} />
                    </Button>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-muted-foreground">
                <p>Select a conversation to start chatting.</p>
              </div>
            )}
          </div>
        </div>
    </div>
  );
}
