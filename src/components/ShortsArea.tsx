import React, { useState, useRef } from 'react';
import { useVideoStore } from '../videoStore';
import { Heart, MessageSquare, Share2, Music, ChevronUp, ChevronDown, CheckCircle, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { FloatingHearts } from './FloatingHearts';

export const ShortsArea: React.FC = () => {
  const { 
    rooms, 
    activeRoomId, 
    likedVideos, 
    subbedChannels, 
    setActiveRoom, 
    toggleLike, 
    toggleSub, 
    showToast,
    chatHistory
  } = useVideoStore();

  const [heartTrigger, setHeartTrigger] = useState(0);
  const [clickCoord, setClickCoord] = useState<{ x: number; y: number } | null>(null);
  const [commentDrawerOpen, setCommentDrawerOpen] = useState(false);
  const lastTapRef = useRef<number>(0);

  // Filter out shorts only
  const shorts = rooms.filter(r => r.type === 'short');
  const activeIndex = shorts.findIndex(s => s.id === activeRoomId);
  const activeRoom = shorts[activeIndex];

  if (!activeRoom) return null;

  const isLiked = likedVideos.has(activeRoom.id);
  const isSubbed = subbedChannels.has(activeRoom.author.name);

  // Parse embed
  const embedUrl = `https://www.youtube.com/embed/${activeRoom.youtubeId}?autoplay=1&mute=1&playlist=${activeRoom.youtubeId}&loop=1&enablejsapi=1&controls=0`;

  // Navigate between shorts
  const handleNext = () => {
    if (activeIndex < shorts.length - 1) {
      setActiveRoom(shorts[activeIndex + 1].id);
      setCommentDrawerOpen(false);
    } else {
      showToast("You've caught up with all shorts! 🍿", 'info');
    }
  };

  const handlePrev = () => {
    if (activeIndex > 0) {
      setActiveRoom(shorts[activeIndex - 1].id);
      setCommentDrawerOpen(false);
    }
  };

  // Handle double tap inside overlay
  const handleVideoTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const now = Date.now();
    const DOUBLE_PRESS_DELAY = 300;
    
    if (now - lastTapRef.current < DOUBLE_PRESS_DELAY) {
      // Double tap detected!
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      setClickCoord({ x, y });
      setHeartTrigger(prev => prev + 1);
      
      if (!isLiked) {
        toggleLike(activeRoom.id);
        showToast("Hearted Short! ❤️", 'success');
      }
    }
    lastTapRef.current = now;
  };

  const handleShare = () => {
    const shareLink = `https://youtube.com/shorts/${activeRoom.youtubeId}`;
    navigator.clipboard.writeText(shareLink).then(() => {
      showToast('Copied Short link to clipboard! 🍿', 'success');
    }).catch(() => {
      showToast('Could not copy link.', 'error');
    });
  };

  const activeComments = chatHistory[activeRoom.id] || [];

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 relative overflow-hidden select-none bg-[#121212]">
      {/* Short Card Stage */}
      <div className="relative w-[340px] h-[580px] rounded-3xl overflow-hidden border border-slate-800 shadow-[0_0_50px_rgba(0,0,0,0.8)] bg-black flex flex-col">
        {/* Double click heart target area overlay */}
        <div 
          onClick={handleVideoTap}
          className="absolute inset-0 z-20 cursor-pointer"
        />

        {/* YouTube IFrame Embed */}
        <div className="flex-1 w-full relative">
          <iframe
            src={embedUrl}
            title={activeRoom.title}
            className="w-full h-full border-0 absolute inset-0 pointer-events-none scale-105"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>

        {/* Custom floating heart generator */}
        <FloatingHearts triggerCount={heartTrigger} clickCoordinates={clickCoord} />

        {/* Right side floating controls overlay */}
        <div className="absolute right-3 bottom-24 z-30 flex flex-col items-center gap-5">
          {/* Author Channel Circle */}
          <div className="relative">
            <img 
              src={activeRoom.author.avatar} 
              alt={activeRoom.author.name} 
              className="w-11 h-11 rounded-full border-2 border-[#E66D0B] object-cover bg-slate-900"
            />
            <motion.button
              whileTap={{ scale: 0.8 }}
              onClick={() => toggleSub(activeRoom.author.name)}
              className={`absolute -bottom-1 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full flex items-center justify-center text-white text-[10px] font-bold ${
                isSubbed ? 'bg-slate-700' : 'bg-red-500'
              }`}
            >
              {isSubbed ? '✓' : '+'}
            </motion.button>
          </div>

          {/* Like Heart Button */}
          <div className="flex flex-col items-center">
            <motion.button
              whileTap={{ scale: 0.8 }}
              onClick={() => toggleLike(activeRoom.id)}
              className={`p-3 rounded-full border shadow-xl backdrop-blur-md transition-all ${
                isLiked 
                  ? 'bg-[#E66D0B] border-[#EC8B06] text-black' 
                  : 'bg-black/60 border-slate-800 text-white hover:text-[#F2A902]'
              }`}
            >
              <Heart className={`w-5 h-5 ${isLiked ? 'fill-black' : ''}`} />
            </motion.button>
            <span className="text-[10px] font-mono text-slate-300 mt-1 font-extrabold select-none shadow-sm">
              {activeRoom.likes.toLocaleString()}
            </span>
          </div>

          {/* Comment Bubble Drawer Trigger */}
          <div className="flex flex-col items-center">
            <motion.button
              whileTap={{ scale: 0.8 }}
              onClick={() => setCommentDrawerOpen(true)}
              className="p-3 rounded-full bg-black/60 border border-slate-800 text-white hover:text-[#F2A902] shadow-xl backdrop-blur-md"
            >
              <MessageSquare className="w-5 h-5" />
            </motion.button>
            <span className="text-[10px] font-mono text-slate-300 mt-1 font-extrabold select-none">
              {activeComments.length}
            </span>
          </div>

          {/* Share Button */}
          <div className="flex flex-col items-center">
            <motion.button
              whileTap={{ scale: 0.8 }}
              onClick={handleShare}
              className="p-3 rounded-full bg-black/60 border border-slate-800 text-white hover:text-[#F2A902] shadow-xl backdrop-blur-md"
            >
              <Share2 className="w-5 h-5" />
            </motion.button>
            <span className="text-[10px] font-mono text-slate-400 mt-0.5">Share</span>
          </div>
        </div>

        {/* Bottom details panel overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 via-black/45 to-transparent z-25 pointer-events-none flex flex-col gap-2">
          {/* Channel Name */}
          <div className="flex items-center gap-1.5 pointer-events-auto">
            <span className="text-white font-bold text-sm tracking-wide font-sans hover:underline cursor-pointer">
              @{activeRoom.author.name}
            </span>
            {activeRoom.author.verified && (
              <CheckCircle className="w-3.5 h-3.5 text-[#F2A902] fill-black" />
            )}
          </div>

          {/* Short Title */}
          <p className="text-white text-xs font-sans font-medium line-clamp-2 leading-relaxed">
            {activeRoom.title}
          </p>

          {/* Audio track ticker loop */}
          <div className="flex items-center gap-1.5 text-[10px] text-slate-300 font-mono mt-1 font-semibold">
            <Music className="w-3 h-3 text-[#EC8B06] animate-spin-slow" />
            <div className="overflow-hidden relative w-36 h-3.5">
              <span className="absolute animate-marquee whitespace-nowrap">
                Original Audio - {activeRoom.author.name}
              </span>
            </div>
          </div>
        </div>

        {/* Embedded sliding comment drawer on active room */}
        <AnimatePresence>
          {commentDrawerOpen && (
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute inset-0 bg-[#121212] z-40 border-t border-slate-800 flex flex-col rounded-t-3xl overflow-hidden"
            >
              <div className="px-4 py-3 border-b border-slate-900 bg-[#191919] flex items-center justify-between shrink-0">
                <span className="text-xs font-bold text-white font-sans flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-[#EC8B06]" />
                  Stream Comments ({activeComments.length})
                </span>
                <button 
                  onClick={() => setCommentDrawerOpen(false)}
                  className="text-slate-500 hover:text-white text-xs font-mono font-bold"
                >
                  Close ✕
                </button>
              </div>

              {/* Chat messages */}
              <div className="flex-1 p-3 overflow-y-auto scrollbar-thin flex flex-col gap-3.5 bg-[#121212]">
                {activeComments.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-slate-600 text-xs font-sans">
                    Chat room loading...
                  </div>
                ) : (
                  activeComments.map((msg) => (
                    <div key={msg.id} className="flex gap-2 text-xs">
                      <span className="text-sm shrink-0">{msg.sender.avatar}</span>
                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-slate-300 truncate">{msg.sender.name}</span>
                          <span className="text-[8px] font-mono text-slate-600">{msg.timestamp}</span>
                        </div>
                        <p className="text-slate-400 mt-0.5 break-words select-text">
                          {msg.content}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Up / Down navigation desk helper arrows */}
      <div className="absolute right-12 flex flex-col gap-2 z-30">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={handlePrev}
          disabled={activeIndex === 0}
          className={`p-3.5 rounded-full border shadow-xl flex items-center justify-center ${
            activeIndex === 0 
              ? 'bg-slate-900/45 border-slate-950 text-slate-700 cursor-not-allowed' 
              : 'bg-[#191919] border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <ChevronUp className="w-5 h-5" />
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={handleNext}
          disabled={activeIndex === shorts.length - 1}
          className={`p-3.5 rounded-full border shadow-xl flex items-center justify-center ${
            activeIndex === shorts.length - 1 
              ? 'bg-slate-900/45 border-slate-950 text-slate-700 cursor-not-allowed' 
              : 'bg-[#191919] border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <ChevronDown className="w-5 h-5" />
        </motion.button>
      </div>
    </div>
  );
};
