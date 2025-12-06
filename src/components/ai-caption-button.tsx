'use client';

import { useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { generateCaption } from '@/app/actions';
import { fileToDataUri } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface AiCaptionButtonProps {
  file: File;
  type: 'video' | 'photo';
  onCaptionGenerated: (caption: string) => void;
}

export default function AiCaptionButton({ file, type, onCaptionGenerated }: AiCaptionButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleGenerate = async () => {
    setIsLoading(true);
    try {
      const mediaDataUri = await fileToDataUri(file);
      const result = await generateCaption({
        mediaDataUri,
        mediaType: type,
      });

      if (result.success && result.caption) {
        onCaptionGenerated(result.caption);
        toast({ title: 'Caption Generated!', description: 'AI has created a caption for you.' });
      } else {
        throw new Error(result.error || 'Failed to generate caption.');
      }
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not generate AI caption. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleGenerate}
      disabled={isLoading}
      className="absolute right-2 top-1/2 -translate-y-1/2"
    >
      {isLoading ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Sparkles className="mr-2 h-4 w-4" />
      )}
      AI Caption
    </Button>
  );
}
