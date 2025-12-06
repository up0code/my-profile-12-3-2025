'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/db';
import placeholderData from '@/lib/placeholder-images.json';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Camera, Video, Image as ImageIcon } from 'lucide-react';
import { CameraModal } from './modals/camera-modal';
import { useToast } from '@/hooks/use-toast';
import AiCaptionButton from './ai-caption-button';

const { placeholderImages } = placeholderData;

interface UploadViewProps {
  onUploadSuccess: () => void;
}

export function UploadView({ onUploadSuccess }: UploadViewProps) {
  const { user, settings } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [caption, setCaption] = useState('');
  const [uploadType, setUploadType] = useState<'video' | 'photo'>('video');
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      setPreview(URL.createObjectURL(f));
    }
  };

  const handleCameraResult = (blob: Blob, url: string, type: 'video' | 'photo') => {
    const f = new File([blob], `capture.${type === 'video' ? 'mp4' : 'jpg'}`, { type: blob.type });
    setFile(f);
    setPreview(url);
    setUploadType(type);
    setIsCameraOpen(false);
  };
  
  const handleUpload = () => {
    if (!file || !user) return;
    
    const newPost = {
      id: String(Date.now()),
      userId: user.id,
      url: URL.createObjectURL(file), // In a real app, this would be a cloud URL
      thumb: uploadType === 'video' ? (placeholderImages.find(i => i.id === 'new-post-thumb')?.imageUrl || '') : URL.createObjectURL(file),
      caption,
      type: uploadType
    };

    db.saveVideo(newPost);
    toast({
      title: 'Post Created!',
      description: 'Your new post is live on Fanfare.',
    });
    onUploadSuccess();
  };

  return (
    <>
      <div className="h-full bg-background p-6 overflow-y-auto">
        <h1 className="text-3xl font-headline font-bold mb-6">Create Post</h1>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <Button onClick={() => setUploadType('video')} variant={uploadType === 'video' ? 'default' : 'secondary'} className="py-6 text-lg" >
            <Video className="mr-2"/> Video
          </Button>
          <Button onClick={() => setUploadType('photo')} variant={uploadType === 'photo' ? 'default' : 'secondary'} className="py-6 text-lg">
            <ImageIcon className="mr-2"/> Photo
          </Button>
        </div>

        <Button onClick={() => setIsCameraOpen(true)} className="w-full bg-purple-600 hover:bg-purple-700 py-6 text-lg mb-6">
          <Camera className="mr-2"/> Open Camera
        </Button>

        <div className="border-2 border-dashed border-border rounded-xl p-8 text-center mb-6">
          {preview ? (
            <div className="flex flex-col items-center">
              {uploadType === 'video' ? (
                <video src={preview} className="max-h-60 mx-auto mb-4 rounded" controls />
              ) : (
                <img src={preview} alt="Preview" className="max-h-60 mx-auto mb-4 rounded" />
              )}
              <p className="text-green-400">Ready to upload!</p>
            </div>
          ) : (
            <>
              <div className="text-6xl mb-4 text-foreground/50">{uploadType === 'video' ? <Video size={60} className="inline"/> : <ImageIcon size={60} className="inline"/>}</div>
              <p>Select {uploadType} or use camera</p>
            </>
          )}
          <Input type="file" accept={uploadType === 'video' ? 'video/*' : 'image/*'} onChange={handleFileChange} id="file-upload" className="hidden" />
          <Button asChild className="mt-4">
            <label htmlFor="file-upload">Choose File</label>
          </Button>
        </div>

        {file && (
          <div className="space-y-4">
            <div className="relative">
               <Textarea
                value={caption}
                onChange={e => setCaption(e.target.value)}
                placeholder="Write a caption..."
                className="min-h-[100px] pr-28"
              />
              {settings.enableAiCaptioning && (
                <AiCaptionButton file={file} type={uploadType} onCaptionGenerated={setCaption} />
              )}
            </div>
            <Button onClick={handleUpload} className="w-full bg-green-600 hover:bg-green-700 py-6 text-lg">
              Post to Fanfare
            </Button>
          </div>
        )}
      </div>
      <CameraModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onResult={handleCameraResult}
      />
    </>
  );
}
