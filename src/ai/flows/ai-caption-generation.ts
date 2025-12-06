'use server';

/**
 * @fileOverview An AI agent to generate captions for uploaded videos and photos.
 * 
 * - generateCaption - A function that generates a caption for a given media.
 * - AICaptionGenerationInput - The input type for the generateCaption function.
 * - AICaptionGenerationOutput - The return type for the generateCaption function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AICaptionGenerationInputSchema = z.object({
  mediaDataUri: z
    .string()
    .describe(
      "A video or photo, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  mediaType: z.enum(['video', 'photo']).describe('The type of the media (video or photo).'),
});
export type AICaptionGenerationInput = z.infer<typeof AICaptionGenerationInputSchema>;

const AICaptionGenerationOutputSchema = z.object({
  caption: z.string().describe('The generated caption for the media.'),
});
export type AICaptionGenerationOutput = z.infer<typeof AICaptionGenerationOutputSchema>;

export async function generateCaption(input: AICaptionGenerationInput): Promise<AICaptionGenerationOutput> {
  return aiCaptionGenerationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiCaptionGenerationPrompt',
  input: {schema: AICaptionGenerationInputSchema},
  output: {schema: AICaptionGenerationOutputSchema},
  prompt: `You are an AI caption generator.  You will generate a short caption for a given media.\n\n  The media is a {{mediaType}}, and it is represented by the following data:\n\n  {{media url=mediaDataUri}}\n\n  Generate a caption that is no more than 10 words.`,
});

const aiCaptionGenerationFlow = ai.defineFlow(
  {
    name: 'aiCaptionGenerationFlow',
    inputSchema: AICaptionGenerationInputSchema,
    outputSchema: AICaptionGenerationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
