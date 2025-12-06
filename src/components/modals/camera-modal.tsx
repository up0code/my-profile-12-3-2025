'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Video, Camera as CameraIcon, Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface CameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onResult: (blob: Blob, url: string, type: 'video' | 'photo') => void;
}

export function CameraModal({ isOpen, onClose, onResult }: CameraModalProps) {
  const [mode, setMode] = useState<'video' | 'photo'>('video');
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [preview, setPreview] = useState<{ url: string; blob: Blob; type: 'video' | 'photo' } | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const { toast } = useToast();

  const cleanupStream = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [stream]);

  const startStream = useCallback(async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setStream(s);
      if (videoRef.current) {
        videoRef.current.srcObject = s;
      }
    } catch (err) {
      toast({ variant: 'destructive', title: 'Camera Error', description: 'Could not access camera. Please check permissions.' });
      onClose();
    }
  }, [onClose, toast]);

  useEffect(() => {
    if (isOpen) {
      startStream();
    } else {
      cleanupStream();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const handleTakePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(blob => {
      if (blob) {
        setPreview({ blob, url: URL.createObjectURL(blob), type: 'photo' });
        cleanupStream();
      }
    }, 'image/jpeg');
  };

  const handleStartRecording = () => {
    if (!stream) return;
    setIsRecording(true);
    mediaRecorderRef.current = new MediaRecorder(stream);
    const chunks: Blob[] = [];
    mediaRecorderRef.current.ondataavailable = e => chunks.push(e.data);
    mediaRecorderRef.current.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/mp4' });
      setPreview({ blob, url: URL.createObjectURL(blob), type: 'video' });
      cleanupStream();
    };
    mediaRecorderRef.current.start();
    // Stop recording after 10 seconds
    setTimeout(handleStopRecording, 10000);
  };

  const handleStopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  };

  const handleCapture = () => {
    if (preview) return;
    if (mode === 'photo') {
      handleTakePhoto();
    } else {
      if (isRecording) {
        handleStopRecording();
      } else {
        handleStartRecording();
      }
    }
  };
  
  const reset = () => {
    setPreview(null);
    startStream();
  };

  const confirm = () => {
    if (!preview) return;
    onResult(preview.blob, preview.url, preview.type);
    setPreview(null);
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="bottom" className="h-full bg-black border-none p-0 flex flex-col items-center justify-center">
        <div className="absolute top-4 right-4 z-10">
          <Button variant="ghost" size="icon" onClick={onClose}><X className="text-white" /></Button>
        </div>
        
        <div className="relative w-full h-full">
            {preview ? (
                preview.type === 'video' ? 
                <video src={preview.url} className="w-full h-full object-contain" autoPlay controls loop /> :
                <img src={preview.url} alt="Preview" className="w-full h-full object-contain" />
            ) : (
                <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
            )}
        </div>

        <div className="absolute bottom-8 left-0 right-0 flex justify-center items-center gap-8">
            {preview ? (
                <>
                    <Button variant="ghost" size="icon" className="w-20 h-20 rounded-full bg-white/20" onClick={reset}>
                        <X className="w-10 h-10 text-white"/>
                    </Button>
                    <Button variant="ghost" size="icon" className="w-20 h-20 rounded-full bg-primary" onClick={confirm}>
                        <Check className="w-10 h-10 text-white"/>
                    </Button>
                </>
            ) : (
                <>
                <Button variant="ghost" className={cn(mode === 'photo' && 'text-primary')}>
                    <CameraIcon />
                </Button>
                
                <button
                    onClick={handleCapture}
                    className={cn(
                        "w-20 h-20 rounded-full border-4 border-white bg-white/20 transition-all",
                        isRecording && "animate-pulse bg-red-500"
                    )}
                />
                
                <Button variant="ghost" className={cn(mode === 'video' && 'text-primary')}>
                    <Video />
                </Button>
                </>
            )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
