import { AxiosError } from "axios";
import { v4 as uuidv4 } from 'uuid';
import api from "./axios";
export const uploadVideo = async (
  file: File,
  folderName: string
) => {
  try {
    const fileName = uuidv4();
    const sessionInitiationResponse = await api.post(
      `${process.env.NEXT_PUBLIC_API_URL}/api/generate-signed-url`,
      {
        folderName,
        fileName,
        fileType: file.type,
      },
      {
        withCredentials: true,
      }
    );
    const uploadUrl = sessionInitiationResponse.data.url;
    const CHUNK_SIZE = 10 * 1024 * 1024; // 10MB chunks
    const totalSize = file.size;
    let start = 0;

    // İlk olarak OPTIONS request gönder
    await api.options(uploadUrl, {
      headers: {
        'Origin': window.location.origin,
        'Access-Control-Request-Method': 'PUT',
        'Access-Control-Request-Headers': 'Content-Type,Content-Range'
      }
    });

    while (start < totalSize) {
      const end = Math.min(start + CHUNK_SIZE, totalSize);
      const chunk = file.slice(start, end);
      const contentRange = `bytes ${start}-${end - 1}/${totalSize}`;

      try {
        const response = await api.put(uploadUrl, chunk, {
          headers: {
            'Content-Type': file.type,
            'Content-Range': contentRange,
            'x-goog-resumable': 'start'
          },
          maxBodyLength: Infinity,
          maxContentLength: Infinity,
          validateStatus: (status) => {
            return status === 308 || status === 200;
          }
        });

        if (response.status === 308) {
          // Başarılı chunk upload, devam et
          start = end;
        } else if (response.status === 200) {
          // Upload tamamlandı
          return {
            success: true,
            url: `https://storage.googleapis.com/clipfast/${folderName}/${fileName}`,
          };
        }
      } catch (error) {
        if (error instanceof AxiosError) {
          if (error.response?.status === 308) {
            // 308 durumu başarılı, devam et
            start = end;
            continue;
          }
        }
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