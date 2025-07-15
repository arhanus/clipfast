// components/OutputVideo.tsx
import { Button } from "./ui/button";
import { Download, Share2, Play } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

interface OutputVideoProps {
  outputVideo: string | null;
}

export default function OutputVideo({ outputVideo }: OutputVideoProps) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsMobile(/iPhone|iPad|iPod|Android/i.test(navigator.userAgent));
  }, []);

  const handleDownload = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!outputVideo) return;

    try {
      // Fetch video data as blob
      const response = await fetch(outputVideo);
      const blob = await response.blob();
      
      // Create object URL
      const url = window.URL.createObjectURL(blob);
      
      // Create temporary link
      const link = document.createElement('a');
      link.href = url;
      link.download = 'clipfast-video.mp4';
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success("Video downloaded successfully!");
    } catch (error) {
      console.error('Download failed:', error);
      toast.error("Failed to download video");
    }
  };

  const handleShare = (platform: 'youtube' | 'tiktok' | 'instagram') => {
    if (!outputVideo) return;

    const urls = {
      youtube: {
        mobile: 'youtube://upload?video=' + encodeURIComponent(outputVideo),
        web: 'https://studio.youtube.com/channel/upload'
      },
      tiktok: {
        mobile: 'tiktok://upload?video=' + encodeURIComponent(outputVideo),
        web: 'https://www.tiktok.com/tiktokstudio/upload'
      },
      instagram: {
        mobile: 'instagram://library?AssetPath=' + encodeURIComponent(outputVideo),
        web: 'https://www.instagram.com/'
      }
    };

    const url = isMobile ? urls[platform].mobile : urls[platform].web;
    window.open(url, '_blank');
  };

  const copyVideoLink = async () => {
    if (!outputVideo) return;
    
    try {
      await navigator.clipboard.writeText(outputVideo);
      toast.success("Video link copied to clipboard!");
    } catch (error) {
      console.error('Copy link failed:', error);
      toast.error("Failed to copy link");
    }
  };

  if (!outputVideo) return null;

  return (
    <div className="w-full max-w-7xl mx-auto">
      <div className="bg-sidebar border rounded-md px-6 py-8 mt-10">
        <div className="flex flex-col lg:flex-row gap-8 items-center lg:items-start">
          {/* Left side - Video */}
          <div className="w-full lg:w-1/2 flex flex-col items-center justify-center">
            <div className="relative flex justify-center w-full">
              <video
                src={outputVideo}
                controls
                className="rounded-xl aspect-[9/16] w-full max-w-sm mx-auto border object-contain shadow-md"
              />
              <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-sm px-3 py-1 rounded-full">
                <div className="flex items-center gap-2 text-white text-sm">
                  <Play className="w-3 h-3" />
                  <span>Ready to Share</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right side - Actions */}
          <div className="w-full lg:w-1/2 flex flex-col justify-center space-y-6">
            <div className="text-center lg:text-left">
              <h3 className="text-2xl font-bold text-foreground mb-2">Your Video is Ready! 🎉</h3>
              <p className="text-muted-foreground">Share your creation with the world or download it to your device.</p>
            </div>

            {/* Social Media Sharing */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Share2 className="w-5 h-5 text-primary" />
                <span className="font-semibold text-foreground">Share on Social Media</span>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Button variant="outline" onClick={() => handleShare('youtube')} className="h-12">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2">
                    <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/>
                    <path d="m10 15 5-3-5-3z"/>
                  </svg>
                  YouTube
                </Button>
                <Button variant="outline" onClick={() => handleShare('tiktok')} className="h-12">
                  <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>
                  </svg>
                  TikTok
                </Button>
                <Button variant="outline" onClick={() => handleShare('instagram')} className="h-12">
                  <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                  </svg>
                  Instagram
                </Button>
              </div>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-4">
              <hr className="flex-1 border-border" />
              <span className="text-muted-foreground text-sm">or</span>
              <hr className="flex-1 border-border" />
            </div>

            {/* Download and Copy Link */}
            <div className="space-y-3">
              <Button
                onClick={handleDownload}
                className="w-full h-12 text-base font-medium"
                type="button"
              >
                <Download className="h-5 w-5 mr-2" />
                Download Video
              </Button>
              
              <Button
                onClick={copyVideoLink}
                variant="outline"
                className="w-full h-12 text-base"
                type="button"
              >
                <Share2 className="h-4 w-4 mr-2" />
                Copy Video Link
              </Button>
            </div>

            {/* Additional Info */}
            <div className="text-center p-4 bg-muted/30 rounded-lg">
              <p className="text-sm text-muted-foreground">
                💡 <strong>Info:</strong> Your video is optimized for vertical social media platforms!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}