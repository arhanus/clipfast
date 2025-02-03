import { Storage } from "@google-cloud/storage";
import { v4 as uuidv4 } from 'uuid';

export const storage = new Storage({
    projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
    keyFilename: process.env.GOOGLE_CLOUD_CREDENTIALS,
});

export const uploadToStorage = async (file: File, fileName: string) => {
    try {
        const fileBuffer = await file.arrayBuffer();
        const uniqueFileName = `${fileName}-${uuidv4()}`;
        const result = await storage.bucket('long-videos').file(uniqueFileName).save(new Uint8Array(fileBuffer));
        return result;
    } catch (error) {
        console.error(error);
        throw error instanceof Error ? error : new Error(String(error));
    }
}