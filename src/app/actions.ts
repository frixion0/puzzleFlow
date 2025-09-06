'use server';

import { unzipUploadedImages, type UnzipUploadedImagesInput } from '@/ai/flows/unzip-uploaded-images';

export async function unzipFile(zipDataUri: string) {
  try {
    const input: UnzipUploadedImagesInput = { zipDataUri };
    const result = await unzipUploadedImages(input);
    return { success: true, data: result.imageDataUris };
  } catch (error) {
    console.error("Error unzipping file:", error);
    if (error instanceof Error) {
        return { success: false, error: `Failed to unzip file: ${error.message}` };
    }
    return { success: false, error: "An unknown error occurred while unzipping the file." };
  }
}
