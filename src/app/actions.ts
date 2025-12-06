'use server';

import { 
    generateCaption as aiGenerateCaption, 
    type AICaptionGenerationInput 
} from '@/ai/flows/ai-caption-generation';

export async function generateCaption(input: AICaptionGenerationInput): Promise<{ success: boolean; caption?: string; error?: string }> {
  try {
    const result = await aiGenerateCaption(input);
    return { success: true, caption: result.caption };
  } catch (error: any) {
    console.error('AI Caption Generation Error:', error);
    return { success: false, error: error.message || 'An unknown error occurred while generating the caption.' };
  }
}
