import axios from 'axios';
import { Caption } from './types';
import { useFont } from './store';
import { ElevenLabsClient } from "elevenlabs";
import { Voice } from 'elevenlabs/api';

const client = new ElevenLabsClient({apiKey:"sk_c07569df51ce6170ae1ed9d4cd3554672a42f5894352f2ed"});        

const API_URL = process.env.NEXT_PUBLIC_API_URL;
export const uploadVideo = async (file: File, fileName: string, folderName: string) => {
  try {
    const sessionInitiationResponse = await axios.post(
      `${process.env.NEXT_PUBLIC_API_URL}/api/generate-signed-url`,
      {
        fileName,
        folderName,
        fileType: file.type,
      }
    );

    const uploadUrl = sessionInitiationResponse.data.url;
    const CHUNK_SIZE = 10 * 1024 * 1024; // 10MB chunks
    const totalSize = file.size;
    let start = 0;

    //İlerleme durumunu formatlayan yardımcı fonksiyon
    const formatBytes = (bytes: number) => {
      return (bytes / (1024 * 1024)).toFixed(2);
    };

    console.log('Starting upload...');
    console.log(`Total file size: ${formatBytes(totalSize)}MB`);

    while (start < totalSize) {
      const end = Math.min(start + CHUNK_SIZE, totalSize);
      const chunk = file.slice(start, end);
      const currentChunkSize = end - start;

      try {
        const response = await axios.put(uploadUrl, chunk, {
          headers: {
            'Content-Type': file.type,
            'Content-Range': `bytes ${start}-${end - 1}/${totalSize}`,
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
            const totalProgress = Math.round((currentProgress / totalSize) * 100);
            
            // Mevcut chunk ilerleme yüzdesi
            const chunkProgress = Math.round((currentChunkProgress / currentChunkSize) * 100);
            
            console.log(`Current chunk: ${chunkProgress}%`);
            console.log(`Progress: ${totalProgress}% (${formatBytes(currentProgress)}MB / ${formatBytes(totalSize)}MB)`);
          }
        });

        if (response.status === 308) {
          start = end;
          console.log(`Chunk uploaded successfully. Starting next chunk...`);
        } else if (response.status === 200) {
          console.log('Upload completed successfully!');
          break;
        }
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 308) {
          start = end;
          continue;
        }
        console.error('Upload error:', error);
        throw error;
      }
    }

    return {
      success: true,
      url: `https://storage.googleapis.com/clipfast/${folderName}/${fileName}`
    };
  } catch (error) {
    console.error('Upload error:', error);
    throw error;
  }
};

export const generateCaptions = async (videoFile: File): Promise<Caption[]> => {
  if(!useFont.getState().noCaptions){
  try {
    // Extract audio from video
    const audioContext = new AudioContext();
    const audioBuffer = await videoFile.arrayBuffer();
    const audioData = await audioContext.decodeAudioData(audioBuffer);

  // Convert to WAV and base64
    const wavBlob = await audioBufferToWav(audioData);
    const base64Audio = await new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.readAsDataURL(wavBlob);
  });

  const isOneWord = useFont.getState().oneWord;

  const endpoint = isOneWord ? "/api/generate-words" : "/api/generate-captions";
  // Send to our backend API
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      audio: base64Audio
    })
  });

    const data = await response.json();
    console.log(data);
  return data.captions || [];
  } catch (err) {
    console.error("Error generating captions:", err);
    return [];
    }
  }
  return [];
};

// Audio processing helpers
const audioBufferToWav = async (buffer: AudioBuffer): Promise<Blob> => {
  const numberOfChannels = buffer.numberOfChannels;
  const length = buffer.length * numberOfChannels * 2;
  const outputBuffer = new ArrayBuffer(44 + length);
  const view = new DataView(outputBuffer);
  const channels = [];
  let offset = 0;
  let pos = 0;

  // Write WAV header
  writeString(view, 0, "RIFF");
  view.setUint32(4, 36 + length, true);
  writeString(view, 8, "WAVE");
  writeString(view, 12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numberOfChannels, true);
  view.setUint32(24, buffer.sampleRate, true);
  view.setUint32(28, buffer.sampleRate * 2 * numberOfChannels, true);
  view.setUint16(32, numberOfChannels * 2, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, "data");
  view.setUint32(40, length, true);

  // Write audio data
  for (let i = 0; i < buffer.numberOfChannels; i++) {
    channels.push(buffer.getChannelData(i));
  }

  offset = 44;
  while (pos < buffer.length) {
    for (let i = 0; i < numberOfChannels; i++) {
      let sample = Math.max(-1, Math.min(1, channels[i][pos]));
      sample = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
      view.setInt16(offset, sample, true);
      offset += 2;
    }
    pos++;
  }

  return new Blob([outputBuffer], { type: "audio/wav" });
};

const writeString = (view: DataView, offset: number, string: string) => {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
};

export const generateVoiceover = async (text: string, voiceId: string) => {
  const response = await client.textToSpeech.convert(voiceId, { text });
  const chunks = [];
  for await (const chunk of response) {
    chunks.push(chunk);
  }
  return new Blob(chunks, { type: 'audio/mpeg' });
};

export const fetchVoices = async (): Promise<Voice[]> => {
  const response = await client.voices.getAll();
  return response.voices;
}

interface User {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
  // Kullanıcı modelinizdeki diğer alanları buraya ekleyin
}

export async function fetchUsers(): Promise<User[]> {
  try {
    const response = await fetch('http://localhost:3000/api/users');
    if (!response.ok) {
      throw new Error('Failed to fetch users');
    }
    const users = await response.json();
    return users;
  } catch (error) {
    console.error('Error fetching users:', error);
    return []; // Hata durumunda boş array dön
  }
}
