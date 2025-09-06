'use server';
/**
 * @fileOverview This file contains the Genkit flow for unzipping uploaded image ZIP files.
 *
 * - streamUnzipUploadedImages - A function that handles the streaming unzipping of uploaded image ZIP files.
 * - UnzipUploadedImagesInput - The input type for the streamUnzipUploadedImages function.
 * - UnzipUploadedImagesOutput - The return type for the streamUnzipUploadedImages function, containing a list of image data URIs.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { Readable } from 'stream';
import unzipper from 'unzipper';

const UnzipUploadedImagesInputSchema = z.object({
  zipDataUri: z
    .string()
    .describe(
      "A ZIP file containing images, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type UnzipUploadedImagesInput = z.infer<typeof UnzipUploadedImagesInputSchema>;

const UnzipUploadedImagesOutputSchema = z.object({
  imageDataUri: z.string().optional().describe('An image data URI extracted from the ZIP file.'),
  error: z.string().optional().describe('An error message if something went wrong.'),
});
export type UnzipUploadedImagesOutput = z.infer<typeof UnzipUploadedImagesOutputSchema>;

export async function streamUnzipUploadedImages(input: UnzipUploadedImagesInput) {
    return streamUnzipFlow(input);
}


const streamUnzipFlow = ai.defineFlow(
  {
    name: 'streamUnzipFlow',
    inputSchema: UnzipUploadedImagesInputSchema,
    outputSchema: z.any(),
    stream: true,
  },
  async function* (input) {
    const zipData = input.zipDataUri.split(',')[1];
    const zipBuffer = Buffer.from(zipData, 'base64');
    const zipStream = Readable.from(zipBuffer);

    const directory = await unzipper.Open.buffer(zipBuffer);

    for (const file of directory.files) {
      if (file.type === 'File' && (file.path.endsWith('.png') || file.path.endsWith('.jpg') || file.path.endsWith('.jpeg') || file.path.endsWith('.webp'))) {
        try {
          const content = await file.buffer();
          const mimeType = file.path.endsWith('.png')
            ? 'image/png'
            : file.path.endsWith('.jpg') || file.path.endsWith('.jpeg')
            ? 'image/jpeg'
            : 'image/webp';
          const dataUri = `data:${mimeType};base64,${content.toString('base64')}`;
          yield { imageDataUri: dataUri };
        } catch (error) {
            console.error(`Error processing file ${file.path}:`, error);
            yield { error: `Failed to process file: ${file.path}` };
        }
      }
    }
  }
);
