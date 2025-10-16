import { useEffect, useRef } from 'react';

interface IntroVideoProps {
  onVideoEnd: () => void;
}

export function IntroVideo({ onVideoEnd }: IntroVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.play();
    }
  }, []);

  const handleVideoEnd = () => {
    onVideoEnd();
  };

  const handleSkip = () => {
    onVideoEnd();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex items-center justify-center">
      <video
        ref={videoRef}
        src="/Sarthi_Animation.mp4"
        className="w-full h-full object-cover"
        autoPlay
        muted
        onEnded={handleVideoEnd}
        controls={false}
      />
      <button
        onClick={handleSkip}
        className="absolute top-4 right-4 bg-black/50 text-white px-4 py-2 rounded hover:bg-black/70 transition-colors"
      >
        Skip
      </button>
    </div>
  );
}