import axios from 'axios';
import { Caption } from '@/lib/types';

function fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  }

export async function createSplitScreenVideo(userVideo: File, gameplayUrl: string, captions: Caption[]) {
    try {
      const base64Video = await fileToBase64(userVideo);
  
      const { data } = await axios.post('http://localhost:8000/api/split-screen', {
        userVideo: base64Video,
        gameplayUrl,
        captions,
      });
  
      if (!data.success) {
        throw new Error(data.error);
      }
  
      return data.video;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error('API Hatası:', error.response?.data);
      }
      throw error;
    }
  }