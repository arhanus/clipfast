import { useState, useEffect } from "react";
import { DualRangeSlider } from "@/components/DualSlider";
import { useVideo } from "@/lib/store";

interface VideoTimeRangeProps {
  videoDuration: number;
}

const VideoTimeRange = ({ videoDuration }: VideoTimeRangeProps) => {
  // Başlangıçta sadece ilk 60 dakika seçili olsun
  const maxDuration = 3600; // 60 dakika
  const initialEnd = videoDuration > maxDuration ? (maxDuration / videoDuration) * 100 : 100;
  const [timeRange, setTimeRange] = useState([0, initialEnd]);
  const setVideoDuration = useVideo((state) => state.setVideoDuration);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    
    if (h > 0) {
      return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    if (m > 0) {
      return `${m}:${s.toString().padStart(2, '0')}`;
    }
    return `0:${s.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    if (videoDuration && videoDuration > 0) {
      // Video değiştiğinde veya yeni yüklendiğinde tekrar ayarla
      const minDuration = 300; // 5 dakika minimum
      let newEnd = videoDuration > maxDuration ? (maxDuration / videoDuration) * 100 : 100;
      
      // Eğer video çok kısaysa ve minimum süreyi karşılamıyorsa, tüm videoyu seç
      if (videoDuration < minDuration) {
        newEnd = 100;
      } else {
        // Minimum 5 dakika seçili olsun
        const minEndValue = (minDuration / videoDuration) * 100;
        newEnd = Math.max(newEnd, minEndValue);
      }
      
      setTimeRange([0, newEnd]);
      
      // Store'a başlangıç değerlerini kaydet
      const startTime = 0;
      const endTime = Math.min(videoDuration > maxDuration ? maxDuration : videoDuration, videoDuration);
      
      setVideoDuration(startTime, endTime);
    }
  }, [videoDuration, setVideoDuration, maxDuration]);

  const handleRangeChange = (values: number[]) => {
    // Seçilen aralığın süresini hesapla (saniye cinsinden)
    let selectedDuration = ((values[1] - values[0]) / 100) * videoDuration;


    // Eğer seçilen süre 5 dakikadan (300 saniye) azsa, değeri ayarla
    if (selectedDuration < 300) {
      const newEndValue = values[0] + (300 / videoDuration * 100);
      values[1] = Math.min(newEndValue, 100);
      values[0] = Math.max(values[1] - (300 / videoDuration * 100), 0);
      selectedDuration = ((values[1] - values[0]) / 100) * videoDuration;
    }

    // Eğer seçilen süre 60 dakikadan (3600 sn) fazlaysa, end değerini sınırla
    if (selectedDuration > maxDuration) {
      const maxEndValue = values[0] + (maxDuration / videoDuration * 100);
      values[1] = Math.min(maxEndValue, 100);
    }

    setTimeRange(values);
    const startTime = (values[0] / 100) * videoDuration;
    const endTime = (values[1] / 100) * videoDuration;
    
    setVideoDuration(startTime, endTime);
  }

  // videoDuration 0 ise komponent render etme
  if (!videoDuration || videoDuration <= 0) {
    return null;
  }

  return (
    <div className="flex flex-col items-center px-4 pt-10 pb-4 bg-sidebar rounded-lg border max-w-7xl w-full mx-auto mb-4">
      <DualRangeSlider
        defaultValue={[0, initialEnd]}
        value={timeRange}
        onValueChange={handleRangeChange}
        max={100}
        step={100 / videoDuration}
        label={(value = 0) => formatTime((value / 100) * videoDuration)}
      />
      <p className="text-sm text-zinc-500 text-center mt-4">
        Video will be processed from {formatTime((timeRange[0] / 100) * videoDuration)} to {formatTime((timeRange[1] / 100) * videoDuration)}
      </p>
      <p className="text-xs text-zinc-400 text-center mt-2">
        Total video duration: {formatTime(videoDuration)} • Min selection: {formatTime(300)} • Max selection: {formatTime(maxDuration)}
      </p>
    </div>
  );
};

export default VideoTimeRange; 