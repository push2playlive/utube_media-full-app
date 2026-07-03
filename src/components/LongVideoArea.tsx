import React, { useState } from 'react';
import { useVideoStore } from '../videoStore';
import { Heart, Share2, Eye, Calendar, Tag, ChevronDown, ChevronUp, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';

export const LongVideoArea: React.FC = () => {
  const { 
    rooms, 
    activeRoomId, 
    likedVideos, 
    subbedChannels, 
    toggleLike, 
    toggleSub, 
    showToast 
  } = useVideoStore();

  const [descExpanded, setDescExpanded] = useState(false);

  const activeRoom = rooms.find(r => r.id === activeRoomId);
  if (!activeRoom || activeRoom.type !== 'long') return null;

  const isLiked = likedVideos.has(activeRoom.id);
  const isSubbed = subbedChannels.has(activeRoom.author.name);

  // Parse standard YouTube URL or embed ID
  const embedUrl = `https://www.youtube.com/embed/${activeRoom.youtubeId}?autoplay=1&mute=1&playlist=${activeRoom.youtubeId}&loop=1&enablejsapi=1`;

  const handleShare = () => {
    const shareLink = `https://youtu.be/${activeRoom.youtubeId}`;
    navigator.clipboard.writeText(shareLink).then(() => {
      showToast('Video link copied to clipboard! 🔗', 'success');
    }).catch(() => {
      showToast('Could not copy link.', 'error');
    });
  };

  return (
    <div className="flex-1 flex flex-col gap-5 p-6 overflow-y-auto scrollbar-thin select-none bg-[#121212]">
      {/* Video Player */}
      <div className="w-full aspect-video rounded-2xl overflow-hidden border border-slate-800 shadow-2xl relative bg-black group">
        <iframe
          src={embedUrl}
          title={activeRoom.title}
          className="w-full h-full border-0 absolute inset-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
        
        {/* Floating live badge */}
        <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-600 border border-red-500 shadow-lg select-none">
          <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
          <span className="text-[10px] font-mono text-white font-extrabold tracking-wider uppercase">Live Sync</span>
        </div>
        
        {/* Watching Counter */}
        <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/75 border border-slate-800 backdrop-blur-md shadow-lg select-none">
          <Eye className="w-3.5 h-3.5 text-[#F2A902]" />
          <span className="text-[10px] font-mono text-slate-200 font-bold">
            {activeRoom.liveViewers} Watching
          </span>
        </div>
      </div>

      {/* Video Details */}
      <div className="flex flex-col gap-4">
        <h1 className="text-xl font-bold font-sans tracking-tight text-white line-clamp-2 leading-snug">
          {activeRoom.title}
        </h1>

        {/* Action bar & Author row */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-900">
          <div className="flex items-center gap-3">
            <img 
              src={activeRoom.author.avatar} 
              alt={activeRoom.author.name} 
              className="w-11 h-11 rounded-full object-cover border border-slate-800"
            />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-sans font-bold text-sm text-white">{activeRoom.author.name}</span>
                {activeRoom.author.verified && (
                  <CheckCircle className="w-4 h-4 text-[#F2A902] fill-black" title="Verified Creator" />
                )}
              </div>
              <span className="text-xs text-slate-500">{activeRoom.author.subscribers} subscribers</span>
            </div>

            {/* Subscribe action button */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => toggleSub(activeRoom.author.name)}
              className={`ml-3 px-4 py-1.5 rounded-full text-xs font-bold font-sans tracking-wide transition-all duration-300 ${
                isSubbed 
                  ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' 
                  : 'bg-gradient-to-r from-[#E66D0B] to-[#EC8B06] text-black hover:from-[#EC8B06] hover:to-[#F2A902] hover:shadow-lg hover:shadow-[#E66D0B]/25'
              }`}
            >
              {isSubbed ? 'Subscribed ✓' : 'Subscribe'}
            </motion.button>
          </div>

          {/* Social Stats Action Row */}
          <div className="flex items-center gap-2">
            {/* Like count button */}
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => toggleLike(activeRoom.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-bold font-sans tracking-wide transition-all ${
                isLiked 
                  ? 'bg-[#E66D0B]/10 border-[#EC8B06]/40 text-[#F2A902] shadow-md shadow-[#E66D0B]/5' 
                  : 'bg-[#191919] border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800/80'
              }`}
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-[#EC8B06] text-none' : ''}`} />
              <span>{activeRoom.likes.toLocaleString()}</span>
            </motion.button>

            {/* Share button */}
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={handleShare}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#191919] border border-slate-800 text-xs font-bold font-sans tracking-wide text-slate-300 hover:text-white hover:bg-slate-800/80 transition-all"
            >
              <Share2 className="w-4 h-4 text-[#F2A902]" />
              <span>Share</span>
            </motion.button>
          </div>
        </div>

        {/* Collapsible Metadata & Description Panel */}
        <div 
          onClick={() => setDescExpanded(!descExpanded)}
          className="p-4 rounded-2xl bg-[#191919] border border-slate-900/60 hover:border-slate-800 transition-colors duration-300 cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono pb-2 select-none border-b border-slate-900/40">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-[#EC8B06]" />
                {activeRoom.views} Views
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#EC8B06]" />
                {activeRoom.date}
              </span>
            </div>
            <div className="flex items-center gap-1 font-sans text-slate-500 font-semibold text-[11px] uppercase tracking-wider">
              {descExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </div>
          </div>

          <div className="mt-3">
            <p className={`text-xs text-slate-300 leading-relaxed font-sans ${descExpanded ? '' : 'line-clamp-2'}`}>
              {activeRoom.description}
            </p>
            
            {descExpanded && (
              <div className="flex flex-col gap-3 mt-4 pt-3 border-t border-slate-900/40">
                {/* Tags list */}
                <div className="flex flex-wrap gap-1.5">
                  {activeRoom.tags.map((tag) => (
                    <span 
                      key={tag} 
                      className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#121212] border border-slate-800/80 text-slate-400 flex items-center gap-1"
                    >
                      <Tag className="w-2.5 h-2.5 text-[#EC8B06]" />
                      #{tag}
                    </span>
                  ))}
                </div>
                <div className="text-[10px] text-slate-500 font-mono">
                  Room Category: <span className="text-[#F2A902]">{activeRoom.category}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
