import React, { useRef, useState } from 'react';
import { Play } from 'lucide-react';

/**
 * Displays a crisp static image by default and smoothly plays the matching
 * 360° video when the user hovers over the card (or taps the preview pill on mobile).
 */
export function HoverVideoMedia({
  image,
  video,
  alt,
  isStudio = false,
  className = '',
  showBadge = true,
  badgePosition = 'bottom-right',
}) {
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  const startVideo = () => {
    if (!video || !videoRef.current) return;
    setPlaying(true);
    const playPromise = videoRef.current.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => setPlaying(false));
    }
  };

  const stopVideo = () => {
    if (!videoRef.current) return;
    setPlaying(false);
    videoRef.current.pause();
    try {
      videoRef.current.currentTime = 0;
    } catch {
      // Ignore seek error if metadata isn't ready yet
    }
  };

  const toggleTouchPreview = (e) => {
    if (!video) return;
    e.preventDefault();
    e.stopPropagation();
    if (playing) stopVideo();
    else startVideo();
  };

  const fitClass = isStudio ? 'object-contain bg-white' : 'object-cover';
  const badgePosClass =
    badgePosition === 'top-right'
      ? 'top-3 right-3'
      : badgePosition === 'bottom-left'
        ? 'bottom-2.5 left-3'
        : 'bottom-2.5 right-3';

  return (
    <div
      onMouseEnter={startVideo}
      onMouseLeave={stopVideo}
      className={`relative h-full w-full overflow-hidden ${isStudio ? 'bg-white' : 'bg-[#FFF0EA]'} ${className}`}
    >
      {/* Default Static Image */}
      <img
        src={image}
        alt={alt}
        loading="lazy"
        className={`h-full w-full ${fitClass} transition-all duration-500 ${
          playing ? 'opacity-0 scale-105' : 'opacity-100 group-hover:scale-105'
        }`}
      />

      {/* Hover-to-Play 360° Video */}
      {video && (
        <video
          ref={videoRef}
          src={video}
          poster={image}
          muted
          loop
          playsInline
          preload="metadata"
          className={`absolute inset-0 h-full w-full ${fitClass} transition-opacity duration-300 pointer-events-none ${
            playing ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Subtle 360° Hover/Tap Indicator */}
      {video && showBadge && (
        <button
          type="button"
          onClick={toggleTouchPreview}
          aria-label={playing ? `Pause ${alt} video` : `Play ${alt} 360 video`}
          className={`absolute ${badgePosClass} z-10 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold shadow-sm backdrop-blur-xs transition-colors cursor-pointer ${
            playing
              ? 'bg-[#DC0000] text-white'
              : 'bg-black/65 text-white hover:bg-[#DC0000]'
          }`}
        >
          <Play className={`h-2.5 w-2.5 fill-current ${playing ? 'animate-pulse' : ''}`} />
          <span>{playing ? '360° Live' : '360°'}</span>
        </button>
      )}
    </div>
  );
}
