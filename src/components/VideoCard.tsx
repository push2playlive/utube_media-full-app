import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bookmark, Check, Share2, Clock, Eye, Film, Download, Loader2, Edit, X } from 'lucide-react';
import { useStore } from '../store';
import { Video } from '../types';

interface VideoCardProps {
  video: Video;
  key?: string;
  viewMode?: 'grid' | 'list';
  isBulkMode?: boolean;
  isSelected?: boolean;
  onToggleSelect?: (videoId: string) => void;
}

export default function VideoCard({ 
  video, 
  viewMode = 'grid',
  isBulkMode = false,
  isSelected = false,
  onToggleSelect
}: VideoCardProps) {
  const { 
    themeColor, 
    playVideo, 
    watchLater, 
    toggleWatchLater, 
    addToast, 
    setSharingVideo,
    downloadedVideoIds,
    toggleDownloadVideo,
    shareLogs
  } = useStore();

  const shareCount = shareLogs ? shareLogs.filter((log) => log.videoId === video.id).length : 0;

  const [isHovered, setIsHovered] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [downloadProgress, setDownloadProgress] = useState<number | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const [showEditModal, setShowEditModal] = useState(false);
  const [editTitle, setEditTitle] = useState(video.title);
  const [editDescription, setEditDescription] = useState(video.description || '');
  const [editTags, setEditTags] = useState(video.tags ? video.tags.join(', ') : '');

  const isDownloaded = downloadedVideoIds ? downloadedVideoIds.includes(video.id) : false;

  const isShortVideo = 
    video.category?.toLowerCase() === 'shorts' || 
    (video as any).isShort === true || 
    (video.duration && (
      video.duration.startsWith('0:') || 
      video.duration.startsWith('00:') ||
      (video.duration.includes(':') && video.duration.split(':').length === 2 && parseInt(video.duration.split(':')[0], 10) === 0)
    ));

  // Generate a stable simulated watch progress (e.g. 15% to 75%) based on the video ID string/hash
  const getProgressPercentage = () => {
    if (video.progress !== undefined && video.progress > 0) {
      return video.progress;
    }
    let hash = 0;
    const str = video.id || '';
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return 15 + (Math.abs(hash) % 61); // stable 15% to 75%
  };

  const progressPercent = getProgressPercentage();

  // Helper to extract and format duration (handling both number and string types)
  const formatDuration = (dur: any) => {
    if (dur === undefined || dur === null) return '';
    if (typeof dur === 'number') {
      const mins = Math.floor(dur / 60);
      const secs = Math.floor(dur % 60);
      return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
    return String(dur);
  };

  // Audio chirp feedback helper
  const soundClack = (freq: number) => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.03, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.15);
    } catch (e) {
      // AudioContext safe check
    }
  };

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isDownloaded) {
      toggleDownloadVideo(video.id);
      addToast(`"${video.title.substring(0, 30)}..." removed from offline cache.`, 'info');
      soundClack(300);
      return;
    }
    
    // Start mock download progress
    soundClack(600);
    setDownloadProgress(0);
    
    const interval = setInterval(() => {
      setDownloadProgress(prev => {
        if (prev === null) {
          clearInterval(interval);
          return null;
        }
        if (prev >= 100) {
          clearInterval(interval);
          toggleDownloadVideo(video.id);
          addToast(`"${video.title.substring(0, 30)}..." successfully downloaded offline!`, 'success');
          
          // Play successful double-chirp sound
          try {
            const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.frequency.setValueAtTime(880, audioCtx.currentTime);
            osc.frequency.setValueAtTime(1100, audioCtx.currentTime + 0.08);
            gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.25);
          } catch(err) {}
          
          return null;
        }
        return prev + 10;
      });
    }, 100);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    // Calculate mouse position relative to the card container
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const isBookmarked = watchLater.includes(video.id);

  return (
    <div 
      ref={cardRef}
      onMouseEnter={() => {
        setIsHovered(true);
        soundClack(580);
      }}
      onMouseLeave={() => {
        setIsHovered(false);
      }}
      onMouseMove={handleMouseMove}
      onClick={(e) => {
        if (isBulkMode && onToggleSelect) {
          e.stopPropagation();
          onToggleSelect(video.id);
          soundClack(isSelected ? 400 : 700);
        } else {
          playVideo(video);
          soundClack(520);
        }
      }}
      className={
        viewMode === 'list'
          ? `bg-zinc-900/40 border rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 transform hover:-translate-y-0.5 group relative flex flex-col sm:flex-row gap-4 p-3 sm:p-4 ${
              isSelected ? 'border-transparent' : 'border-white/5 hover:border-white/15'
            }`
          : `bg-zinc-900/40 border rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 transform hover:-translate-y-1 group relative ${
              isSelected ? 'border-transparent' : 'border-white/5 hover:border-white/15'
            }`
      }
      style={{
        borderColor: isSelected ? themeColor : undefined,
        boxShadow: isSelected ? `0 0 25px -3px ${themeColor}60` : undefined,
      }}
      id={`video-card-${video.id}`}
    >
      {/* Thumbnail preview container */}
      <div 
        className={
          viewMode === 'list'
            ? "relative aspect-video bg-zinc-950 overflow-hidden shrink-0 rounded-xl w-full sm:w-64 md:w-72 lg:w-80"
            : "relative aspect-video bg-zinc-950 overflow-hidden"
        } 
        id={`thumbnail-container-${video.id}`}
      >
        <img 
          src={video.thumbnailUrl} 
          alt={video.title} 
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110 group-hover:rotate-1" 
        />

        {/* Dynamic Checkbox Overlay */}
        {isBulkMode && (
          <div 
            className="absolute top-2.5 left-2.5 z-20 w-6 h-6 rounded-lg flex items-center justify-center transition-all border cursor-pointer backdrop-blur-md shadow-lg"
            style={{
              backgroundColor: isSelected ? themeColor : 'rgba(0, 0, 0, 0.65)',
              borderColor: isSelected ? themeColor : 'rgba(255, 255, 255, 0.3)',
              boxShadow: isSelected ? `0 0 10px ${themeColor}60` : 'none',
            }}
            onClick={(e) => {
              e.stopPropagation();
              if (onToggleSelect) {
                onToggleSelect(video.id);
                soundClack(isSelected ? 400 : 700);
              }
            }}
          >
            {isSelected && (
              <Check className="w-4 h-4 text-black stroke-[3.5]" />
            )}
          </div>
        )}

        {/* Secondary Frame: Neon High-Tech brackets that light up on hover */}
        <div className="absolute inset-2.5 pointer-events-none opacity-0 group-hover:opacity-100 transition-all duration-300 scale-105 group-hover:scale-100">
          {/* Top Left Bracket */}
          <div 
            className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 transition-all duration-300"
            style={{ borderColor: themeColor }}
          />
          {/* Top Right Bracket */}
          <div 
            className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 transition-all duration-300"
            style={{ borderColor: themeColor }}
          />
          {/* Bottom Left Bracket */}
          <div 
            className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 transition-all duration-300"
            style={{ borderColor: themeColor }}
          />
          {/* Bottom Right Bracket */}
          <div 
            className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 transition-all duration-300"
            style={{ borderColor: themeColor }}
          />
        </div>

        {/* Laser sweep cyber line */}
        <div 
          className="absolute left-0 w-full h-[2px] opacity-0 group-hover:opacity-100 cyber-scanner-line pointer-events-none"
          style={{ 
            background: `linear-gradient(90deg, transparent 10%, ${themeColor} 50%, transparent 90%)`,
            boxShadow: `0 0 10px 2px ${themeColor}`
          }}
        />

        {/* High-tech matrix grid-overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(transparent_50%,rgba(0,0,0,0.4))] opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
        
        {/* Quick Share hover button */}
        {!isShortVideo && !isBulkMode && (
          <motion.button
            onClick={(e) => {
              e.stopPropagation();
              setSharingVideo(video);
              soundClack(650);
            }}
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.9 }}
            className="absolute top-2.5 right-12 z-10 p-2 rounded-xl bg-black/60 hover:bg-black/95 border border-white/10 hover:border-white/20 transition-all cursor-pointer flex items-center justify-center text-zinc-300 hover:text-white"
            title="Quick Share"
            id={`quick-share-btn-${video.id}`}
          >
            <Share2 className="w-3.5 h-3.5" />
          </motion.button>
        )}

        {/* Watch Later Bookmark toggle */}
        {!isBulkMode && (
          <motion.button
            onClick={(e) => {
              e.stopPropagation();
              toggleWatchLater(video.id);
              const isAdded = !isBookmarked;
              soundClack(isAdded ? 750 : 350);
              addToast(
                isAdded 
                  ? `"${video.title}" saved to Watch Later list!` 
                  : `Removed "${video.title}" from Watch Later.`,
                isAdded ? 'success' : 'info'
              );
            }}
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.9 }}
            animate={isBookmarked ? { scale: [1, 1.3, 1], rotate: [0, -12, 12, 0] } : {}}
            transition={{ duration: 0.4 }}
            className="absolute top-2.5 right-2.5 z-10 p-2 rounded-xl bg-black/60 hover:bg-black/90 border border-white/10 hover:border-white/20 transition-all cursor-pointer flex items-center justify-center text-zinc-300"
            style={isBookmarked ? { boxShadow: `0 0 15px ${themeColor}40`, borderColor: `${themeColor}50` } : {}}
            title={isBookmarked ? "Remove from Watch Later" : "Watch Later"}
            id={`bookmark-btn-${video.id}`}
          >
            <Bookmark 
              className="w-3.5 h-3.5 transition-all" 
              style={isBookmarked ? { fill: themeColor, color: themeColor } : undefined}
            />
          </motion.button>
        )}
        
        {video.isLive && !isBulkMode && (
          <span className="absolute top-2.5 left-2.5 bg-red-500 text-black px-1.5 py-0.5 rounded text-[8px] font-bold font-heading uppercase tracking-wide flex items-center gap-1 animate-pulse">
            LIVE
            <span className="w-1 h-1 bg-black rounded-full"></span>
          </span>
        )}

        {/* Dynamic Share Count Overlay Badge */}
        {shareCount > 0 && (
          <div 
            className="absolute bottom-2.5 left-2.5 bg-black/80 backdrop-blur-md px-2 py-1 rounded-xl text-[10px] font-mono font-bold tracking-tight text-white border border-white/5 z-10 shadow-lg flex items-center gap-1.5 transition-all duration-300"
            style={{ 
              boxShadow: `0 4px 12px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)`,
              borderLeftColor: themeColor,
              borderLeftWidth: '3px'
            }}
          >
            <Share2 className="w-3 h-3 animate-pulse shrink-0" style={{ color: themeColor }} />
            <span className="text-zinc-300">Shared <span className="font-extrabold text-white" style={{ textShadow: `0 0 8px ${themeColor}60` }}>{shareCount}</span> {shareCount === 1 ? 'time' : 'times'}</span>
          </div>
        )}

        {/* Duration Badge */}
        <div className="absolute bottom-2.5 right-2.5 bg-black/75 backdrop-blur-sm px-1.5 py-0.5 rounded text-[10px] font-mono font-bold tracking-wider border border-white/5 text-zinc-300 z-10 shadow-lg">
          {formatDuration(video.duration)}
        </div>

        {/* Watch Progress Bar */}
        {progressPercent !== undefined && progressPercent > 0 && (
          <div className="absolute bottom-0 left-0 w-full h-[3px] bg-white/15 overflow-hidden">
            <div 
              className="h-full rounded-r-full transition-all duration-300"
              style={{ 
                width: `${progressPercent}%`,
                backgroundColor: themeColor,
                boxShadow: `0 0 6px ${themeColor}`
              }}
            />
          </div>
        )}

        {/* Mock Offline Download Overlay */}
        {downloadProgress !== null && (
          <div className="absolute inset-0 bg-black/85 backdrop-blur-sm flex flex-col items-center justify-center space-y-3 z-20">
            <div className="relative w-12 h-12 flex items-center justify-center">
              {/* Spinning progress outer circle */}
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  className="stroke-zinc-800"
                  strokeWidth="3.5"
                  fill="transparent"
                />
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  className="transition-all duration-150"
                  stroke={themeColor}
                  strokeWidth="3.5"
                  fill="transparent"
                  strokeDasharray={`${2 * Math.PI * 20}`}
                  strokeDashoffset={`${2 * Math.PI * 20 * (1 - downloadProgress / 100)}`}
                />
              </svg>
              <span className="absolute text-[10px] font-bold font-mono text-white">
                {downloadProgress}%
              </span>
            </div>
            <div className="text-center">
              <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-300 flex items-center justify-center gap-1">
                <Loader2 className="w-3 h-3 animate-spin" style={{ color: themeColor }} />
                Buffering Cache
              </p>
              <p className="text-[8px] font-mono text-zinc-500 uppercase tracking-tight mt-0.5">Offline Storage Link</p>
            </div>
          </div>
        )}
      </div>

      {/* Title description details bar */}
      <div 
        className={
          viewMode === 'list'
            ? "flex-1 flex flex-col justify-between py-1 space-y-3 sm:space-y-0"
            : "p-3.5 space-y-3"
        } 
        id={`details-container-${video.id}`}
      >
        <div className="flex gap-3 items-start">
          <div className="w-9 h-9 rounded-xl bg-zinc-800 overflow-hidden shrink-0 flex-shrink-0">
            <img src={video.channelAvatar} alt="" className="w-full h-full object-cover" />
          </div>
          <div className="space-y-1 overflow-hidden flex-1">
            <h4 className={
              viewMode === 'list'
                ? "text-sm sm:text-base font-bold text-white transition-colors group-hover:text-zinc-200 leading-snug line-clamp-2"
                : "text-xs font-bold text-white transition-colors group-hover:text-zinc-200 leading-normal line-clamp-2"
            }>
              {video.title}
            </h4>
            <div className="flex items-center gap-1.5 flex-wrap">
              <p className="text-[10px] sm:text-xs text-zinc-400 font-medium truncate">{video.channelName}</p>
              {video.verified && (
                <div className="w-3 h-3 rounded-full bg-cyan-400/15 flex items-center justify-center shrink-0">
                  <Check className="w-2.5 h-2.5 text-cyan-400 stroke-[3.5]" />
                </div>
              )}
              {viewMode === 'list' && (
                <>
                  <span className="text-zinc-600 font-mono text-[9px]">•</span>
                  <span className="text-[9px] bg-white/5 px-2 py-0.5 rounded text-zinc-400 border border-white/5 font-mono">{video.category}</span>
                </>
              )}
            </div>

            {/* Display tags as colored pills */}
            {video.tags && video.tags.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap pt-1.5">
                {video.tags.map((tag, idx) => {
                  const cleanTag = tag.startsWith('#') ? tag.slice(1) : tag;
                  let hash = 0;
                  for (let i = 0; i < cleanTag.length; i++) {
                    hash = cleanTag.charCodeAt(i) + ((hash << 5) - hash);
                  }
                  const tagColor = `hsl(${Math.abs(hash) % 360}, 85%, 65%)`;
                  return (
                    <button 
                      key={idx}
                      onClick={(e) => {
                        e.stopPropagation();
                        useStore.getState().setSelectedTag(cleanTag);
                        useStore.getState().setActiveTab('home');
                        soundClack(450);
                      }}
                      className="text-[9px] font-mono px-1.5 py-0.5 rounded border leading-none transition-all hover:scale-105 cursor-pointer hover:bg-white/10"
                      style={{ 
                        color: tagColor, 
                        borderColor: `${tagColor}30`, 
                        backgroundColor: `${tagColor}08` 
                      }}
                      title={`Filter by #${cleanTag}`}
                    >
                      #{cleanTag}
                    </button>
                  );
                })}
              </div>
            )}

            {viewMode === 'list' && (
              <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed pt-1.5 hidden md:block max-w-2xl">
                Experience high-performance, ultra-low latency real-time streaming inside the Utube Media cyber network. Fully audio synthesized, accessible, and responsive.
              </p>
            )}
          </div>

          {/* Interactive and Highly Visible Share2 Icon Button */}
          {!isShortVideo && (
            <motion.button
              onClick={(e) => {
                e.stopPropagation();
                setSharingVideo(video);
                soundClack(650);
              }}
              whileHover={{ scale: 1.15, rotate: 12 }}
              whileTap={{ scale: 0.9 }}
              className="p-1.5 rounded-xl bg-zinc-900/60 hover:bg-zinc-800 border border-white/5 hover:border-white/15 text-zinc-400 hover:text-white transition-all cursor-pointer flex items-center justify-center shrink-0 self-start mt-0.5"
              title="Share Video"
              id={`card-header-share-btn-${video.id}`}
            >
              <Share2 className="w-3.5 h-3.5" />
            </motion.button>
          )}
        </div>

        <div className={
          viewMode === 'list'
            ? "flex justify-between items-center text-[10px] font-mono text-zinc-500 pt-3 border-t border-white/5 mt-3 sm:mt-0"
            : "flex justify-between items-center text-[10px] font-mono text-zinc-500 pt-2.5 border-t border-white/5"
        }>
          <div className="flex flex-col gap-0.5">
            <span className={viewMode === 'list' ? "text-zinc-400 font-bold" : ""}>
              {video.views.toLocaleString()} viewings
            </span>
            <span className="text-[9px] text-zinc-600">{video.uploadDate}</span>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Offline Download Button */}
            <button
              onClick={handleDownload}
              className="p-1.5 rounded-lg bg-white/[0.02] hover:bg-white/[0.08] border border-white/5 hover:border-white/10 transition-all cursor-pointer flex items-center justify-center gap-1 group/downloadbtn"
              title={isDownloaded ? "Delete Offline Copy" : "Download Offline"}
              style={isDownloaded ? { color: themeColor, borderColor: `${themeColor}40`, backgroundColor: `${themeColor}10` } : { color: '#a1a1aa' }}
              disabled={downloadProgress !== null}
              id={`download-btn-${video.id}`}
            >
              {downloadProgress !== null ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" style={{ color: themeColor }} />
                  <span className="text-[9px] font-bold font-mono text-yellow-400">{downloadProgress}%</span>
                </>
              ) : isDownloaded ? (
                <>
                  <Check className="w-3.5 h-3.5" style={{ color: themeColor }} />
                  <span className="text-[9px] font-bold tracking-tight uppercase px-0.5" style={{ color: themeColor }}>Saved</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5 group-hover/downloadbtn:translate-y-[1px] transition-transform" />
                  <span className="text-[9px] font-bold tracking-tight uppercase px-0.5">Offline</span>
                </>
              )}
            </button>

            {/* Watch Later Bookmark Button */}
            <motion.button
              onClick={(e) => {
                e.stopPropagation();
                toggleWatchLater(video.id);
                const isAdded = !isBookmarked;
                soundClack(isAdded ? 750 : 350);
                addToast(
                  isAdded 
                    ? `"${video.title}" saved to Watch Later!` 
                    : `Removed "${video.title}" from Watch Later.`,
                  isAdded ? 'success' : 'info'
                );
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              animate={isBookmarked ? { scale: [1, 1.15, 1], rotate: [0, -8, 8, 0] } : {}}
              transition={{ duration: 0.4 }}
              className="p-1.5 rounded-lg border transition-all cursor-pointer flex items-center justify-center gap-1 group/bookmarkactionbtn relative overflow-hidden"
              style={isBookmarked 
                ? { 
                    color: themeColor, 
                    borderColor: `${themeColor}40`, 
                    backgroundColor: `${themeColor}10`,
                    boxShadow: `0 0 12px ${themeColor}15`
                  } 
                : { 
                    color: '#a1a1aa',
                    borderColor: 'rgba(255, 255, 255, 0.05)',
                    backgroundColor: 'rgba(255, 255, 255, 0.02)'
                  }
              }
              title={isBookmarked ? "Remove from Watch Later" : "Save to Watch Later"}
              id={`bookmark-action-btn-${video.id}`}
            >
              <Bookmark 
                className="w-3.5 h-3.5 transition-all group-hover/bookmarkactionbtn:translate-y-[-0.5px]" 
                style={isBookmarked ? { fill: themeColor, color: themeColor } : undefined}
              />
              <span className="text-[9px] font-bold tracking-tight uppercase px-0.5">
                {isBookmarked ? "Saved" : "Later"}
              </span>
            </motion.button>

            {/* Share button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSharingVideo(video);
                soundClack(650);
              }}
              className="p-1.5 rounded-lg bg-white/[0.02] hover:bg-white/[0.08] border border-white/5 hover:border-white/10 transition-all text-zinc-400 hover:text-white cursor-pointer flex items-center justify-center gap-1 group/sharebtn"
              title="Share stream"
              id={`share-btn-${video.id}`}
            >
              <Share2 className="w-3.5 h-3.5 group-hover/sharebtn:scale-110 transition-transform" />
              <span className="text-[9px] font-bold tracking-tight uppercase px-0.5">Share</span>
            </button>

            {/* Edit Metadata Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setEditTitle(video.title);
                setEditDescription(video.description || '');
                setEditTags(video.tags ? video.tags.join(', ') : '');
                setShowEditModal(true);
                soundClack(600);
              }}
              className="p-1.5 rounded-lg bg-white/[0.02] hover:bg-white/[0.08] border border-white/5 hover:border-white/10 transition-all text-zinc-400 hover:text-white cursor-pointer flex items-center justify-center gap-1 group/editbtn"
              title="Edit Video Metadata"
              id={`edit-btn-${video.id}`}
            >
              <Edit className="w-3.5 h-3.5 group-hover/editbtn:scale-110 transition-transform" />
              <span className="text-[9px] font-bold tracking-tight uppercase px-0.5">Edit</span>
            </button>
          </div>
        </div>
      </div>

      {/* DYNAMIC HIGH-TECH FLOATING HUD TOOLTIP */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            transition={{ type: "spring", stiffness: 450, damping: 22 }}
            className="absolute z-50 pointer-events-none p-3.5 rounded-2xl bg-zinc-950/95 backdrop-blur-md border border-white/10 shadow-2xl overflow-hidden w-[220px]"
            style={{
              left: viewMode === 'list' ? Math.max(10, mousePos.x + 12) : Math.min(Math.max(mousePos.x + 12, 10), 170), // prevent overflow right/left
              top: viewMode === 'list' ? Math.max(10, mousePos.y + 12) : Math.min(Math.max(mousePos.y + 12, 10), 190), // prevent overflow top/bottom
              boxShadow: `0 10px 30px -5px rgba(0,0,0,0.85), 0 0 15px -3px ${themeColor}40`
            }}
            id={`hud-tooltip-${video.id}`}
          >
            {/* Ambient neon backdrop gradient glow */}
            <div 
              className="absolute -right-10 -top-10 w-24 h-24 rounded-full filter blur-xl opacity-20 pointer-events-none"
              style={{ backgroundColor: themeColor }}
            />

            {/* Corner Bracket decorations */}
            <div className="absolute top-2 left-2 w-1.5 h-1.5 border-t border-l opacity-40" style={{ borderColor: themeColor }} />
            <div className="absolute top-2 right-2 w-1.5 h-1.5 border-t border-r opacity-40" style={{ borderColor: themeColor }} />
            <div className="absolute bottom-2 left-2 w-1.5 h-1.5 border-b border-l opacity-40" style={{ borderColor: themeColor }} />
            <div className="absolute bottom-2 right-2 w-1.5 h-1.5 border-b border-r opacity-40" style={{ borderColor: themeColor }} />

            {/* Tooltip Content HUD */}
            <div className="space-y-2.5">
              {/* Badge Row */}
              <div className="flex items-center justify-between text-[8px] font-mono tracking-wider text-zinc-500 uppercase">
                <span className="flex items-center gap-1">
                  <Film className="w-3 h-3 text-zinc-400" />
                  Stream Spec
                </span>
                <span className="text-zinc-400 px-1 py-0.5 rounded bg-white/5 border border-white/5 font-bold">
                  {video.category}
                </span>
              </div>

              {/* Title display */}
              <div className="space-y-1">
                <h5 className="text-[11px] font-bold text-white tracking-tight line-clamp-2 leading-relaxed font-heading">
                  {video.title}
                </h5>
                <p className="text-[9px] text-zinc-400 font-medium">{video.channelName}</p>
              </div>

              {/* HUD Divider */}
              <div className="h-[1px] w-full bg-white/5 relative">
                <div className="absolute left-0 top-0 h-full w-1/3 animate-pulse" style={{ backgroundColor: themeColor }} />
              </div>

              {/* Specs Grid */}
              <div className="grid grid-cols-2 gap-2 text-[9px] font-mono">
                <div className="space-y-0.5 text-zinc-400">
                  <span className="text-zinc-600 block text-[8px] uppercase">Duration</span>
                  <div className="flex items-center gap-1 text-zinc-300">
                    <Clock className="w-3 h-3 text-zinc-500" />
                    <span className="font-bold">{video.duration}</span>
                  </div>
                </div>

                <div className="space-y-0.5 text-zinc-400">
                  <span className="text-zinc-600 block text-[8px] uppercase">Views</span>
                  <div className="flex items-center gap-1 text-zinc-300">
                    <Eye className="w-3 h-3 text-zinc-500" />
                    <span className="font-bold">{video.views}</span>
                  </div>
                </div>
              </div>

              {/* System status code */}
              <div className="pt-1 flex items-center justify-between text-[8px] font-mono text-zinc-500 border-t border-white/5">
                <span className="flex items-center gap-1 text-zinc-400 font-bold uppercase">
                  <span className="w-1 h-1 rounded-full animate-ping" style={{ backgroundColor: themeColor }} />
                  SYNC READY
                </span>
                <span>4K ULTRA</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* STYLIZED EDIT METADATA MODAL */}
      <AnimatePresence>
        {showEditModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              e.stopPropagation();
              setShowEditModal(false);
              soundClack(350);
            }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 cursor-default"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-zinc-950/90 border border-white/10 rounded-3xl w-full max-w-lg overflow-hidden relative shadow-2xl p-6 space-y-5 text-white glass-panel"
              style={{ 
                boxShadow: `0 20px 50px -10px rgba(0,0,0,0.95), 0 0 30px -5px ${themeColor}25`
              }}
            >
              <div className="absolute top-3 left-3 w-3 h-3 border-t-2 border-l-2 opacity-50" style={{ borderColor: themeColor }} />
              <div className="absolute top-3 right-3 w-3 h-3 border-t-2 border-r-2 opacity-50" style={{ borderColor: themeColor }} />
              <div className="absolute bottom-3 left-3 w-3 h-3 border-b-2 border-l-2 opacity-50" style={{ borderColor: themeColor }} />
              <div className="absolute bottom-3 right-3 w-3 h-3 border-b-2 border-r-2 opacity-50" style={{ borderColor: themeColor }} />

              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full animate-ping" style={{ backgroundColor: themeColor }} />
                  <h3 className="font-heading font-extrabold text-xs tracking-wider uppercase text-zinc-300">
                    EDIT VIDEO METADATA
                  </h3>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowEditModal(false);
                    soundClack(350);
                  }}
                  className="p-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 transition-all text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (!editTitle.trim()) {
                    addToast('Video title is required', 'warn');
                    return;
                  }
                  const parsedTags = editTags
                    .split(',')
                    .map(t => t.trim())
                    .filter(t => t.length > 0);
                  useStore.getState().updateVideoMetadata(video.id, editTitle, editDescription, parsedTags);
                  addToast('Video metadata updated successfully!', 'success');
                  setShowEditModal(false);
                  soundClack(820);
                }}
                className="space-y-4"
              >
                <div className="space-y-1.5 text-left">
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 font-bold">
                    VIDEO TITLE
                  </label>
                  <input
                    type="text"
                    required
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    placeholder="Enter cyberpunk title..."
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-xs outline-none focus:border-white/30 text-white font-medium transition-all"
                    style={{ caretColor: themeColor }}
                  />
                </div>

                <div className="space-y-1.5 text-left">
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 font-bold">
                    DESCRIPTION / TRANSMISSION NOTES
                  </label>
                  <textarea
                    rows={4}
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    placeholder="Enter raw system transmission logs..."
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-xs outline-none focus:border-white/30 text-white leading-relaxed font-sans transition-all resize-none"
                    style={{ caretColor: themeColor }}
                  />
                </div>

                <div className="space-y-1.5 text-left">
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 font-bold">
                    TAGS (COMMA SEPARATED)
                  </label>
                  <input
                    type="text"
                    value={editTags}
                    onChange={(e) => setEditTags(e.target.value)}
                    placeholder="e.g. cyber, neon, retro, futuristic"
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-xs outline-none focus:border-white/30 text-white font-medium transition-all"
                    style={{ caretColor: themeColor }}
                  />
                  <p className="text-[9px] text-zinc-500 font-mono mt-0.5">Separate tags with commas (e.g. synth, live, 4k)</p>
                </div>

                <div className="p-3 bg-black/30 rounded-2xl border border-white/5 flex items-center gap-3 text-left">
                  <div className="w-20 aspect-video rounded-lg overflow-hidden border border-white/5 shrink-0 bg-zinc-950">
                    <img src={video.thumbnailUrl} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="overflow-hidden min-w-0">
                    <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-tight">Active Node ID</p>
                    <p className="text-[11px] font-bold text-zinc-300 truncate font-mono">{video.id}</p>
                    <p className="text-[9px] text-zinc-600 truncate font-mono">{video.category} • {formatDuration(video.duration)}</p>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowEditModal(false);
                      soundClack(350);
                    }}
                    className="flex-1 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 text-xs font-bold text-zinc-300 hover:text-white transition-all cursor-pointer text-center"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl text-xs font-bold text-black transition-all hover:opacity-90 cursor-pointer text-center flex items-center justify-center gap-1.5"
                    style={{ backgroundColor: themeColor }}
                  >
                    💾 Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
