import React, { useState, useRef, useEffect } from 'react';
import { useStore } from '../store';
import { 
  Heart, 
  MessageSquare, 
  Share2, 
  Gift, 
  Disc, 
  VolumeX, 
  Volume2, 
  Flame, 
  ChevronDown, 
  X, 
  TrendingUp, 
  ThumbsDown,
  ThumbsUp,
  CornerDownRight,
  Navigation,
  Send,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Short } from '../types';

export default function Shorts() {
  const { shorts, themeColor, addLiveGift, coinsBalance, spendCoins, toggleSubscribe, subscribedChannels } = useStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [showComments, setShowComments] = useState(false);
  const [shortLikes, setShortLikes] = useState<Record<string, { count: number; active: boolean }>>({
    s1: { count: 142400, active: false },
    s2: { count: 89300, active: false },
    s3: { count: 215400, active: false }
  });
  
  // Custom double tap heart splash coordinates
  const [burstHearts, setBurstHearts] = useState<{ id: string; x: number; y: number }[]>([]);
  const [isSlowMo, setIsSlowMo] = useState(false);

  const activeShort = shorts[currentIndex];
  const videoRef = useRef<HTMLVideoElement>(null);
  const commentsEndRef = useRef<HTMLDivElement>(null);
  
  interface ShortsComment {
    id: string;
    author: string;
    avatar?: string;
    text: string;
    likes: number;
    liked?: boolean;
    dislikes: number;
    disliked?: boolean;
    hasHeart?: boolean;
    replies?: {
      id: string;
      author: string;
      text: string;
      likes: number;
      liked?: boolean;
    }[];
  }

  // Mock Comments state
  const [shortCommentsList, setShortCommentsList] = useState<Record<string, ShortsComment[]>>({
    s1: [
      { 
        id: "sc1", 
        author: "NeoGamer", 
        avatar: "https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&q=80&w=100",
        text: "I can watch these Tokyo neon loops all night. Incredible aesthetics!", 
        likes: 450, 
        liked: false,
        dislikes: 12,
        disliked: false,
        hasHeart: true,
        replies: [
          { id: "scr1", author: "LoopMaster", text: "Fully agree! The framerate is rock solid.", likes: 24 }
        ]
      },
      { 
        id: "sc2", 
        author: "ClipperZero", 
        avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=100",
        text: "The slow-mo render is outstanding.", 
        likes: 120,
        liked: false,
        dislikes: 2,
        disliked: false,
        hasHeart: false,
        replies: []
      }
    ],
    s2: [
      { 
        id: "sc3", 
        author: "CSSGod", 
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100",
        text: "Wait, what's that border-radius formula you used?", 
        likes: 890,
        liked: false,
        dislikes: 8,
        disliked: false,
        hasHeart: true,
        replies: [
          { id: "scr2", author: "@CSSGod", text: "It is using: border-radius: 60% 40% 30% 70% / 60% 30% 70% 40%", likes: 140 }
        ]
      },
      { 
        id: "sc4", 
        author: "DesignMage", 
        avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=100",
        text: "Outstanding glassmorphism tips! Thanks.", 
        likes: 304,
        liked: false,
        dislikes: 1,
        disliked: false,
        hasHeart: false,
        replies: []
      }
    ],
    s3: [
      { 
        id: "sc5", 
        author: "Sol_9", 
        avatar: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&q=80&w=100",
        text: "The scales of the universe always give me existential dread. Beautiful though.", 
        likes: 1240,
        liked: false,
        dislikes: 15,
        disliked: false,
        hasHeart: true,
        replies: []
      }
    ]
  });
  const [writingComment, setWritingComment] = useState('');
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  // Audio Cue sound
  const playPop = (freq: number) => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.15);
    } catch (e) {}
  };

  // Sync video source change & play/mute
  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.muted = isMuted;
      video.playbackRate = isSlowMo ? 0.5 : 1.0;
      video.load();
      video.play().catch(() => {});
    }
  }, [currentIndex, isSlowMo]);

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.muted = isMuted;
    }
  }, [isMuted]);

  // Handle keyboard event scroll
  useEffect(() => {
    const handleKeys = (e: KeyboardEvent) => {
      if (showComments || document.activeElement?.tagName === 'INPUT') return;
      if (e.code === 'ArrowDown') {
        e.preventDefault();
        nextShort();
      } else if (e.code === 'ArrowUp') {
        e.preventDefault();
        prevShort();
      } else if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener('keydown', handleKeys);
    return () => window.removeEventListener('keydown', handleKeys);
  }, [currentIndex, showComments]);

  // Mouse wheel snaps
  const lastScrollTime = useRef(0);
  const handleWheel = (e: React.WheelEvent) => {
    if (showComments) return;
    const now = Date.now();
    if (now - lastScrollTime.current < 800) return; // debounce scrolls
    
    if (e.deltaY > 50) {
      nextShort();
      lastScrollTime.current = now;
    } else if (e.deltaY < -50) {
      prevShort();
      lastScrollTime.current = now;
    }
  };

  const nextShort = () => {
    if (currentIndex < shorts.length - 1) {
      setCurrentIndex(prev => prev + 1);
      playPop(500);
    } else {
      // Loop back
      setCurrentIndex(0);
      playPop(400);
    }
  };

  const prevShort = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      playPop(600);
    }
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play();
      setIsPlaying(true);
      playPop(440);
    } else {
      video.pause();
      setIsPlaying(false);
      playPop(340);
    }
  };

  // Double tap heart splash trigger
  const handleDoubleTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const newId = `burst-${Date.now()}-${Math.random()}`;
    setBurstHearts(prev => [...prev, { id: newId, x, y }]);
    playPop(800);

    // Like active state trigger
    const currentId = activeShort.id;
    setShortLikes(prev => {
      const active = prev[currentId]?.active || false;
      const cnt = prev[currentId]?.count || 0;
      return {
        ...prev,
        [currentId]: {
          active: true,
          count: active ? cnt : cnt + 1
        }
      };
    });

    // Cleanup bursts
    setTimeout(() => {
      setBurstHearts(prev => prev.filter(b => b.id !== newId));
    }, 1000);
  };

  const toggleLikeActive = () => {
    const currentId = activeShort.id;
    setShortLikes(prev => {
      const active = prev[currentId]?.active || false;
      const count = prev[currentId]?.count || 0;
      return {
        ...prev,
        [currentId]: {
          active: !active,
          count: active ? count - 1 : count + 1
        }
      };
    });
    playPop(700);
  };

  // Gift sender
  const handleQuickCoinGift = () => {
    const coinsNeeded = 200;
    const success = spendCoins(coinsNeeded);
    if (!success) {
      alert(`⚠️ Insufficient points. You have ${coinsBalance} pts but quick gift requires 200 pts.`);
      return;
    }
    useStore.getState().addLiveGift({
      giftName: "Shorts Star",
      cost: coinsNeeded,
      sender: "You",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150",
      icon: "🌟",
      tier: 'medium'
    });
    playPop(880);
    alert("🪙 Sent 200 pt Quick Star to " + activeShort.channelName + "! Watch it float!");
  };

  // Comments submit
  const handlePostShortComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!writingComment.trim()) return;
    const currentId = activeShort.id;
    const newComment: ShortsComment = {
      id: `sc-new-${Date.now()}`,
      author: "You",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150",
      text: writingComment,
      likes: 0,
      liked: false,
      dislikes: 0,
      disliked: false,
      hasHeart: false,
      replies: []
    };
    setShortCommentsList(prev => ({
      ...prev,
      [currentId]: [newComment, ...(prev[currentId] || [])]
    }));
    setWritingComment('');
    playPop(620);
    setTimeout(() => {
      commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  // Toggle Thumbs Up (like) on a Shorts comment
  const toggleShortCommentLike = (commentId: string) => {
    const currentId = activeShort.id;
    setShortCommentsList(prev => {
      const currentComments = prev[currentId] || [];
      const updated = currentComments.map(c => {
        if (c.id === commentId) {
          const liked = !c.liked;
          const likesChange = liked ? 1 : -1;
          let dislikesChange = 0;
          let disliked = c.disliked;
          if (liked && c.disliked) {
            disliked = false;
            dislikesChange = -1;
          }
          return {
            ...c,
            liked,
            likes: Math.max(0, c.likes + likesChange),
            disliked,
            dislikes: Math.max(0, c.dislikes + dislikesChange)
          };
        }
        return c;
      });
      return { ...prev, [currentId]: updated };
    });
    playPop(600);
  };

  // Toggle Thumbs Down (dislike) on a Shorts comment
  const toggleShortCommentDislike = (commentId: string) => {
    const currentId = activeShort.id;
    setShortCommentsList(prev => {
      const currentComments = prev[currentId] || [];
      const updated = currentComments.map(c => {
        if (c.id === commentId) {
          const disliked = !c.disliked;
          const dislikesChange = disliked ? 1 : -1;
          let likesChange = 0;
          let liked = c.liked;
          if (disliked && c.liked) {
            liked = false;
            likesChange = -1;
          }
          return {
            ...c,
            disliked,
            dislikes: Math.max(0, c.dislikes + dislikesChange),
            liked,
            likes: Math.max(0, c.likes + likesChange)
          };
        }
        return c;
      });
      return { ...prev, [currentId]: updated };
    });
    playPop(480);
  };

  // Toggle Creator Heart on a Shorts comment
  const toggleShortCommentHeart = (commentId: string) => {
    const currentId = activeShort.id;
    setShortCommentsList(prev => {
      const currentComments = prev[currentId] || [];
      const updated = currentComments.map(c => {
        if (c.id === commentId) {
          return {
            ...c,
            hasHeart: !c.hasHeart
          };
        }
        return c;
      });
      return { ...prev, [currentId]: updated };
    });
    playPop(750);
  };

  // Post a nested reply to a comment
  const handlePostShortCommentReply = (commentId: string, text: string) => {
    if (!text.trim()) return;
    const currentId = activeShort.id;
    const newReply = {
      id: `scr-new-${Date.now()}`,
      author: "You",
      text: text,
      likes: 0,
      liked: false
    };

    setShortCommentsList(prev => {
      const currentComments = prev[currentId] || [];
      const updated = currentComments.map(c => {
        if (c.id === commentId) {
          return {
            ...c,
            replies: [...(c.replies || []), newReply]
          };
        }
        return c;
      });
      return { ...prev, [currentId]: updated };
    });

    setReplyText('');
    setActiveReplyId(null);
    playPop(640);
  };

  const isSubbed = subscribedChannels.includes(activeShort.channelName);

  return (
    <div 
      onWheel={handleWheel} 
      className="w-full h-[calc(100vh-5rem)] flex items-center justify-center relative bg-black rounded-2xl overflow-hidden"
    >
      
      {/* SHORTS VIDEO MAIN CONTAINER SHELL */}
      <div className="w-full max-w-[420px] h-full aspect-[9/16] bg-zinc-950 relative rounded-2xl overflow-hidden border border-white/5 flex flex-col justify-end">
        
        {/* NATIVE VIDEO SHADER EMBED */}
        <div 
          onClick={togglePlay}
          onDoubleClick={handleDoubleTap}
          onMouseDown={() => setIsSlowMo(true)}
          onMouseUp={() => setIsSlowMo(false)}
          onTouchStart={() => setIsSlowMo(true)}
          onTouchEnd={() => setIsSlowMo(false)}
          className="absolute inset-0 cursor-pointer overflow-hidden group select-none"
        >
          <video 
            ref={videoRef}
            src={activeShort.videoUrl} 
            loop 
            muted={isMuted}
            playsInline
            className="w-full h-full object-cover relative z-10"
          />

          {/* DUST EFFECT OVERLAYS */}
          <div className="absolute inset-x-0 bottom-0 top-1/2 bg-gradient-to-t from-black/90 via-black/40 to-transparent z-20 pointer-events-none" />
          
          {/* Pause overlay Indicator */}
          {!isPlaying && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/30 z-20 pointer-events-none">
              <div className="w-16 h-16 rounded-full bg-black/60 border border-white/10 flex items-center justify-center">
                <ChevronDown className="w-8 h-8 text-white rotate-90 ml-1.5" />
              </div>
            </div>
          )}

          {/* Slow Motion indicator */}
          {isSlowMo && (
            <div className="absolute top-16 left-4 bg-red-500/80 border border-red-500 px-2 py-0.5 rounded-full font-sans text-[9px] font-bold text-white z-30 tracking-widest uppercase animate-pulse">
              Slow Motion 0.5x Active
            </div>
          )}

          {/* DOUBLE TAP SPARK HEARTS LAYER */}
          {burstHearts.map((b) => (
            <motion.div
              key={b.id}
              initial={{ scale: 0.2, opacity: 1, rotate: -20 }}
              animate={{ scale: [1, 1.8], opacity: [1, 0], rotate: 20 }}
              transition={{ duration: 0.7 }}
              className="absolute z-30 pointer-events-none select-none text-red-500 text-5xl filter drop-shadow-[0_0_10px_#ef4444]"
              style={{ left: b.x - 24, top: b.y - 24 }}
            >
              ❤️
            </motion.div>
          ))}
        </div>

        {/* THIN PROGRESS RUNNER TIMELINE */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-zinc-900 z-35">
          <motion.div 
            className="h-full" 
            style={{ backgroundColor: themeColor }}
            animate={{ width: isPlaying ? '100%' : '0%' }}
            transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
          />
        </div>

        {/* RIGHT HAND SIDE FLOATING ACTIONS PANEL */}
        <div className="absolute right-3.5 bottom-24 flex flex-col items-center gap-4.5 z-30">
          
          {/* Channel avatar profile + subscription follow ring */}
          <div className="relative flex flex-col items-center select-none">
            <div className={`w-11 h-11 rounded-full p-0.5 border-2 transition-all ${isSubbed ? 'border-zinc-500' : ''}`} style={{ borderColor: !isSubbed ? themeColor : undefined }}>
              <img src={activeShort.channelAvatar} alt="" className="w-full h-full object-cover rounded-full" />
            </div>
            
            <button 
              onClick={(e) => { e.stopPropagation(); toggleSubscribe(activeShort.channelName); playPop(650); }}
              className="absolute -bottom-1.5 bg-rose-500 text-white rounded-full w-4.5 h-4.5 flex items-center justify-center text-xs font-bold leading-none cursor-pointer hover:scale-110 active:scale-95 transition-all"
              style={{ backgroundColor: isSubbed ? '#52525b' : themeColor }}
            >
              {isSubbed ? '✓' : '+'}
            </button>
          </div>

          {/* Like Heart button & counter */}
          <button 
            onClick={(e) => { e.stopPropagation(); toggleLikeActive(); }}
            className="flex flex-col items-center text-zinc-300 hover:text-white transition-all cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-full bg-black/60 border border-white/5 flex items-center justify-center mb-0.5 group-hover:scale-110 duration-150">
              <Heart 
                className={`w-5 h-5 ${shortLikes[activeShort.id]?.active ? 'text-red-500 fill-red-500' : 'text-zinc-300'}`} 
                style={{ color: shortLikes[activeShort.id]?.active ? '#ef4444' : undefined }}
              />
            </div>
            <span className="text-[10px] font-mono leading-none">{(shortLikes[activeShort.id]?.count || 0).toLocaleString()}</span>
          </button>

          {/* Comment Drawer toggler */}
          <button 
            onClick={(e) => { e.stopPropagation(); setShowComments(true); playPop(540); }}
            className="flex flex-col items-center text-zinc-300 hover:text-white transition-all cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-full bg-black/60 border border-white/5 flex items-center justify-center mb-0.5 group-hover:scale-110 duration-150">
              <MessageSquare className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-mono leading-none">{(shortCommentsList[activeShort.id]?.length || 0)}</span>
          </button>

          {/* Share button */}
          <button 
            onClick={(e) => { 
              e.stopPropagation(); 
              playPop(520);
              if (navigator.share) {
                navigator.share({
                  title: activeShort.description,
                  text: `Check out @${activeShort.channelName}'s video on Utube Media!`,
                  url: window.location.href
                }).catch(() => {});
              } else {
                navigator.clipboard.writeText(window.location.href);
                useStore.getState().addToast("Short link copied to clipboard!", "success");
              }
            }}
            className="flex flex-col items-center text-zinc-300 hover:text-white transition-all cursor-pointer group"
            title="Share Short"
          >
            <div className="w-10 h-10 rounded-full bg-black/60 border border-white/5 flex items-center justify-center mb-0.5 group-hover:scale-110 duration-150">
              <Share2 className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-mono leading-none">Share</span>
          </button>

          {/* Sound Mute widget */}
          <button 
            onClick={(e) => { e.stopPropagation(); setIsMuted(!isMuted); playPop(585); }}
            className="flex flex-col items-center text-zinc-300 hover:text-white transition-all cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-full bg-black/60 border border-white/5 flex items-center justify-center">
              {isMuted ? <VolumeX className="w-4 h-4 text-red-500" /> : <Volume2 className="w-4 h-4" />}
            </div>
          </button>

          {/* Real-time 200 coin star gifting launcher */}
          <button 
            onClick={(e) => { e.stopPropagation(); handleQuickCoinGift(); }}
            className="flex flex-col items-center text-zinc-300 hover:text-white transition-all cursor-pointer group"
            title="Send Quick 200 Coins gift"
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-yellow-500 to-rose-500 flex items-center justify-center animate-pulse duration-500">
              <Gift className="w-4 h-4 text-white" />
            </div>
            <span className="text-[9px] font-mono text-yellow-500 leading-none mt-1">200 pts</span>
          </button>

        </div>

        {/* BOTTOM METADATA OVERLAY LAYERS */}
        <div className="absolute left-4 bottom-4 right-16 z-30 pointer-events-none text-white space-y-2 select-none">
          
          <div className="flex items-center gap-2 pointer-events-auto">
            <span className="text-xs font-bold font-heading">@{activeShort.channelName}</span>
            <button 
              onClick={() => toggleSubscribe(activeShort.channelName)} 
              className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-white/20 bg-white/10 hover:bg-white/20 transition-all cursor-pointer"
            >
              {isSubbed ? 'Subscribed' : 'Follow'}
            </button>
          </div>

          <p className="text-[11px] leading-relaxed text-zinc-200 line-clamp-2">
            {activeShort.description}
          </p>

          <div className="flex flex-wrap gap-1">
            {activeShort.hashtags?.map((tag) => (
              <span key={tag} className="text-[10px] font-mono text-cyan-400">#{tag}</span>
            ))}
          </div>

          {/* Audios disc rotation simulation */}
          <div className="flex items-center gap-2 pt-1">
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 4, ease: 'linear' }}
              className="w-5 h-5 rounded-full border border-white/20 flex items-center justify-center bg-black flex-shrink-0"
            >
              <Disc className="w-3.5 h-3.5 text-zinc-400" />
            </motion.div>
            <span className="text-[10px] text-zinc-400 truncate max-w-[140px]">{activeShort.songTitle}</span>
          </div>

        </div>

        {/* SPRING SLIDE UP COMMENTS INTERACTIVE DRAWER */}
        <AnimatePresence>
          {showComments && (
            <motion.div 
              id="short-comments-drawer"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 22, stiffness: 180 }}
              className="absolute inset-x-0 bottom-0 h-2/3 bg-zinc-950/95 backdrop-blur-xl border-t border-white/10 rounded-t-2xl z-40 p-4 flex flex-col"
            >
              <div className="flex justify-between items-center pb-2.5 border-b border-white/5 mb-3">
                <span className="text-xs font-heading font-medium tracking-wide text-zinc-300">
                  COMMENTS ({(shortCommentsList[activeShort.id]?.length || 0)})
                </span>
                <button 
                  onClick={() => setShowComments(false)}
                  className="p-1.5 rounded-full hover:bg-white/10 text-zinc-400 hover:text-white transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Comments stack lists */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {shortCommentsList[activeShort.id]?.map((sc) => (
                  <div key={sc.id} className="p-3 rounded-2xl bg-zinc-900/60 border border-white/5 space-y-2.5">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-lg bg-zinc-800 overflow-hidden border border-white/10">
                          <img 
                            src={sc.avatar || `https://api.dicebear.com/7.x/identicon/svg?seed=${sc.author}`} 
                            alt="" 
                            className="w-full h-full object-cover" 
                          />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[10px] font-bold text-zinc-200">{sc.author}</span>
                          <span className="text-[8px] text-zinc-500 font-mono">Just now</span>
                        </div>
                      </div>

                      {/* Creator Heart Status Badge */}
                      {sc.hasHeart && (
                        <div className="flex items-center gap-1 bg-pink-500/10 border border-pink-500/20 px-1.5 py-0.5 rounded-full text-[8px] text-pink-400 font-mono font-bold">
                          <Heart className="w-2.5 h-2.5 fill-pink-500 text-pink-500 animate-pulse" />
                          <span>Hearted by Creator</span>
                        </div>
                      )}
                    </div>

                    {/* Comment text */}
                    <p className="text-xs text-zinc-300 leading-relaxed pl-1">
                      {sc.text}
                    </p>

                    {/* Interactive Actions row */}
                    <div className="flex items-center gap-4 text-[10px] text-zinc-500 pt-1.5 border-t border-white/[0.03] select-none pl-1">
                      {/* Thumbs up */}
                      <button 
                        onClick={() => toggleShortCommentLike(sc.id)}
                        className={`flex items-center gap-1 transition-colors cursor-pointer ${sc.liked ? 'text-cyan-400 font-bold' : 'hover:text-zinc-300'}`}
                      >
                        <ThumbsUp className={`w-3.5 h-3.5 ${sc.liked ? 'fill-cyan-400 text-cyan-400' : ''}`} />
                        <span>{sc.likes}</span>
                      </button>

                      {/* Thumbs down */}
                      <button 
                        onClick={() => toggleShortCommentDislike(sc.id)}
                        className={`flex items-center gap-1 transition-colors cursor-pointer ${sc.disliked ? 'text-rose-500 font-bold' : 'hover:text-zinc-300'}`}
                      >
                        <ThumbsDown className={`w-3.5 h-3.5 ${sc.disliked ? 'fill-rose-500 text-rose-500' : ''}`} />
                        <span>{sc.dislikes || 0}</span>
                      </button>

                      {/* Creator Heart Toggle (Simulates Creator action) */}
                      <button 
                        onClick={() => toggleShortCommentHeart(sc.id)}
                        className={`flex items-center gap-1 transition-colors cursor-pointer ${sc.hasHeart ? 'text-pink-500 font-bold' : 'hover:text-zinc-300'}`}
                        title="Simulate Creator Heart"
                      >
                        <Heart className={`w-3.5 h-3.5 ${sc.hasHeart ? 'fill-pink-500 text-pink-500' : ''}`} />
                        <span>Heart</span>
                      </button>

                      {/* Reply button */}
                      <button 
                        onClick={() => {
                          setActiveReplyId(activeReplyId === sc.id ? null : sc.id);
                          setReplyText('');
                        }}
                        className={`font-semibold cursor-pointer transition-colors ${activeReplyId === sc.id ? 'text-white' : 'hover:text-zinc-300'}`}
                      >
                        Reply
                      </button>
                    </div>

                    {/* INLINE NESTED REPLY INPUT FORM */}
                    {activeReplyId === sc.id && (
                      <form 
                        onSubmit={(e) => {
                          e.preventDefault();
                          handlePostShortCommentReply(sc.id, replyText);
                        }}
                        className="flex gap-1.5 pt-1.5 border-t border-white/[0.03]"
                      >
                        <input 
                          type="text"
                          required
                          placeholder={`Replying to @${sc.author}...`}
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          className="flex-1 bg-zinc-950 border border-white/5 rounded-lg px-2.5 py-1 text-[11px] text-white outline-none focus:border-white/15 font-sans"
                        />
                        <button 
                          type="submit" 
                          className="px-2.5 py-1 rounded-lg text-black text-[10px] font-bold hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center gap-1 shrink-0"
                          style={{ backgroundColor: themeColor }}
                        >
                          <Send className="w-2.5 h-2.5" />
                          <span>Send</span>
                        </button>
                      </form>
                    )}

                    {/* NESTED REPLIES STACK LIST */}
                    {sc.replies && sc.replies.length > 0 && (
                      <div className="space-y-2 mt-2 pt-2 border-t border-white/[0.03] pl-2.5">
                        {sc.replies.map((reply) => (
                          <div key={reply.id} className="p-2 rounded-xl bg-zinc-950/80 border border-white/[0.02] flex items-start gap-2">
                            <CornerDownRight className="w-3.5 h-3.5 text-zinc-600 shrink-0 mt-0.5" />
                            <div className="flex-1 overflow-hidden space-y-1">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] font-bold text-zinc-300">@{reply.author}</span>
                                <span className="text-[8px] text-zinc-600 font-mono">reply</span>
                              </div>
                              <p className="text-xs text-zinc-400 font-sans leading-relaxed">
                                {reply.text}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Input for writing bottom comment */}
              <form onSubmit={handlePostShortComment} className="mt-2.5 pt-2 border-t border-white/5 flex gap-2">
                <input 
                  type="text"
                  required
                  placeholder="Type comment in sandbox..."
                  value={writingComment}
                  onChange={(e) => setWritingComment(e.target.value)}
                  className="flex-1 bg-zinc-900 border border-white/5 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-white/20 transition-all font-sans"
                />
                <button type="submit" className="p-2 rounded-xl bg-emerald-500 text-black font-semibold hover:bg-emerald-400 transition-all cursor-pointer">
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>

            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
