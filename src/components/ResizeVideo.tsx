"use client"
import { useState, useCallback } from 'react';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import { AlertCircle, Upload } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

const ResizeVideo = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [ffmpeg] = useState(() => new FFmpeg());

  const load = async () => {
    const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd';
    await ffmpeg.load({
      coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
      wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
    });
  };

  const downloadFile = useCallback((blob: Blob, fileName: string) => {
    // URL oluştur
    const url = URL.createObjectURL(blob);
    
    try {
      // Download elementi oluştur
      const downloadLink = document.createElement('a');
      downloadLink.style.display = 'none';
      downloadLink.href = url;
      downloadLink.download = fileName;
      
      // Elementi ekle
      document.body.appendChild(downloadLink);
      
      // İndirme işlemini başlat
      downloadLink.click();
      
      // Cleanup
      setTimeout(() => {
        document.body.removeChild(downloadLink);
        URL.revokeObjectURL(url);
      }, 100);
    } catch (err) {
      URL.revokeObjectURL(url);
      throw new Error('İndirme işlemi başlatılamadı', { cause: err });
    }
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsLoading(true);
      setError(null);
      setProgress(0);

      // FFmpeg yüklenmemişse yükle
      if (!ffmpeg.loaded) await load();

      // Dosya adlarını hazırla
      const inputFileName = 'input.mp4';
      const outputFileName = 'output.mp4';
      
      // Dosyayı FFmpeg'e yaz
      await ffmpeg.writeFile(inputFileName, await fetchFile(file));

      // İlerleme durumunu takip et
      ffmpeg.on('progress', ({ progress }) => {
        setProgress(Math.round(progress * 100));
      });

      // Video işleme
      await ffmpeg.exec([
        '-i',
        inputFileName,
        '-vf',
        'scale=1080:960,setsar=1:1',
        '-c:v',
        'libx264',
        '-c:a',
        'aac',
        '-preset',
        'ultrafast',
        '-crf',
        '23',
        outputFileName
      ]);

      // İşlenmiş dosyayı oku
      const data = await ffmpeg.readFile(outputFileName);
      if (!data) throw new Error('İşlenmiş video okunamadı');

      // Blob oluştur ve indir
      const blob = new Blob([data], { type: 'video/mp4' });
      const newFileName = file.name.replace('.mp4', '_1080x960.mp4');
      
      await downloadFile(blob, newFileName);
      setProgress(100);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Video işlenirken bir hata oluştu');
      console.error('Video işleme hatası:', err);
    } finally {
      setIsLoading(false);
      if (e.target) e.target.value = ''; // Input'u temizle
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-4 space-y-4">
      <div className="text-center">
        <label 
          className={`flex flex-col items-center p-6 border-2 border-dashed rounded-lg cursor-pointer
            ${isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50'}`}
        >
          <Upload className="w-8 h-8 mb-2" />
          <span className="text-sm font-medium">
            {isLoading 
              ? `İşleniyor... ${progress}%` 
              : 'Video Yükle (1080x960)'}
          </span>
          <span className="text-xs text-gray-500 mt-1">
            MP4 formatında video seçin
          </span>
          <input
            type="file"
            accept="video/mp4"
            onChange={handleUpload}
            disabled={isLoading}
            className="hidden"
          />
        </label>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
    </div>
  );
};

export default ResizeVideo;