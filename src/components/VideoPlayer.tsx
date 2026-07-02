import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useStore } from '../store';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize, 
  Minimize, 
  HelpCircle,
  TrendingUp,
  RotateCcw,
  Sliders,
  Sparkles,
  Heart,
  Share2,
  FolderPlus,
  ArrowDownCircle,
  ThumbsUp,
  ThumbsDown,
  Gift,
  Check,
  Send,
  MessageCircle,
  BadgeAlert,
  Bot,
  ChevronLeft,
  Clock,
  Plus,
  Trash2,
  BookOpen
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Video, Comment, LiveGift } from '../types';

export default function VideoPlayer() {
  const { 
    currentVideo, 
    themeColor, 
    toggleLikeVideo, 
    likedVideos,
    subscribedChannels, 
    toggleSubscribe,
    addComment,
    addLiveGift,
    spendCoins,
    coinsBalance,
    addCoins,
    playVideo,
    videos,
    updateVideoProgress,
    setSharingVideo,
    selectedCategory,
    watchLater,
    globalAutoplay,
    videoNotes,
    addVideoNote,
    deleteVideoNote
  } = useStore();

  if (!currentVideo) return null;

  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const lastPercentRef = useRef<number>(0);

  // Auto-play state variables
  const [isAutoplayEnabled, setIsAutoplayEnabled] = useState(true);
  const [autoplayCountdown, setAutoplayCountdown] = useState<number | null>(null);
  const [nextUpcomingVideo, setNextUpcomingVideo] = useState<Video | null>(null);

  // Custom player control state
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isTheatreMode, setIsTheatreMode] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [videoQuality, setVideoQuality] = useState('1080p');
  const [showQualityMenu, setShowQualityMenu] = useState(false);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [subtitlesEnabled, setSubtitlesEnabled] = useState(true);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [hasError, setHasError] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);

  const parseDurationStringToSeconds = (str: string) => {
    if (!str || str.toLowerCase() === 'live') return 180;
    const parts = str.split(':').map(Number);
    if (parts.length === 2) {
      return parts[0] * 60 + parts[1];
    }
    if (parts.length === 3) {
      return parts[0] * 3600 + parts[1] * 60 + parts[2];
    }
    return 300;
  };

  // UI tabs & sections
  const [showGiftModal, setShowGiftModal] = useState(false);
  const [newCommentText, setNewCommentText] = useState('');
  const [sortBy, setSortBy] = useState<'top' | 'new'>('top');
  const [likedComments, setLikedComments] = useState<string[]>([]);
  const [floatingGifts, setFloatingGifts] = useState<LiveGift[]>([]);
  const [recommendationFilter, setRecommendationFilter] = useState('All');
  const [activePlaybackTab, setActivePlaybackTab] = useState<'comments' | 'notes'>('comments');
  const [newNoteText, setNewNoteText] = useState('');

  // Sound triggers
  const playAudCue = (freq: number, type: 'sine' | 'triangle' = 'sine') => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.25);
    } catch (e) {}
  };

  // Keyboard shortcut triggers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts when user is typing in comments/inputs
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') {
        return;
      }
      
      switch (e.code) {
        case 'Space':
          e.preventDefault();
          togglePlay();
          break;
        case 'KeyM':
          e.preventDefault();
          toggleMute();
          break;
        case 'KeyF':
          e.preventDefault();
          toggleFullscreen();
          break;
        case 'KeyT':
          e.preventDefault();
          toggleTheatre();
          break;
        case 'ArrowRight':
          e.preventDefault();
          seek(5);
          break;
        case 'ArrowLeft':
          e.preventDefault();
          seek(-5);
          break;
        case 'KeyK':
          e.preventDefault();
          setShowShortcuts(prev => !prev);
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [volume, isMuted, isFullscreen, isTheatreMode]);

  // Find next video in current category list
  const getNextVideo = useCallback((): Video | null => {
    if (!currentVideo) return null;

    const activeCategory = selectedCategory || 'All';
    let categoryVideos = videos.filter((v) => {
      if (activeCategory === 'All') return true;
      if (activeCategory === 'Watch Later') {
        return watchLater.includes(v.id);
      }
      return v.category?.toLowerCase() === activeCategory.toLowerCase();
    });

    // If current video is not in current category list, fall back to current video's category list
    if (!categoryVideos.some(v => v.id === currentVideo.id)) {
      categoryVideos = videos.filter(v => v.category?.toLowerCase() === currentVideo.category?.toLowerCase());
    }

    // Still empty or doesn't have currentVideo? Fall back to all videos
    if (categoryVideos.length === 0 || !categoryVideos.some(v => v.id === currentVideo.id)) {
      categoryVideos = videos;
    }

    const currentIndex = categoryVideos.findIndex(v => v.id === currentVideo.id);
    if (currentIndex !== -1 && currentIndex < categoryVideos.length - 1) {
      return categoryVideos[currentIndex + 1];
    } else if (categoryVideos.length > 0) {
      // Loop back to the first video
      return categoryVideos[0];
    }
    return null;
  }, [currentVideo, videos, selectedCategory, watchLater]);

  // Handle video playback end
  const handleVideoEnded = useCallback(() => {
    if (!isAutoplayEnabled) {
      setIsPlaying(false);
      return;
    }

    const next = getNextVideo();
    if (next) {
      setNextUpcomingVideo(next);
      setAutoplayCountdown(5); // Start 5 seconds countdown
      setIsPlaying(false);
    } else {
      setIsPlaying(false);
    }
  }, [isAutoplayEnabled, getNextVideo]);

  // Autoplay countdown timer tick effect
  useEffect(() => {
    if (autoplayCountdown === null) return;
    if (autoplayCountdown <= 0) {
      setAutoplayCountdown(null);
      if (nextUpcomingVideo) {
        playVideo(nextUpcomingVideo);
        playAudCue(700, 'triangle');
      }
      return;
    }

    const timer = setTimeout(() => {
      setAutoplayCountdown(prev => (prev !== null ? prev - 1 : null));
      playAudCue(550, 'sine');
    }, 1000);

    return () => clearTimeout(timer);
  }, [autoplayCountdown, nextUpcomingVideo, playVideo]);

  // Reset auto-play overlay when video shifts
  useEffect(() => {
    setAutoplayCountdown(null);
    setNextUpcomingVideo(null);
  }, [currentVideo.id]);

  // Video listener syncs
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      if (video.duration && currentVideo) {
        const percent = Math.round((video.currentTime / video.duration) * 100);
        if (percent !== lastPercentRef.current) {
          lastPercentRef.current = percent;
          updateVideoProgress(currentVideo.id, percent);
        }
      }
    };
    const onDurationChange = () => {
      if (video.duration) {
        setDuration(video.duration);
      }
    };
    const onError = (e: Event) => {
      console.warn("Video play error encountered. Enabling simulation.", e);
      setHasError(true);
      setDuration(parseDurationStringToSeconds(currentVideo.duration));
    };
    const onWaiting = () => setIsBuffering(true);
    const onPlaying = () => {
      setIsBuffering(false);
      setHasError(false);
    };
    const onEnded = () => {
      handleVideoEnded();
    };

    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    video.addEventListener('timeupdate', onTimeUpdate);
    video.addEventListener('durationchange', onDurationChange);
    video.addEventListener('error', onError);
    video.addEventListener('waiting', onWaiting);
    video.addEventListener('playing', onPlaying);
    video.addEventListener('ended', onEnded);

    // Initial state matching
    setIsPlaying(!video.paused);
    setCurrentTime(video.currentTime);
    setDuration(video.duration || 0);
    lastPercentRef.current = 0;
    
    setHasError(false);
    setIsBuffering(false);

    // Auto trigger play if globalAutoplay is enabled
    if (globalAutoplay) {
      video.play().catch((err) => {
        console.log("Autoplay blocked or awaiting interaction:", err);
      });
    } else {
      video.pause();
      setIsPlaying(false);
    }

    return () => {
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
      video.removeEventListener('timeupdate', onTimeUpdate);
      video.removeEventListener('durationchange', onDurationChange);
      video.removeEventListener('error', onError);
      video.removeEventListener('waiting', onWaiting);
      video.removeEventListener('playing', onPlaying);
      video.removeEventListener('ended', onEnded);
    };
  }, [currentVideo, hasError, handleVideoEnded, globalAutoplay]);

  // Synchronize volume and muted properties to HTML5 video element on change
  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.volume = volume;
      video.muted = isMuted;
    }
  }, [volume, isMuted, currentVideo]);

  // Simulated ambient sound loop if video is restricted/simulated
  useEffect(() => {
    if (!hasError || !isPlaying || isMuted) return;

    let audioCtx: AudioContext | null = null;
    let osc: OscillatorNode | null = null;
    let gainNode: GainNode | null = null;

    try {
      audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      osc = audioCtx.createOscillator();
      gainNode = audioCtx.createGain();

      // Cyberpunk engine humming sound base frequency 110Hz scaled by playbackSpeed
      osc.type = 'sine';
      osc.frequency.setValueAtTime(110 * playbackSpeed, audioCtx.currentTime);

      // Low gain to be pleasant and not annoying
      gainNode.gain.setValueAtTime(0.012 * volume, audioCtx.currentTime);

      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      osc.start();
    } catch (e) {
      console.warn("Could not start simulated ambient sound:", e);
    }

    return () => {
      try {
        if (osc) osc.stop();
        if (audioCtx) audioCtx.close();
      } catch (e) {}
    };
  }, [hasError, isPlaying, isMuted, volume, playbackSpeed]);

  // Fallback simulator loop if stream is restricted
  useEffect(() => {
    if (!hasError || !isPlaying) return;

    const interval = setInterval(() => {
      setCurrentTime(prev => {
        const next = prev + (0.1 * playbackSpeed);
        const maxDuration = duration || 300;
        if (next >= maxDuration) {
          setIsPlaying(false);
          handleVideoEnded();
          return maxDuration;
        }
        // Sync with store video progress
        if (maxDuration > 0) {
          const percent = Math.round((next / maxDuration) * 100);
          if (percent !== lastPercentRef.current) {
            lastPercentRef.current = percent;
            updateVideoProgress(currentVideo.id, percent);
          }
        }
        return next;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [hasError, isPlaying, playbackSpeed, duration, currentVideo.id, handleVideoEnded]);

  // Auto-hide control dashboard after 3s of mouse inactivity
  useEffect(() => {
    if (!isPlaying) {
      setShowControls(true);
      return;
    }
    const timer = setTimeout(() => {
      setShowControls(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, [showControls, isPlaying]);

  const showToast = (text: string) => {
    setToastMessage(text);
    setTimeout(() => setToastMessage(''), 1800);
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (hasError) {
      setIsPlaying(prev => !prev);
      showToast(!isPlaying ? '▶ Play (Simulated)' : '⏸ Pause (Simulated)');
      playAudCue(!isPlaying ? 440 : 380);
      return;
    }
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {
        // Fallback if play() gets blocked/fails mid-stream
        setIsPlaying(true);
      });
      showToast('▶ Play');
      playAudCue(440);
    } else {
      video.pause();
      showToast('⏸ Pause');
      playAudCue(380);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    const nextMuted = !isMuted;
    if (video) {
      video.muted = nextMuted;
    }
    setIsMuted(nextMuted);
    showToast(nextMuted ? '🔇 Muted' : '🔊 Unmuted');
    playAudCue(nextMuted ? 200 : 600, 'triangle');
  };

  const syncVolume = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextVol = parseFloat(e.target.value);
    const video = videoRef.current;
    if (video) {
      video.volume = nextVol;
      video.muted = nextVol === 0;
    }
    setIsMuted(nextVol === 0);
    setVolume(nextVol);
  };

  const handleTimeSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const targetVal = parseFloat(e.target.value);
    const video = videoRef.current;
    if (hasError) {
      setCurrentTime(targetVal);
      return;
    }
    if (video && duration > 0) {
      video.currentTime = targetVal;
    }
    setCurrentTime(targetVal);
  };

  const triggerNextVideoImmediately = () => {
    setAutoplayCountdown(null);
    if (nextUpcomingVideo) {
      playVideo(nextUpcomingVideo);
      playAudCue(700, 'triangle');
    }
  };

  const cancelAutoplay = () => {
    setAutoplayCountdown(null);
    setNextUpcomingVideo(null);
    setIsPlaying(false);
    playAudCue(300, 'triangle');
  };

  const seek = (seconds: number) => {
    const video = videoRef.current;
    if (hasError) {
      const nextVal = Math.min(Math.max(0, currentTime + seconds), duration || 300);
      setCurrentTime(nextVal);
      showToast(`${seconds > 0 ? '▶▶' : '◀◀'} ${Math.abs(seconds)}s`);
      playAudCue(seconds > 0 ? 520 : 320);
      return;
    }
    if (video) {
      const nextVal = Math.min(Math.max(0, video.currentTime + seconds), duration);
      video.currentTime = nextVal;
      showToast(`${seconds > 0 ? '▶▶' : '◀◀'} ${Math.abs(seconds)}s`);
      playAudCue(seconds > 0 ? 520 : 320);
    }
  };

  const handleDoubleTapSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const center = rect.width / 2;
    if (clickX > center) {
      seek(10);
    } else {
      seek(-10);
    }
  };

  const toggleFullscreen = () => {
    const container = containerRef.current;
    if (!container) return;
    if (!document.fullscreenElement) {
      container.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
      showToast('🎛 Fullscreen On');
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
      showToast('🎛 Fullscreen Off');
    }
  };

  const toggleTheatre = () => {
    setIsTheatreMode(!isTheatreMode);
    showToast(isTheatreMode ? '🎭 Expanded Mode' : '🎭 Theatre Mode');
    playAudCue(500);
  };

  const selectQuality = (qualValue: string) => {
    setVideoQuality(qualValue);
    setShowQualityMenu(false);
    showToast(`📺 Quality: ${qualValue}`);
    playAudCue(650);
  };

  const selectSpeed = (spdValue: number) => {
    setPlaybackSpeed(spdValue);
    if (videoRef.current) {
      videoRef.current.playbackRate = spdValue;
    }
    setShowSpeedMenu(false);
    showToast(`⚡ Speed: ${spdValue}x`);
    playAudCue(550);
  };

  // Gift processing
  const handleGiftSubmit = (giftId: string, giftName: string, cost: number, icon: string, tier: 'small' | 'medium' | 'large' | 'crown') => {
    const success = spendCoins(cost);
    if (!success) {
      alert(`⚠️ Insufficient points. You possess ${coinsBalance} pts currently, but this gift requires ${cost} pts.`);
      return;
    }

    playAudCue(tier === 'crown' ? 880 : 520, 'triangle');
    const newGift: LiveGift = {
      id: `live-gift-${Date.now()}-${Math.random()}`,
      giftName,
      cost,
      sender: "You",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150",
      icon,
      timestamp: Date.now(),
      tier
    };

    setFloatingGifts(prev => [...prev, newGift]);
    addLiveGift(newGift);
    setShowGiftModal(false);

    // Auto cleanup floating models
    setTimeout(() => {
      setFloatingGifts(prev => prev.filter(g => g.id !== newGift.id));
    }, 4000);
  };

  // Comments support
  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;
    addComment(currentVideo.id, newCommentText);
    playAudCue(720);
    setNewCommentText('');
  };

  const handleToggleLikeComment = (commentId: string) => {
    const alreadyLiked = likedComments.includes(commentId);
    setLikedComments(prev => 
      alreadyLiked 
        ? prev.filter(id => id !== commentId)
        : [...prev, commentId]
    );
    playAudCue(600);
  };

  // Time stamp parser helper
  const parseTimeStr = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const seekToAbsolute = (timeSeconds: number) => {
    const video = videoRef.current;
    if (hasError) {
      setCurrentTime(timeSeconds);
      showToast(`Jump to ${parseTimeStr(timeSeconds)}`);
      playAudCue(550);
      return;
    }
    if (video) {
      video.currentTime = timeSeconds;
      setCurrentTime(timeSeconds);
      setIsPlaying(true);
      video.play().catch(() => {});
      showToast(`Jump to ${parseTimeStr(timeSeconds)}`);
      playAudCue(550);
    }
  };

  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;
    addVideoNote(currentVideo.id, newNoteText, currentTime);
    setNewNoteText('');
    playAudCue(720);
  };

  const staticGifts = [
    { id: 'g1', name: 'Interactive Star', val: 50, icon: '⭐', tier: 'small' as const },
    { id: 'g2', name: 'Cyber Neon Heart', val: 200, icon: '💖', tier: 'medium' as const },
    { id: 'g3', name: 'Supernova Rocket', val: 500, icon: '🚀', tier: 'large' as const },
    { id: 'g4', name: 'Hyperdrive Crown', val: 1000, icon: '👑', tier: 'crown' as const }
  ];

  const hasLiked = likedVideos.includes(currentVideo.id);
  const isSubscribed = subscribedChannels.includes(currentVideo.channelName);

  return (
    <div id="video-player-root" className={`transition-all duration-300 w-full ${isTheatreMode ? 'px-0' : 'max-w-7xl mx-auto px-4'}`}>
      
      {/* DIRECT BACK ACCENT BUTTON */}
      {!isTheatreMode && (
        <button 
          onClick={() => {
            playVideo(null);
            playAudCue(240);
          }}
          className="mb-4 flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 hover:bg-white/10 text-xs font-semibold text-zinc-300 hover:text-white transition-all cursor-pointer w-fit group"
        >
          <ChevronLeft className="w-4 h-4 text-zinc-400 group-hover:text-white transition-colors" />
          <span>Back to Feed Cache</span>
        </button>
      )}
      
      {/* TWO COLUMN GRID LAYOUT (Main player vs suggestion side grid) */}
      <div id="player-grid-layout" className={`grid grid-cols-1 ${isTheatreMode ? 'lg:grid-cols-1' : 'lg:grid-cols-3'} gap-6`}>
        
        {/* PLAYER COLUMN */}
        <div id="main-player-col" className={`${isTheatreMode ? 'lg:col-span-3' : 'lg:col-span-2'} space-y-4`}>
          
          {/* VISUAL SHADER CONTAINER */}
          <div 
            id="video-screen-container"
            ref={containerRef}
            onMouseMove={() => setShowControls(true)}
            onDoubleClick={handleDoubleTapSeek}
            className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black shadow-2xl group border border-white/5 select-none"
            style={{ 
              boxShadow: isPlaying ? `0 10px 40px rgba(0,0,0,0.8)` : undefined 
            }}
          >
            {/* Mode Switcher Badge at Top Left */}
            <div className="absolute top-4 left-4 z-40 flex items-center gap-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  const nextError = !hasError;
                  setHasError(nextError);
                  if (nextError) {
                    setDuration(parseDurationStringToSeconds(currentVideo.duration));
                  }
                  showToast(!nextError ? 'Switched to Native HTML5 Stream' : 'Switched to Hologram Simulation');
                  playAudCue(650);
                }}
                className="px-2.5 py-1.5 rounded-xl text-[9px] font-mono tracking-wider font-bold bg-black/60 hover:bg-black/90 border border-white/10 hover:border-white/25 text-zinc-300 transition-all flex items-center gap-1.5 cursor-pointer shadow-lg backdrop-blur-sm"
                title="Toggle between real HTML5 video and holographic simulation stream"
              >
                <span className={`w-1.5 h-1.5 rounded-full ${hasError ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`} />
                {hasError ? 'STREAM: HOLOGRAM SIM' : 'STREAM: NATIVE HTML5'}
              </button>
            </div>

            {/* REAL HTML5 VIDEO COMPONENT OR HOLOGRAPHIC STREAM SIMULATOR FALLBACK */}
            {hasError ? (
              <div 
                onClick={togglePlay}
                className="absolute inset-0 bg-gradient-to-br from-zinc-950 via-zinc-900 to-black flex flex-col items-center justify-center cursor-pointer overflow-hidden p-6"
              >
                {/* Holographic grid background */}
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:32px_32px] opacity-40 pointer-events-none" />
                
                {/* Outer radial glow matching the user's customizable theme color */}
                <div 
                  className="absolute inset-0 opacity-10 pointer-events-none" 
                  style={{
                    background: `radial-gradient(circle at center, ${themeColor} 0%, transparent 65%)`
                  }}
                />

                {/* Simulated Audio/Video Wave Bars */}
                <div className="flex items-end justify-center gap-1.5 h-24 mb-6 relative z-10 w-full max-w-xs sm:max-w-md">
                  {Array.from({ length: 24 }).map((_, idx) => {
                    // Stagger animation speed per bar
                    const delay = (idx % 6) * 0.15;
                    const dur = 0.7 + (idx % 4) * 0.25;
                    return (
                      <div 
                        key={idx}
                        className="w-1.5 sm:w-2 bg-gradient-to-t rounded-full transition-all duration-300"
                        style={{
                          backgroundImage: `linear-gradient(to top, #27272a, ${themeColor})`,
                          height: isPlaying ? `${20 + Math.sin(idx * 0.5) * 45 + Math.random() * 30}%` : '8%',
                          animation: isPlaying ? `hologramWave ${dur}s ease-in-out infinite alternate` : undefined,
                          animationDelay: isPlaying ? `${delay}s` : undefined
                        }}
                      />
                    );
                  })}
                </div>

                {/* Wave animation style helper */}
                <style>{`
                  @keyframes hologramWave {
                    0% { transform: scaleY(0.4); }
                    100% { transform: scaleY(1.3); }
                  }
                `}</style>

                {/* Status Badges & Informative Notice */}
                <div className="text-center relative z-10 space-y-2.5 max-w-sm sm:max-w-md animate-fade-in px-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 font-mono text-[9px] font-bold tracking-wider uppercase">
                    <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse" />
                    Holographic Stream Simulation Active
                  </div>
                  <p className="text-[10px] text-zinc-400 font-sans leading-relaxed">
                    Browser sandboxed iframe constraints restricted remote video streaming buffers. Utube Media has engaged its simulated visualizer stream.
                  </p>
                  <p className="text-[9px] text-zinc-500 font-mono">
                    VOLUME SYNCED • CONTROLS FULLY ACTIVE • {playbackSpeed}X SPEED RATE
                  </p>
                </div>
              </div>
            ) : (
              <video 
                id="html5-video-tag"
                ref={videoRef}
                src={currentVideo.videoUrl}
                onClick={togglePlay}
                className="w-full h-full object-contain pointer-events-auto"
                playsInline
                preload="auto"
              />
            )}

            {/* Custom Buffering overlay */}
            {isBuffering && !hasError && (
              <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center z-10 pointer-events-none">
                <div className="w-10 h-10 border-4 border-zinc-800 rounded-full animate-spin animate-infinite" style={{ borderTopColor: themeColor }} />
                <p className="text-[10px] font-mono font-bold tracking-widest text-zinc-300 mt-3 uppercase animate-pulse">
                  Buffering Stream...
                </p>
              </div>
            )}

            {/* FLOATING CHAT GIFT ANIMATIONS ENGINE */}
            <div id="gift-layer-overlay" className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
              <AnimatePresence>
                {floatingGifts.map((gift) => (
                  <motion.div
                    key={gift.id}
                    initial={{ scale: 0.2, y: '80%', x: '45%', opacity: 0 }}
                    animate={{ 
                      scale: gift.tier === 'crown' ? 2 : 1.3, 
                      y: '-10%', 
                      x: `${25 + Math.random() * 50}%`,
                      opacity: [0, 1, 1, 0] 
                    }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 3.5, ease: 'easeOut' }}
                    className="absolute flex flex-col items-center select-none"
                  >
                    <span className="text-5xl filter drop-shadow-[0_0_15px_#f43f5e]">{gift.icon}</span>
                    <span className="text-[10px] bg-black/80 px-2 py-0.5 rounded-full border border-white/10 font-bold text-white mt-1">
                      {gift.sender} sent {gift.giftName}!
                    </span>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* AUTOPLAY COUNTDOWN SCREEN OVERLAY */}
            <AnimatePresence>
              {autoplayCountdown !== null && nextUpcomingVideo && (
                <motion.div
                  id="autoplay-countdown-overlay"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-45 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center text-white p-6"
                >
                  <div 
                    className="absolute w-64 h-64 rounded-full filter blur-3xl opacity-20 pointer-events-none" 
                    style={{
                      background: `radial-gradient(circle, ${themeColor} 0%, transparent 70%)`
                    }}
                  />

                  <div className="relative z-10 flex flex-col items-center text-center max-w-sm space-y-5">
                    <p className="text-[10px] font-mono font-bold tracking-widest text-zinc-400 uppercase">
                      Up Next in Stream Category
                    </p>

                    {/* Circular Countdown visual */}
                    <div className="relative w-20 h-20 flex items-center justify-center">
                      <svg className="absolute w-full h-full transform -rotate-90">
                        <circle
                          cx="40"
                          cy="40"
                          r="34"
                          className="stroke-zinc-800"
                          strokeWidth="4"
                          fill="transparent"
                        />
                        <motion.circle
                          cx="40"
                          cy="40"
                          r="34"
                          stroke={themeColor}
                          strokeWidth="4"
                          fill="transparent"
                          strokeDasharray="213.6"
                          initial={{ strokeDashoffset: 0 }}
                          animate={{ strokeDashoffset: 213.6 * (1 - autoplayCountdown / 5) }}
                          transition={{ duration: 1, ease: 'linear' }}
                        />
                      </svg>
                      <span className="text-2xl font-bold font-mono tracking-tight text-white animate-pulse">
                        {autoplayCountdown}
                      </span>
                    </div>

                    {/* Next video card info */}
                    <div className="bg-white/[0.03] border border-white/5 p-3 rounded-xl flex items-center gap-3 w-full text-left">
                      <div className="relative w-20 aspect-video rounded-lg overflow-hidden bg-zinc-950 flex-shrink-0">
                        <img 
                          src={nextUpcomingVideo.thumbnailUrl} 
                          alt={nextUpcomingVideo.title} 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <span className="absolute bottom-1 right-1 bg-black/80 text-[8px] font-mono px-1 rounded">
                          {nextUpcomingVideo.duration}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="text-xs font-bold text-white truncate leading-tight">
                          {nextUpcomingVideo.title}
                        </h4>
                        <p className="text-[10px] text-zinc-400 truncate mt-0.5">
                          {nextUpcomingVideo.channelName}
                        </p>
                        <p className="text-[9px] text-zinc-500 truncate mt-0.5">
                          {nextUpcomingVideo.views} views
                        </p>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-3 w-full">
                      <button
                        onClick={cancelAutoplay}
                        className="flex-1 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700/80 text-xs font-semibold text-zinc-300 transition-all cursor-pointer active:scale-95"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={triggerNextVideoImmediately}
                        className="flex-1 py-2 rounded-xl text-black text-xs font-bold transition-all cursor-pointer active:scale-95 hover:brightness-110 shadow-lg"
                        style={{ backgroundColor: themeColor, boxShadow: `0 4px 15px ${themeColor}30` }}
                      >
                        Play Now
                      </button>
                    </div>

                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* KEYBOARD SHORTCUTS INSTRUCTIONS OVERLAY */}
            <AnimatePresence>
              {showShortcuts && (
                <motion.div 
                  id="keys-help-overlay"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.95 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-black/90 backdrop-blur-md z-35 flex flex-col justify-center p-6 text-white"
                >
                  <h3 className="font-heading font-bold text-base mb-4 flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-zinc-400" /> Keyboard Shortcuts Panel
                  </h3>
                  <div className="grid grid-cols-2 gap-4 max-w-sm font-mono text-xs">
                    <div>[Space] - Play / Pause</div>
                    <div>[F] - Toggle Fullscreen</div>
                    <div>[M] - Toggle Mute</div>
                    <div>[T] - Theatre Mode Overlay</div>
                    <div>[← / →] - Rewind/Seek 5 seconds</div>
                    <div>[K] - Hide Shortcuts</div>
                  </div>
                  <button 
                    onClick={() => setShowShortcuts(false)} 
                    className="mt-6 px-4 py-2 bg-white/10 rounded-xl hover:bg-white/25 text-xs font-semibold self-start transition-all"
                  >
                    Close Overlay
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* TOAST NOTIFIER POPUPS */}
            <AnimatePresence>
              {toastMessage && (
                <motion.div 
                  id="player-toast-box"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="absolute top-6 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur-md border border-white/10 text-white font-heading text-xs font-bold px-3 py-1.5 rounded-full z-40 shadow-[0_0_20px_rgba(0,0,0,0.5)] flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" style={{ color: themeColor }} />
                  {toastMessage}
                </motion.div>
              )}
            </AnimatePresence>

            {/* SUBTITLES CC LAYER */}
            {subtitlesEnabled && isPlaying && (
              <div id="subtitles-cc-overlay" className="absolute bottom-16 left-4 right-4 text-center pointer-events-none z-20">
                <span className="px-3.5 py-1.5 rounded-xl bg-black/90 text-zinc-200 border border-white/5 lg:text-lg font-medium text-xs tracking-tight shadow-md">
                  {currentTime < 8 ? "Synthesizing dynamic streams... Welcome to Utube Media." : "Enjoy hyper-compressed 4K video encoding loops."}
                </span>
              </div>
            )}

            {/* REVERSIBLE GRADIENT CONTROLS CONTAINER */}
            <div 
              id="gradient-control-bar"
              className={`absolute inset-x-0 bottom-0 py-3.5 px-4 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col justify-end gap-3 z-30 transition-opacity duration-300 ${
                showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            >
              
              {/* SLIDER PROGRESS INTEGRATION & TARGETS */}
              <div className="flex items-center gap-3">
                <span className="font-mono text-[10px] text-zinc-400">{parseTimeStr(currentTime)}</span>
                
                {/* Advanced slider with Chapter Marker pointers */}
                <div className="relative flex-grow flex items-center group/progress py-1.5 cursor-pointer">
                  <input 
                    type="range"
                    min={0}
                    max={duration || 100}
                    value={currentTime}
                    onChange={handleTimeSeek}
                    className="w-full accent-emerald-500 bg-zinc-800 h-1.5 rounded-full appearance-none outline-none cursor-pointer"
                    style={{
                      background: `linear-gradient(to right, ${themeColor} 0%, ${themeColor} ${(currentTime / (duration || 100)) * 100}%, #27272a ${(currentTime / (duration || 100)) * 100}%, #27272a 100%)`
                    }}
                  />
                  {/* Chapter lines display overlay */}
                  {currentVideo.chapters?.map((ch, idx) => {
                    const percent = (ch.time / (duration || 100)) * 100;
                    return (
                      <div 
                        key={idx} 
                        className="absolute h-1.5 w-0.5 bg-black z-10 pointer-events-none rounded-full" 
                        style={{ left: `${percent}%` }}
                        title={ch.title}
                      />
                    );
                  })}
                </div>

                <span className="font-mono text-[10px] text-zinc-400">{parseTimeStr(duration)}</span>
              </div>

              {/* CORE AUDIO PLAY BUTTON INTERFACE OVERLAYS */}
              <div className="flex items-center justify-between">
                
                <div className="flex items-center gap-3.5">
                  <button id="player-play-toggle" onClick={togglePlay} className="text-white hover:scale-110 active:scale-95 transition-all cursor-pointer">
                    {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-white" />}
                  </button>

                  <button id="player-sec-prev" onClick={() => seek(-10)} className="text-zinc-400 hover:text-white transition-all cursor-pointer">
                    <span className="text-[10px] font-mono font-bold">-10s</span>
                  </button>

                  <button id="player-sec-next" onClick={() => seek(10)} className="text-zinc-400 hover:text-white transition-all cursor-pointer">
                    <span className="text-[10px] font-mono font-bold">+10s</span>
                  </button>

                  {/* Volume Slider Block */}
                  <div className="flex items-center gap-1.5 group/volume">
                    <button id="player-audio-mute-toggle" onClick={toggleMute} className="text-zinc-400 hover:text-white transition-all cursor-pointer">
                      {isMuted ? <VolumeX className="w-4 h-4 text-red-500" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                    <input 
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={isMuted ? 0 : volume}
                      onChange={syncVolume}
                      className="w-16 accent-white bg-zinc-800 h-1 rounded-full appearance-none transition-all cursor-pointer"
                    />
                  </div>
                </div>

                {/* Right controls layout options */}
                <div className="flex items-center gap-3">
                  
                  {/* CC button */}
                  <button 
                    id="player-subtitles-cc-toggle"
                    onClick={() => { setSubtitlesEnabled(!subtitlesEnabled); playAudCue(600); }} 
                    className={`font-mono text-[10px] px-1.5 py-0.5 rounded font-bold transition-all cursor-pointer ${
                      subtitlesEnabled ? 'bg-white text-zinc-950 font-bold' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    CC
                  </button>

                  {/* Playback speed trigger */}
                  <div className="relative">
                    <button 
                      id="player-speed-menu-btn"
                      onClick={() => { setShowSpeedMenu(!showSpeedMenu); setShowQualityMenu(false); }}
                      className="text-white hover:text-zinc-300 font-mono text-[10px] cursor-pointer"
                    >
                      {playbackSpeed}x
                    </button>
                    {showSpeedMenu && (
                      <div className="absolute bottom-6 right-0 bg-base border border-white/10 rounded-xl glass-panel p-1 text-[10px] font-semibold flex flex-col gap-1 z-50">
                        {[0.5, 1, 1.5, 2].map((spd) => (
                          <button key={spd} onClick={() => selectSpeed(spd)} className="px-3 py-1 hover:bg-white/10 rounded text-left">
                            {spd}x
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Quality select switcher */}
                  <div className="relative">
                    <button 
                      id="player-quality-menu-btn"
                      onClick={() => { setShowQualityMenu(!showQualityMenu); setShowSpeedMenu(false); }}
                      className="text-white hover:text-zinc-300 font-mono text-[10px] cursor-pointer"
                    >
                      {videoQuality}
                    </button>
                    {showQualityMenu && (
                      <div className="absolute bottom-6 right-0 bg-base border border-white/10 rounded-xl glass-panel p-1 text-[10px] font-semibold flex flex-col gap-1 z-50">
                        {['4K', '1080p', '720p', 'Auto'].map((qual) => (
                          <button key={qual} onClick={() => selectQuality(qual)} className="px-3 py-1 hover:bg-white/10 rounded text-left">
                            {qual}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Theatre trigger */}
                  <button id="player-theatre-toggle" onClick={toggleTheatre} className="text-zinc-400 hover:text-white transition-all hidden md:block cursor-pointer">
                    <span className="text-[10px] font-mono">Theatre</span>
                  </button>

                  {/* Shortcut Help prompt trigger */}
                  <button id="player-shortcuts-help-toggle" onClick={() => setShowShortcuts(!showShortcuts)} className="text-zinc-400 hover:text-white transition-all cursor-pointer">
                    <HelpCircle className="w-4 h-4" />
                  </button>

                  {/* native fullscreen */}
                  <button id="player-fullscreen-toggle" onClick={toggleFullscreen} className="text-zinc-400 hover:text-white transition-all cursor-pointer">
                    <Maximize className="w-4 h-4" />
                  </button>

                </div>

              </div>

            </div>

          </div>

          {/* LOWER HEADER SECTION: TITLE, STATS, ACTIONS */}
          <div className="p-4 rounded-2xl bg-zinc-900/40 border border-white/5 space-y-4">
            
            <div className="space-y-1.5 animate-fade-in">
              <h1 className="font-heading font-bold text-lg md:text-xl text-white tracking-tight leading-snug">
                {currentVideo.title}
              </h1>
              <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-zinc-400">
                <span>{currentVideo.views} views</span>
                <span className="text-zinc-600">•</span>
                <span>Uploaded {currentVideo.uploadDate}</span>
                <span className="text-zinc-600">•</span>
                <span className="text-emerald-400 font-mono">REAL-TIME FLUX PIPELINE</span>
              </div>
            </div>

            {/* ACTIONS BAR (Like, Subscribe, Share, Gifting module toggle) */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-white/5">
              
              {/* Channel profiles log */}
              <div className="flex items-center justify-between sm:justify-start gap-4">
                
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl overflow-hidden border border-white/10 flex-shrink-0 bg-zinc-800">
                    <img src={currentVideo.channelAvatar} alt="ChanAvatar" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-white tracking-tight">{currentVideo.channelName}</span>
                      {currentVideo.verified && (
                        <span className="px-1.5 py-0.5 rounded text-[8px] font-mono leading-none font-bold text-black bg-cyan-400">Verified</span>
                      )}
                    </div>
                    <p className="text-[10px] text-zinc-500 leading-none mt-1">{currentVideo.subscribers} subbed</p>
                  </div>
                </div>

                {/* ANIMATED SUBSCRIBE BUTTON */}
                <button
                  id="player-subscribe-btn"
                  onClick={() => {
                    toggleSubscribe(currentVideo.channelName);
                    playAudCue(isSubscribed ? 320 : 640);
                    if (!isSubscribed) {
                      addCoins(100); // 100 coins gift for subbing
                    }
                  }}
                  className={`px-4.5 py-2 rounded-xl text-xs font-heading font-semibold transition-all active:scale-95 cursor-pointer ${
                    isSubscribed 
                      ? 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700/85' 
                      : 'text-black hover:opacity-95 shadow-md shadow-pink-500/10'
                  }`}
                  style={{ backgroundColor: !isSubscribed ? themeColor : undefined }}
                >
                  {isSubscribed ? 'Subscribed' : 'Join Subscription'}
                </button>

              </div>

              {/* Interaction icons bar */}
              <div className="flex items-center gap-2 overflow-x-auto whitespace-nowrap py-1">
                
                {/* Likes split layout counters */}
                <div className="flex items-center rounded-xl bg-white/[0.04] border border-white/5 p-1">
                  <button 
                    id="player-like-btn"
                    onClick={() => { toggleLikeVideo(currentVideo.id); playAudCue(600); }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all cursor-pointer ${hasLiked ? 'text-red-400 bg-white/5' : 'text-zinc-300 hover:text-white'}`}
                  >
                    <ThumbsUp className={`w-3.5 h-3.5 ${hasLiked ? 'fill-red-400' : ''}`} />
                    <span>{currentVideo.likes.toLocaleString()}</span>
                  </button>
                  <div className="w-px h-4 bg-white/10 mx-1"></div>
                  <button id="player-dislike-btn" className="px-2.5 py-1.5 text-zinc-300 hover:text-red-400 transition-all cursor-pointer">
                    <ThumbsDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Custom glowing cyber share popup */}
                <button 
                  id="player-share-btn"
                  onClick={() => {
                    setSharingVideo(currentVideo);
                    playAudCue(440);
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl bg-white/[0.04] border border-white/5 text-zinc-300 hover:text-white transition-all cursor-pointer active:scale-95"
                >
                  <Share2 className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Share Copy</span>
                </button>

                {/* THE EXCITING GLOVING SEND GIFT TRIGGER */}
                <motion.button 
                  id="player-send-gift-trigger"
                  onClick={() => { setShowGiftModal(true); playAudCue(800, 'triangle'); }}
                  className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-heading font-bold rounded-xl text-white shadow-lg cursor-pointer hover:brightness-110 active:scale-95 transition-all"
                  style={{ 
                    backgroundColor: themeColor,
                    boxShadow: `0 0 15px ${themeColor}3F`
                  }}
                  whileHover={{ scale: 1.05 }}
                >
                  <Gift className="w-3.5 h-3.5" />
                  <span>Send Coin Gift</span>
                </motion.button>

              </div>

            </div>

            {/* EXPANDABLE VIDEO DESCRIPTION CANVAS BOX */}
            <div className="p-3 bg-white/[0.02] border border-white/[0.04] rounded-xl text-xs text-zinc-400 leading-relaxed font-sans">
              <span className="font-semibold text-white block mb-1">Creator Stream Description Note</span>
              {currentVideo.description}
            </div>

          </div>

          {/* DYNAMIC GIFT PICKER MODAL */}
          <AnimatePresence>
            {showGiftModal && (
              <div id="gifting-dialog-overlay" className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
                <motion.div 
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  className="w-full max-w-sm glass-panel text-white p-5 rounded-2xl relative shadow-2xl border border-white/10"
                >
                  <button onClick={() => setShowGiftModal(false)} className="absolute top-4 right-4 text-zinc-500 hover:text-white">
                    <span className="text-[10px] font-mono hover:underline">CLOSE</span>
                  </button>

                  <h3 className="font-heading font-bold text-base mb-1 flex items-center gap-1.5">
                    🪙 Digital Gift Gantry
                  </h3>
                  <p className="text-[11px] text-zinc-400 mb-4 leading-normal">
                    Transform loyalty coin tokens into animated floating effects to support the streamer. Your budget: <span className="font-mono text-yellow-400 font-bold">{coinsBalance} pts</span>.
                  </p>

                  <div className="grid grid-cols-2 gap-3 mb-6">
                    {staticGifts.map((gift) => (
                      <button
                        key={gift.id}
                        onClick={() => handleGiftSubmit(gift.id, gift.name, gift.val, gift.icon, gift.tier)}
                        className="p-3 bg-zinc-900/60 border border-white/5 hover:border-white/20 transition-all rounded-xl text-center select-none cursor-pointer flex flex-col items-center group active:scale-95"
                      >
                        <span className="text-3xl mt-1 transition-transform group-hover:scale-125 duration-150">{gift.icon}</span>
                        <span className="text-[11px] font-bold text-white mt-2 block">{gift.name}</span>
                        <span className="text-[10px] text-yellow-500 font-mono mt-0.5">{gift.val} pts</span>
                      </button>
                    ))}
                  </div>

                  <div className="p-3 bg-white/[0.02] border border-white/5 rounded-xl flex items-center justify-between text-[10px] text-zinc-400">
                    <span>Don't have enough?</span>
                    <button onClick={() => { addCoins(500); playAudCue(600); }} className="text-yellow-400 font-bold hover:underline">
                      + CLAIM FREE 500 PTS
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* TABS INTERFACE: COMMENTS & INTERACTIVE FEEDBACK VS PERSONAL TIMESTAMPED NOTES */}
          <div id="comments-and-notes-section" className="space-y-4 pt-4 border-t border-white/10">
            {/* Tab Swappers */}
            <div className="flex items-center gap-6 border-b border-white/5 pb-2">
              <button
                onClick={() => { setActivePlaybackTab('comments'); playAudCue(550); }}
                className={`pb-2 text-xs font-bold uppercase tracking-wider relative cursor-pointer flex items-center gap-2 transition-all ${activePlaybackTab === 'comments' ? 'text-white font-extrabold' : 'text-zinc-500 hover:text-zinc-300'}`}
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Comments ({currentVideo.comments.length})
                {activePlaybackTab === 'comments' && (
                  <motion.div layoutId="playbackTabUnderline" className="absolute bottom-[-1px] left-0 right-0 h-0.5" style={{ backgroundColor: themeColor }} />
                )}
              </button>

              <button
                onClick={() => { setActivePlaybackTab('notes'); playAudCue(650); }}
                className={`pb-2 text-xs font-bold uppercase tracking-wider relative cursor-pointer flex items-center gap-2 transition-all ${activePlaybackTab === 'notes' ? 'text-white font-extrabold' : 'text-zinc-500 hover:text-zinc-300'}`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                Personal Notes ({(videoNotes[currentVideo.id] || []).length})
                {activePlaybackTab === 'notes' && (
                  <motion.div layoutId="playbackTabUnderline" className="absolute bottom-[-1px] left-0 right-0 h-0.5" style={{ backgroundColor: themeColor }} />
                )}
              </button>
            </div>

            {/* TAB CONTENT: COMMENTS */}
            {activePlaybackTab === 'comments' && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-heading font-bold text-xs tracking-tight text-zinc-400 uppercase">
                    Stream Feedback & Chat
                  </h3>
                  
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="text-zinc-500">Sort:</span>
                    <button 
                      onClick={() => setSortBy('top')}
                      className={`font-medium ${sortBy === 'top' ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                    >
                      Top Ratings
                    </button>
                    <span className="text-zinc-700">|</span>
                    <button 
                      onClick={() => setSortBy('new')}
                      className={`font-medium ${sortBy === 'new' ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                    >
                      Newer Loop
                    </button>
                  </div>
                </div>

                {/* Comment write trigger */}
                <form onSubmit={handleCommentSubmit} className="flex gap-3">
                  <div className="w-8 h-8 rounded-lg overflow-hidden bg-zinc-800 flex-shrink-0">
                    <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150" alt="" className="w-full h-full object-cover" />
                  </div>

                  <div className="flex-1 relative">
                    <input 
                      type="text" 
                      value={newCommentText}
                      onChange={(e) => setNewCommentText(e.target.value)}
                      placeholder="Post interactive feedback or timestamp link (e.g. 2:20)..."
                      className="w-full bg-zinc-900 border border-white/5 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 outline-none focus:border-white/20 transition-all font-sans"
                    />
                    
                    <button 
                      type="submit" 
                      className="absolute right-2 top-1.5 p-1.5 text-zinc-400 hover:text-white transition-all cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </form>

                {/* Comments listing blocks */}
                <div className="space-y-3.5 max-h-96 overflow-y-auto pr-1">
                  {currentVideo.comments.map((comment) => {
                    const isLiked = likedComments.includes(comment.id);
                    return (
                      <div key={comment.id} className="p-3 bg-white/[0.01] border border-white/[0.03] rounded-xl flex gap-3 flex-col sm:flex-row justify-between">
                        <div className="flex gap-3">
                          <div className="w-7 h-7 rounded-lg overflow-hidden bg-zinc-800 flex-shrink-0">
                            <img src={comment.avatar} alt="Author" className="w-full h-full object-cover" />
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold text-zinc-300">{comment.author}</span>
                              <span className="text-[9px] text-zinc-500">{comment.timeAgo}</span>
                            </div>
                            <p className="text-xs text-zinc-400 font-sans leading-relaxed">{comment.text}</p>
                          </div>
                        </div>

                        {/* comment interaction metrics */}
                        <div className="flex items-center gap-3.5 self-end sm:self-center pr-2">
                          <button 
                            onClick={() => handleToggleLikeComment(comment.id)}
                            className={`flex items-center gap-1 text-[10px] font-mono transition-all cursor-pointer ${isLiked ? 'text-red-400' : 'text-zinc-500 hover:text-white'}`}
                          >
                            <ThumbsUp className="w-3 h-3" />
                            <span>{comment.likes + (isLiked ? 1 : 0)}</span>
                          </button>

                          {/* Display Creator Heart simulation markup if applicable */}
                          <div className="flex items-center gap-1 text-[9px] font-mono text-zinc-500">
                            <Heart className="w-3 h-3 text-red-500 fill-red-500 animate-pulse" />
                            <span>Liked by Creator</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* TAB CONTENT: PERSONAL NOTES */}
            {activePlaybackTab === 'notes' && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                {/* Note write form */}
                <form onSubmit={handleNoteSubmit} className="space-y-3 p-4 bg-zinc-950/60 border border-white/5 rounded-2xl relative overflow-hidden group">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-heading font-black tracking-wider text-zinc-400 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      Create Time-stamped Note
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const video = videoRef.current;
                        if (video) {
                          video.pause();
                          setIsPlaying(false);
                          showToast("Video Paused");
                        }
                      }}
                      className="text-[9px] font-mono px-2 py-0.5 bg-white/5 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white transition-all cursor-pointer border border-white/5"
                    >
                      Pause to Write
                    </button>
                  </div>

                  <div className="relative">
                    <textarea
                      value={newNoteText}
                      onChange={(e) => setNewNoteText(e.target.value)}
                      placeholder="Add an observation, timestamp bookmark, or learning note..."
                      className="w-full h-16 bg-zinc-900 border border-white/5 rounded-xl px-3 py-2 text-xs text-white placeholder-zinc-600 outline-none focus:border-white/15 resize-none font-sans"
                    />
                    <div className="absolute right-2.5 bottom-2 text-[9px] font-mono text-zinc-600">
                      Tied to: {parseTimeStr(currentTime)}
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="text-[9px] text-zinc-500 font-mono">
                      Click saved notes timestamps later to seek instantly!
                    </div>
                    <button
                      type="submit"
                      disabled={!newNoteText.trim()}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-30 disabled:cursor-not-allowed text-zinc-950 hover:brightness-110 active:scale-95"
                      style={{ backgroundColor: themeColor }}
                    >
                      <Plus className="w-3.5 h-3.5 stroke-[3px]" />
                      Add Note at {parseTimeStr(currentTime)}
                    </button>
                  </div>
                </form>

                {/* Notes List */}
                <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                  {(!videoNotes[currentVideo.id] || videoNotes[currentVideo.id].length === 0) ? (
                    <div className="text-center py-10 border border-dashed border-white/5 rounded-2xl">
                      <BookOpen className="w-8 h-8 text-zinc-700 mx-auto mb-2" />
                      <p className="text-zinc-500 text-xs font-bold">No notes for this video yet</p>
                      <p className="text-[10px] text-zinc-600 max-w-[240px] mx-auto mt-1">
                        Use saved notes to capture key moments or save bookmarks. Click on any bookmark to seek instantly!
                      </p>
                    </div>
                  ) : (
                    videoNotes[currentVideo.id].map((note) => (
                      <motion.div
                        key={note.id}
                        initial={{ opacity: 0, x: -5 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="p-3 bg-zinc-900/40 border border-white/5 rounded-xl flex justify-between items-start gap-3 hover:border-white/10 hover:bg-zinc-900/60 transition-all group"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1.5">
                            <button
                              type="button"
                              onClick={() => seekToAbsolute(note.time)}
                              className="px-2 py-0.5 rounded-lg text-[10px] font-mono font-black hover:scale-105 active:scale-95 transition-all text-white flex items-center gap-1 cursor-pointer"
                              style={{ backgroundColor: `${themeColor}22`, border: `1px solid ${themeColor}40`, color: themeColor }}
                            >
                              <Clock className="w-2.5 h-2.5" />
                              {parseTimeStr(note.time)}
                            </button>
                            <span className="text-[9px] font-mono text-zinc-600">
                              {new Date(note.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-300 font-sans leading-relaxed break-words whitespace-pre-wrap">
                            {note.text}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => deleteVideoNote(currentVideo.id, note.id)}
                          className="p-1.5 bg-white/5 hover:bg-red-500/10 border border-white/5 hover:border-red-500/20 text-zinc-500 hover:text-red-400 rounded-lg transition-all cursor-pointer opacity-40 group-hover:opacity-100"
                          title="Delete Note"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </motion.div>
                    ))
                  )}
                </div>
              </motion.div>
            )}

          </div>

        </div>

        {/* SIDEBAR SUGGESTIONS GRID PANEL (IF NO THEATRE MODE ACTIVE) */}
        {!isTheatreMode && (
          <div id="playlist-suggestion-sidebar" className="space-y-4">
            
            <div className="p-4 bg-zinc-900/60 rounded-2xl border border-white/5">
              <h3 className="font-heading font-medium text-xs text-zinc-400 uppercase tracking-widest mb-3 flex items-center justify-between">
                <span>Recommendations</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              </h3>
              
              {/* Autoplay toggler widget */}
              <div className="flex justify-between items-center text-xs text-zinc-400 py-1.5 border-b border-white/5 mb-2.5">
                <span>Auto-Advance streams</span>
                <button 
                  onClick={() => {
                    setIsAutoplayEnabled(!isAutoplayEnabled);
                    playAudCue(isAutoplayEnabled ? 300 : 600, 'triangle');
                  }}
                  className={`w-9 h-5 rounded-full p-0.5 cursor-pointer flex transition-all duration-300 outline-none ${
                    isAutoplayEnabled 
                      ? 'bg-emerald-500/20 border border-emerald-500/30 justify-end' 
                      : 'bg-zinc-800 border border-white/5 justify-start'
                  }`}
                >
                  <motion.div 
                    layout
                    className={`w-3.5 h-3.5 rounded-full transition-colors ${isAutoplayEnabled ? 'bg-emerald-400' : 'bg-zinc-500'}`} 
                  />
                </button>
              </div>

              {/* Dynamic Category Pills Row */}
              <div id="recommendation-category-filters" className="flex items-center gap-1.5 overflow-x-auto pb-3 pt-1 border-b border-white/5 mb-3.5 scrollbar-none">
                {['All', 'Gaming', 'Music', 'Tech', 'Live'].map((cat) => {
                  const isActive = recommendationFilter === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => {
                        setRecommendationFilter(cat);
                        playAudCue(480);
                      }}
                      className={`px-2.5 py-1 text-[10px] font-medium rounded-lg whitespace-nowrap transition-all cursor-pointer ${
                        isActive 
                          ? 'text-white font-bold bg-white/10 border border-white/10' 
                          : 'text-zinc-400 bg-white/[0.02] border border-white/5 hover:text-white hover:bg-white/[0.05]'
                      }`}
                      style={isActive ? { borderColor: themeColor, backgroundColor: `${themeColor}1F` } : undefined}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              {/* Suggestions row stack with dynamic state filter */}
              <div className="space-y-3.5 max-h-96 overflow-y-auto">
                {(() => {
                  const filtered = videos.filter((vid) => {
                    if (vid.id === currentVideo.id) return false;
                    if (recommendationFilter === 'All') return true;
                    if (recommendationFilter === 'Live') return !!vid.isLive;
                    return vid.category?.toLowerCase() === recommendationFilter.toLowerCase();
                  });

                  if (filtered.length === 0) {
                    return (
                      <div className="py-8 px-4 text-center border border-dashed border-white/5 rounded-xl bg-white/[0.01]">
                        <p className="text-[11px] text-zinc-500 font-medium">No matching channels found.</p>
                      </div>
                    );
                  }

                  return filtered.map((vid) => (
                    <div 
                      key={vid.id}
                      onClick={() => {
                        playVideo(vid);
                        playAudCue(550);
                      }}
                      className="flex gap-2.5 cursor-pointer group hover:bg-white/[0.02] p-1.5 rounded-xl transition-all border border-transparent hover:border-white/5"
                    >
                      <div className="w-24 aspect-video rounded-lg overflow-hidden bg-zinc-800 flex-shrink-0 relative">
                        <img src={vid.thumbnailUrl} alt="Thumbnail" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                        
                        {/* Secondary Frame: Mini Neon corner brackets */}
                        <div className="absolute inset-1 pointer-events-none opacity-0 group-hover:opacity-100 transition-all duration-300 scale-105 group-hover:scale-100">
                          {/* Top Left Bracket */}
                          <div className="absolute top-0 left-0 w-2 h-2 border-t border-l transition-all duration-300" style={{ borderColor: themeColor }} />
                          {/* Top Right Bracket */}
                          <div className="absolute top-0 right-0 w-2 h-2 border-t border-r transition-all duration-300" style={{ borderColor: themeColor }} />
                          {/* Bottom Left Bracket */}
                          <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l transition-all duration-300" style={{ borderColor: themeColor }} />
                          {/* Bottom Right Bracket */}
                          <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r transition-all duration-300" style={{ borderColor: themeColor }} />
                        </div>

                        {/* Laser sweep line for recommended side grid */}
                        <div 
                          className="absolute left-0 w-full h-[1.5px] opacity-0 group-hover:opacity-100 cyber-scanner-line pointer-events-none"
                          style={{ 
                            background: `linear-gradient(90deg, transparent 15%, ${themeColor} 50%, transparent 85%)`,
                            boxShadow: `0 0 6px 1px ${themeColor}`
                          }}
                        />

                        <span className="absolute bottom-1 right-1 bg-black/80 px-1 py-0.5 rounded text-[8px] font-mono font-bold leading-none text-white">
                          {vid.duration}
                        </span>

                        {/* Watch Progress Bar */}
                        {vid.progress !== undefined && vid.progress > 0 && (
                          <div className="absolute bottom-0 left-0 w-full h-0.5 bg-white/10 overflow-hidden">
                            <div 
                              className="h-full rounded-r-full transition-all duration-300"
                              style={{ 
                                width: `${vid.progress}%`,
                                backgroundColor: themeColor,
                              }}
                            />
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1 space-y-1 overflow-hidden">
                        <h4 className="text-xs font-bold text-white transition-all group-hover:text-pink-400 line-clamp-2 leading-snug">
                          {vid.title}
                        </h4>
                        <p className="text-[10px] text-zinc-500 font-medium truncate">{vid.channelName}</p>
                        <p className="text-[9px] text-zinc-600 font-mono truncate">{vid.views} views</p>
                      </div>
                    </div>
                  ));
                })()}
              </div>

            </div>

            {/* Simulated Live Broadcast Stream widget */}
            <div className="p-4 bg-zinc-950/80 rounded-2xl border border-white/5 flex flex-col gap-3">
              <span className="font-heading font-medium text-xs text-zinc-400 tracking-wider">LIVE REPLAY ACTIVE CHAT</span>
              <div className="p-3 bg-black/60 rounded-xl space-y-2 border border-white/5">
                <div className="flex gap-1.5 text-[10px]">
                  <span className="font-bold text-emerald-400">StreamBot:</span>
                  <span className="text-zinc-400">Send an interactive galaxy rocket overlay on active viewport. Just try!</span>
                </div>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
