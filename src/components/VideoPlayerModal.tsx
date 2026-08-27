import React, { useEffect, useRef, useState, useCallback } from 'react';
import { 
  X, 
  Play, 
  Pause, 
  RotateCcw, 
  RotateCw, 
  Volume2, 
  VolumeX, 
  Maximize, 
  Minimize, 
  Settings, 
  List, 
  Sparkles,
  Check
} from 'lucide-react';
import Hls from 'hls.js';
import { Movie } from '../types';
import { useAuth } from '../context/AuthContext';
import { useMovies } from '../context/MovieContext';

interface VideoPlayerModalProps {
  movie: Movie;
  initialEpisodeIndex?: number;
  onClose: () => void;
}

export const VideoPlayerModal: React.FC<VideoPlayerModalProps> = ({
  movie,
  initialEpisodeIndex = 0,
  onClose
}) => {
  const { language } = useAuth();
  const { updateWatchProgress, getWatchProgress } = useMovies();

  const [currentEpisodeIndex, setCurrentEpisodeIndex] = useState(initialEpisodeIndex);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.9);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [showEpisodeMenu, setShowEpisodeMenu] = useState(false);
  const [buffering, setBuffering] = useState(true);

  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const controlsTimeoutRef = useRef<any>(null);

  // Active video source (episode or main video)
  const currentEpisode = movie.episodes && movie.episodes.length > 0
    ? movie.episodes[currentEpisodeIndex]
    : null;

  const currentVideoUrl = currentEpisode ? currentEpisode.videoUrl : movie.videoUrl;

  // Format time utility (e.g. 01:23:45 or 03:45)
  const formatTime = (seconds: number) => {
    if (isNaN(seconds)) return '00:00';
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    if (hrs > 0) {
      return `${hrs}:${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
    }
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Setup HLS / MP4 Video Engine
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    setBuffering(true);

    const isHlsSource = currentVideoUrl.includes('.m3u8');

    if (isHlsSource && Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
      });
      hlsRef.current = hls;
      hls.loadSource(currentVideoUrl);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        // Check previously saved resume point
        const savedProgress = getWatchProgress(movie.id, currentEpisode ? currentEpisode.episodeNumber : 1);
        if (savedProgress && savedProgress.progress > 5 && savedProgress.progress < savedProgress.total - 10) {
          video.currentTime = savedProgress.progress;
        }
        video.play().catch(() => setIsPlaying(false));
      });
      hls.on(Hls.Events.BUFFER_APPENDING, () => setBuffering(true));
      hls.on(Hls.Events.BUFFER_APPENDED, () => setBuffering(false));
    } else {
      // Native MP4 or Safari native HLS
      video.src = currentVideoUrl;
      const savedProgress = getWatchProgress(movie.id, currentEpisode ? currentEpisode.episodeNumber : 1);
      if (savedProgress && savedProgress.progress > 5 && savedProgress.progress < savedProgress.total - 10) {
        video.currentTime = savedProgress.progress;
      }
      video.play().catch(() => setIsPlaying(false));
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [currentVideoUrl, currentEpisodeIndex]);

  // Sync Video Events
  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      setDuration(videoRef.current.duration || 0);
    }
  };

  // Periodic watch history saving (every 4 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      if (videoRef.current && isPlaying && videoRef.current.currentTime > 0) {
        updateWatchProgress(
          movie.id,
          Math.floor(videoRef.current.currentTime),
          Math.floor(videoRef.current.duration || 100),
          currentEpisode ? currentEpisode.episodeNumber : 1
        );
      }
    }, 4000);
    return () => clearInterval(interval);
  }, [isPlaying, movie.id, currentEpisode]);

  // Controls Visibility Timer
  const handleMouseMove = useCallback(() => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) {
        setShowControls(false);
        setShowSpeedMenu(false);
        setShowEpisodeMenu(false);
      }
    }, 3500);
  }, [isPlaying]);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const target = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = target;
      setCurrentTime(target);
    }
  };

  const handleSkip = (seconds: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.max(0, Math.min(videoRef.current.duration, videoRef.current.currentTime + seconds));
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (videoRef.current) {
      videoRef.current.volume = val;
      videoRef.current.muted = val === 0;
      setIsMuted(val === 0);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    if (isMuted) {
      videoRef.current.muted = false;
      setIsMuted(false);
      videoRef.current.volume = volume || 0.5;
    } else {
      videoRef.current.muted = true;
      setIsMuted(true);
    }
  };

  const handleRateChange = (rate: number) => {
    setPlaybackRate(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
    setShowSpeedMenu(false);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  // Keyboard shortcuts (Space = Play/Pause, Esc = Close, F = Fullscreen, ArrowLeft/Right = Skip)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (document.fullscreenElement) {
          document.exitFullscreen();
        } else {
          onClose();
        }
      } else if (e.key === ' ' || e.key === 'k') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'ArrowRight') {
        handleSkip(10);
      } else if (e.key === 'ArrowLeft') {
        handleSkip(-10);
      } else if (e.key === 'f') {
        toggleFullscreen();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying]);

  return (
    <div
      ref={containerRef}
      id="video-player-container"
      onMouseMove={handleMouseMove}
      className="fixed inset-0 z-[100] bg-black flex items-center justify-center select-none overflow-hidden"
    >
      {/* Video Element */}
      <video
        ref={videoRef}
        className="w-full h-full object-contain cursor-pointer"
        onClick={togglePlay}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={handleTimeUpdate}
        onWaiting={() => setBuffering(true)}
        onPlaying={() => setBuffering(false)}
        playsInline
      />

      {/* Buffering Spinner */}
      {buffering && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
          <div className="w-16 h-16 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Overlays & Controls */}
      <div
        className={`absolute inset-0 transition-opacity duration-300 pointer-events-none flex flex-col justify-between p-4 sm:p-6 lg:p-8 bg-gradient-to-t from-black/90 via-transparent to-black/80 ${
          showControls ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {/* Top Bar Header */}
        <div className="flex items-center justify-between pointer-events-auto">
          <div className="flex items-center space-x-4">
            <button
              onClick={onClose}
              id="player-close-btn"
              className="p-2.5 rounded-full bg-black/60 hover:bg-red-600 text-white backdrop-blur-md border border-white/20 transition-all hover:scale-110"
              title="Close Player"
            >
              <X className="w-6 h-6" />
            </button>

            <div>
              <h2 className="text-base sm:text-xl font-bold text-white tracking-wide drop-shadow">
                {language === 'km' ? movie.titleKh : movie.titleEn}
              </h2>
              <div className="flex items-center space-x-2 text-xs text-gray-300">
                <span>{language === 'km' ? movie.titleEn : movie.titleKh}</span>
                {currentEpisode && (
                  <span className="text-red-400 font-semibold">
                    • {language === 'km' ? currentEpisode.titleKh : currentEpisode.titleEn}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-1 rounded bg-red-600/30 border border-red-500/50 text-red-300 text-xs font-bold font-mono">
              1080p FHD
            </span>
            <span className="px-2 py-1 rounded bg-white/10 text-gray-300 text-xs">
              HLS / MP4
            </span>
          </div>
        </div>

        {/* Center Play/Pause Large Action (optional on click) */}
        {!isPlaying && !buffering && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <button
              onClick={togglePlay}
              className="p-6 rounded-full bg-red-600/90 hover:bg-red-600 text-white shadow-2xl shadow-red-700/50 transform hover:scale-110 pointer-events-auto transition-transform"
            >
              <Play className="w-10 h-10 fill-white translate-x-0.5" />
            </button>
          </div>
        )}

        {/* Bottom Controls Bar */}
        <div className="space-y-3 pointer-events-auto max-w-5xl mx-auto w-full">
          
          {/* Progress Timeline Slider */}
          <div className="relative group/timeline flex items-center">
            <input
              id="player-seek-slider"
              type="range"
              min="0"
              max={duration || 100}
              value={currentTime}
              onChange={handleSeek}
              className="w-full h-1.5 sm:h-2 bg-white/20 rounded-lg appearance-none cursor-pointer accent-[#E50914] group-hover/timeline:h-2.5 transition-all"
            />
          </div>

          {/* Controls Bottom Row */}
          <div className="flex items-center justify-between text-white text-xs sm:text-sm">
            
            {/* Left Controls (Play, Skip, Volume, Time) */}
            <div className="flex items-center space-x-3 sm:space-x-4">
              <button
                onClick={togglePlay}
                id="player-play-pause-btn"
                className="p-2 rounded-full hover:bg-white/20 transition-colors"
                title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
              >
                {isPlaying ? <Pause className="w-5 h-5 fill-white" /> : <Play className="w-5 h-5 fill-white" />}
              </button>

              <button
                onClick={() => handleSkip(-10)}
                className="p-2 rounded-full hover:bg-white/20 transition-colors"
                title="Rewind 10s (Left Arrow)"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <button
                onClick={() => handleSkip(10)}
                className="p-2 rounded-full hover:bg-white/20 transition-colors"
                title="Forward 10s (Right Arrow)"
              >
                <RotateCw className="w-4 h-4" />
              </button>

              {/* Volume */}
              <div className="flex items-center space-x-2 group/volume">
                <button
                  onClick={toggleMute}
                  className="p-2 rounded-full hover:bg-white/20 transition-colors"
                >
                  {isMuted || volume === 0 ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  className="w-16 sm:w-24 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-[#E50914]"
                />
              </div>

              {/* Time display */}
              <div className="font-mono text-xs text-gray-300">
                <span>{formatTime(currentTime)}</span>
                <span className="text-gray-500"> / </span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Right Controls (Speed, Episodes, Fullscreen) */}
            <div className="flex items-center space-x-2 sm:space-x-3 relative">
              
              {/* Episodes Selector (if series) */}
              {movie.episodes && movie.episodes.length > 0 && (
                <div className="relative">
                  <button
                    onClick={() => setShowEpisodeMenu(!showEpisodeMenu)}
                    className="flex items-center space-x-1 px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 text-xs font-semibold"
                  >
                    <List className="w-3.5 h-3.5" />
                    <span>{language === 'km' ? 'ភាគភាពយន្ត' : 'Episodes'}</span>
                  </button>

                  {showEpisodeMenu && (
                    <div className="absolute bottom-full right-0 mb-2 w-64 glass-dropdown rounded-xl shadow-2xl p-2 z-50 max-h-60 overflow-y-auto">
                      <div className="px-2 py-1 text-[11px] font-bold text-gray-400 uppercase">
                        {language === 'km' ? 'ជ្រើសរើសភាគ' : 'Select Episode'}
                      </div>
                      <div className="space-y-1 mt-1">
                        {movie.episodes.map((ep, idx) => (
                          <button
                            key={ep.id}
                            onClick={() => {
                              setCurrentEpisodeIndex(idx);
                              setShowEpisodeMenu(false);
                            }}
                            className={`w-full text-left p-2 rounded-lg text-xs flex items-center justify-between ${
                              currentEpisodeIndex === idx
                                ? 'bg-red-600 text-white font-bold'
                                : 'text-gray-300 hover:bg-white/10'
                            }`}
                          >
                            <span className="truncate">
                              {language === 'km' ? ep.titleKh : ep.titleEn}
                            </span>
                            <span className="text-[10px] text-gray-400 font-mono ml-2">
                              {ep.duration}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Playback Speed Menu */}
              <div className="relative">
                <button
                  onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                  className="px-2 py-1 rounded-md bg-white/10 hover:bg-white/20 text-xs font-mono font-semibold"
                  title="Playback Speed"
                >
                  {playbackRate}x
                </button>

                {showSpeedMenu && (
                  <div className="absolute bottom-full right-0 mb-2 w-28 glass-dropdown rounded-xl shadow-2xl p-1.5 z-50">
                    {[0.5, 0.75, 1, 1.25, 1.5, 2].map((rate) => (
                      <button
                        key={rate}
                        onClick={() => handleRateChange(rate)}
                        className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs flex items-center justify-between ${
                          playbackRate === rate
                            ? 'bg-red-600 text-white font-bold'
                            : 'text-gray-300 hover:bg-white/10'
                        }`}
                      >
                        <span>{rate}x</span>
                        {playbackRate === rate && <Check className="w-3 h-3" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Fullscreen Toggle */}
              <button
                onClick={toggleFullscreen}
                className="p-2 rounded-full hover:bg-white/20 transition-colors"
                title="Fullscreen (F)"
              >
                {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
