'use server';

import { streamUnzipUploadedImages, type UnzipUploadedImagesInput } from '@/ai/flows/unzip-uploaded-images';
import { createStreamableValue } from 'ai/rsc';

export async function streamUnzipFile(zipDataUri: string) {
  const input: UnzipUploadedImagesInput = { zipDataUri };
  const stream = createStreamableValue();

  (async () => {
    try {
      const resultStream = await streamUnzipUploadedImages(input);
      for await (const chunk of resultStream) {
        stream.update(chunk);
      }
    } catch (error) {
      console.error('Error in streamUnzipFile:', error);
      stream.error(error instanceof Error ? error.message : "An unknown error occurred");
    } finally {
      stream.done();
    }
  })();

  return stream.value;
}
