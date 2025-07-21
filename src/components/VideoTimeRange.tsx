import { useState, useEffect } from "react";
import { DualRangeSlider } from "@/components/DualSlider";
import { useVideo } from "@/lib/store";
interface VideoTimeRangeProps {
  videoDuration: number;
}

const VideoTimeRange = ({ videoDuration }: VideoTimeRangeProps) => {
  // Başlangıçta sadece ilk 60 dakika seçili olsun
  const initialEnd = videoDuration > 3600 ? (3600 / videoDuration) * 100 : 100;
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
    // Video değiştiğinde veya yeni yüklendiğinde tekrar ayarla
    const newEnd = videoDuration > 3600 ? (3600 / videoDuration) * 100 : 100;
    setTimeRange([0, newEnd]);
    setVideoDuration(0, videoDuration > 3600 ? 3600 : videoDuration);
  }, [videoDuration, setVideoDuration]);

  const handleRangeChange = (values: number[]) => {
    // Seçilen aralığın süresini hesapla (saniye cinsinden)
    let selectedDuration = ((values[1] - values[0]) / 100) * videoDuration;

    // Eğer seçilen süre 10 saniyeden azsa, değeri ayarla
    if (selectedDuration < 10) {
      const newEndValue = values[0] + (10 / videoDuration * 100);
      values[1] = Math.min(newEndValue, 100);
      values[0] = Math.max(values[1] - (10 / videoDuration * 100), 0);
      selectedDuration = ((values[1] - values[0]) / 100) * videoDuration;
    }

    // Eğer seçilen süre 60 dakikadan (3600 sn) fazlaysa, end değerini sınırla
    if (selectedDuration > 3600) {
      const maxEndValue = values[0] + (3600 / videoDuration * 100);
      values[1] = Math.min(maxEndValue, 100);
    }

    setTimeRange(values);
    const startTime = (values[0] / 100) * videoDuration;
    const endTime = (values[1] / 100) * videoDuration;
    setVideoDuration(startTime, endTime);
  }

  return (
    <div className="flex flex-col items-center px-4 pt-10 pb-4 bg-sidebar rounded-lg border max-w-7xl w-full mx-auto mb-4">
      <DualRangeSlider
        defaultValue={[0, 100]}
        value={timeRange}
        onValueChange={handleRangeChange}
        max={100}
        step={1}
        label={(value = 0) => formatTime((value / 100) * videoDuration)}
      />
      <p className="text-sm text-zinc-500 text-center mt-4">
        Video will be processed from {formatTime((timeRange[0] / 100) * videoDuration)} to {formatTime((timeRange[1] / 100) * videoDuration)}
      </p>
    </div>
  );
};

export default VideoTimeRange; 