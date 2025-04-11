import axios from "axios";
import { v4 as uuidv4 } from 'uuid';
export const uploadVideo = async (
  file: File,
  folderName: string
) => {
  try {
    const fileName = uuidv4();
    const sessionInitiationResponse = await axios.post(
      `${process.env.NEXT_PUBLIC_API_URL}/api/generate-signed-url`,
      {
        folderName,
        fileName,
        fileType: file.type,
      }
    );

    const uploadUrl = sessionInitiationResponse.data.url;
    const CHUNK_SIZE = 10 * 1024 * 1024; // 10MB chunks
    const totalSize = file.size;
    let start = 0;

    const formatBytes = (bytes: number) => {
      return (bytes / (1024 * 1024)).toFixed(2);
    };

    console.log("Starting upload...");
    console.log(`Total file size: ${formatBytes(totalSize)}MB`);

    while (start < totalSize) {
      const end = Math.min(start + CHUNK_SIZE, totalSize);
      const chunk = file.slice(start, end);
      const currentChunkSize = end - start;

      try {
        const response = await axios.put(uploadUrl, chunk, {
          headers: {
            "Content-Type": file.type,
            "Content-Range": `bytes ${start}-${end - 1}/${totalSize}`,
          },
          maxBodyLength: Infinity,
          maxContentLength: Infinity,
          validateStatus: (status) => {
            return status === 308 || status === 200;
          },
          onUploadProgress: (progressEvent) => {
            const currentChunkProgress = progressEvent.loaded;
            const currentProgress = start + currentChunkProgress;

            // Toplam ilerleme yüzdesi
            const totalProgress = Math.round(
              (currentProgress / totalSize) * 100
            );

            // Mevcut chunk ilerleme yüzdesi
            const chunkProgress = Math.round(
              (currentChunkProgress / currentChunkSize) * 100
            );

            console.log(`Current chunk: ${chunkProgress}%`);
            console.log(
              `Progress: ${totalProgress}% (${formatBytes(
                currentProgress
              )}MB / ${formatBytes(totalSize)}MB)`
            );
          },
        });

        if (response.status === 308) {
          start = end;
          console.log(`Chunk uploaded successfully. Starting next chunk...`);
        } else if (response.status === 200) {
          console.log("Upload completed successfully!");
          break;
        }
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 308) {
          start = end;
          continue;
        }
        console.error("Upload error:", error);
        throw error;
      }
    }
    
    return {
      success: true,
      url: `https://storage.googleapis.com/clipfast/${folderName}/${fileName}`,
    };
  } catch (error) {
    console.error("Upload error:", error);
    throw error;
  }
};

export const fetcher = async (...args: Parameters<typeof fetch>) => {
  const res = await fetch(...args);
  return res.json();
};