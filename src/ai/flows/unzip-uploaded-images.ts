// UnzipUploadedImages story implementation.
'use server';
/**
 * @fileOverview This file contains the Genkit flow for unzipping uploaded image ZIP files.
 *
 * - unzipUploadedImages - A function that handles the unzipping of uploaded image ZIP files.
 * - UnzipUploadedImagesInput - The input type for the unzipUploadedImages function.
 * - UnzipUploadedImagesOutput - The return type for the unzipUploadedImages function, containing a list of image data URIs.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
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
  imageDataUris: z.array(
    z.string().describe(
      'A list of image data URIs extracted from the ZIP file, each including a MIME type and Base64 encoding.'
    )
  ),
});
export type UnzipUploadedImagesOutput = z.infer<typeof UnzipUploadedImagesOutputSchema>;

export async function unzipUploadedImages(input: UnzipUploadedImagesInput): Promise<UnzipUploadedImagesOutput> {
  return unzipUploadedImagesFlow(input);
}

const unzipUploadedImagesFlow = ai.defineFlow(
  {
    name: 'unzipUploadedImagesFlow',
    inputSchema: UnzipUploadedImagesInputSchema,
    outputSchema: UnzipUploadedImagesOutputSchema,
  },
  async input => {
    const zipData = input.zipDataUri.split(',')[1];
    const zipBuffer = Buffer.from(zipData, 'base64');

    const files = await unzipper.Open.buffer(zipBuffer);

    const imageDataUris: string[] = [];

    for (const file of files.files) {
      if (file.type === 'File') {
        const content = await file.buffer();
        const mimeType = file.name.endsWith('.png')
          ? 'image/png'
          : file.name.endsWith('.jpg') || file.name.endsWith('.jpeg')
          ? 'image/jpeg'
          : file.name.endsWith('.gif') ? 'image/gif' : 'image/webp';
        const dataUri = `data:${mimeType};base64,${content.toString('base64')}`;
        imageDataUris.push(dataUri);
      }
    }

    return { imageDataUris };
  }
);
