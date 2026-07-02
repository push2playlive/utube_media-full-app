import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../store';
import { 
  Tv, 
  Users, 
  MessageCircle, 
  Shield, 
  Sparkles, 
  Activity, 
  Flame, 
  Heart, 
  Send,
  HelpCircle,
  TrendingUp,
  X,
  Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { LiveGift, ChatMessage } from '../types';

export default function LiveStream() {
  const { 
    liveViewers, 
    liveEarnings, 
    liveChat, 
    addChatMessage, 
    addLiveGift, 
    spendCoins, 
    coinsBalance, 
    themeColor,
    simulateLiveMetrics 
  } = useStore();

  const [chatInput, setChatInput] = useState('');
  const [activeScene, setActiveScene] = useState<'camera' | 'screen' | 'overlay'>('camera');
  const [streamHealth, setStreamHealth] = useState('Excellent');
  const [isDashMode, setIsDashMode] = useState(false); // streamer dashboard toggler
  
  // Simulated streaming trigger countdown state
  const [isCounting, setIsCounting] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [isStreamingOnline, setIsStreamingOnline] = useState(true);

  const listEndRef = useRef<HTMLDivElement>(null);

  // Fluctuations viewer simulator
  useEffect(() => {
    const timer = setInterval(() => {
      simulateLiveMetrics();
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  // Generate mock chat entries automatically
  useEffect(() => {
    const randomUserHandles = ["GalacticExplorer", "PixelPainter", "SynthWiz", "LovelaceCode", "CyberScribe", "AuraSound"];
    const randomMsgs = [
      "No lag in 1080p, this compression is flawless!",
      "Just sent some dynamic points to keep the audio stream up",
      "Which scene switcher is active right now?",
      "Greetings from the decentralized home lab network!",
      "The reactive filters on this app look incredibly sleek.",
      "The PWA install took literally half a second!"
    ];

    const messageTimer = setInterval(() => {
      if (!isStreamingOnline) return;
      const handle = randomUserHandles[Math.floor(Math.random() * randomUserHandles.length)];
      const text = randomMsgs[Math.floor(Math.random() * randomMsgs.length)];
      
      addChatMessage({
        id: `chat-${Date.now()}`,
        sender: handle,
        avatar: `https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=100`,
        message: text,
        isModerator: Math.random() > 0.8
      });
    }, 5500);

    return () => clearInterval(messageTimer);
  }, [isStreamingOnline]);

  // Scroll chat down
  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [liveChat]);

  // Handle go live sequence
  const startGoLiveCountdown = () => {
    setIsCounting(true);
    setIsStreamingOnline(false);
    setCountdown(3);
    
    const countInterval = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(countInterval);
          setIsCounting(false);
          setIsStreamingOnline(true);
          useStore.getState().addNotification({
            type: 'live',
            title: 'Your stream is live!',
            description: 'Sector 7 live transmission is now broadcoasting to users.',
            timeAgo: 'Just now'
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSendChatInput = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    
    addChatMessage({
      id: `chat-usr-${Date.now()}`,
      sender: "You (Host)",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150",
      message: chatInput,
      isCreator: true
    });
    setChatInput('');
  };

  // Quick gift submit
  const sendFastGift = (giftName: string, icon: string, cost: number) => {
    const success = spendCoins(cost);
    if (!success) {
      alert(`⚠️ Budget deficit. Sending this gift requires ${cost} pts.`);
      return;
    }
    
    addLiveGift({
      giftName,
      cost,
      sender: "You",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150",
      icon,
      tier: cost >= 500 ? 'large' : 'medium'
    });
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 text-white">
      
      {/* HEADER SECTION TRIGGER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-heading font-bold text-xl tracking-tight flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_10px_#ef4444] animate-heart-pulse"></span>
            LO-FI STATION 24/7 Simulator Stream
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">Real-time Socket.io chat updates and dynamic on-screen gifts.</p>
        </div>

        {/* Dashboard switcher */}
        <div className="flex gap-2.5">
          <button 
            onClick={() => setIsDashMode(!isDashMode)} 
            className="px-4.5 py-1.5 rounded-xl border border-white/10 text-xs font-semibold hover:bg-white/5 active:scale-95 transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Activity className="w-3.5 h-3.5" style={{ color: themeColor }} />
            {isDashMode ? 'Switch to Viewer Mode' : 'Open Streamer Dashboard'}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isCounting && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex flex-col items-center justify-center text-white"
          >
            <span className="text-zinc-500 font-mono text-sm tracking-widest uppercase mb-4">CALIBRATING TRANSMISSIONS...</span>
            <motion.h1 
              key={countdown}
              initial={{ scale: 0.3, opacity: 0 }}
              animate={{ scale: 1.2, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="font-heading text-[120px] font-bold"
              style={{ color: themeColor }}
            >
              {countdown}
            </motion.h1>
          </motion.div>
        )}
      </AnimatePresence>

      {/* RENDER DUAL LAYOUT: VIEW AND BROADCAST STREAM (DASHBOARD) */}
      {!isDashMode ? (
        
        /* VIEWER LAYOUT: BROADCAST FRAME & CHAT SPLIT GRID */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Broadcaster frame layout aspect-video */}
          <div className="lg:col-span-8 space-y-4">
            
            <div className="relative aspect-video rounded-2xl overflow-hidden bg-black border border-white/5 shadow-2xl">
              {isStreamingOnline ? (
                <video 
                  src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4" 
                  autoPlay 
                  loop 
                  muted 
                  playsInline 
                  className="w-full h-full object-cover" 
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-zinc-500 font-heading">
                  <Tv className="w-12 h-12 text-zinc-700 mb-3 animate-bounce" />
                  <span>Stream Offline. Enter Dashboard Mode to initiate broadcoasting!</span>
                </div>
              )}

              {/* Viewer metrics tag */}
              {isStreamingOnline && (
                <div className="absolute top-4 left-4 bg-red-500 text-black px-2.5 py-0.5 rounded-md font-heading text-[10px] font-bold tracking-wider uppercase animate-pulse flex items-center gap-1">
                  <span>LIVE</span>
                  <span className="w-1.5 h-1.5 bg-black rounded-full"></span>
                </div>
              )}

              {/* Live coordinates display */}
              {isStreamingOnline && (
                <div className="absolute top-4 right-4 bg-black/85 border border-white/5 px-2.5 py-0.5 rounded-md font-mono text-[9px] text-zinc-400">
                  CONN: SSL SECURE
                </div>
              )}
            </div>

            {/* Quick interactive Gift Gantry blocks directly under player panel */}
            {isStreamingOnline && (
              <div className="p-4 rounded-2xl bg-zinc-900/40 border border-white/5">
                <div className="flex justify-between items-center mb-3">
                  <span className="font-heading font-semibold text-xs text-zinc-300">Fast Coin Gifting Bar</span>
                  <span className="text-[10px] text-yellow-500 font-mono">Your Bal: {coinsBalance} pts</span>
                </div>
                <div className="flex gap-2.5 overflow-x-auto whitespace-nowrap py-1">
                  {[
                    { name: 'Neon Star', val: 50, icon: '⭐' },
                    { name: 'Cyber Hearth', val: 200, icon: '💖' },
                    { name: 'Supernova Rocket', val: 500, icon: '🚀' }
                  ].map((g) => (
                    <button
                      key={g.name}
                      onClick={() => sendFastGift(g.name, g.icon, g.val)}
                      className="px-4 py-2.5 bg-zinc-90 w bg-white/[0.03] border border-white/5 rounded-xl hover:border-white/15 transition-all text-left flex items-center gap-2 select-none cursor-pointer"
                    >
                      <span className="text-xl">{g.icon}</span>
                      <div>
                        <p className="text-[10px] font-bold text-white leading-none">{g.name}</p>
                        <p className="text-[9px] text-zinc-500 font-mono mt-0.5">{g.val} pts</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* CHAT CHANNELS PANEL */}
          <div className="lg:col-span-4 flex flex-col h-[520px] bg-zinc-900/60 rounded-3xl border border-white/5">
            
            <div className="flex justify-between items-center p-4 border-b border-white/5 bg-zinc-950/40 rounded-t-3xl">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-zinc-400" />
                <span className="text-xs font-heading font-medium tracking-wide">LIVE CHAT</span>
              </div>
              <div className="flex gap-2 items-center text-xs font-mono font-bold text-zinc-500">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>{liveViewers.toLocaleString()} viewings</span>
              </div>
            </div>

            {/* Simulated Live Messages lists */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 font-sans text-xs">
              {liveChat.map((chat) => (
                <div key={chat.id} className="flex gap-2.5 items-start leading-relaxed animate-fade-in">
                  <div className="w-6 h-6 rounded-lg overflow-hidden bg-zinc-800 flex-shrink-0 mt-0.5">
                    <img src={chat.avatar} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className={`font-bold ${chat.isCreator ? 'text-pink-400' : 'text-zinc-300'}`} style={{ color: chat.isCreator ? themeColor : undefined }}>
                        {chat.sender}
                      </span>
                      {chat.isModerator && (
                        <Shield className="w-3 h-3 text-emerald-400" />
                      )}
                    </div>
                    <p className="text-zinc-400 font-sans tracking-tight leading-normal">{chat.message}</p>
                  </div>
                </div>
              ))}
              <div ref={listEndRef} />
            </div>

            {/* SEND MESSAGE WRAPPER form */}
            {isStreamingOnline ? (
              <form onSubmit={handleSendChatInput} className="p-3 border-t border-white/5 bg-zinc-950/20 rounded-b-3xl flex gap-2">
                <input 
                  type="text"
                  required
                  placeholder="Chat with the stream..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="flex-1 bg-zinc-900 border border-white/5 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-white/20 transition-all font-sans"
                />
                <button type="submit" className="p-2 bg-emerald-500 text-black font-semibold rounded-xl hover:bg-emerald-400 transition-all cursor-pointer">
                  <Send className="w-3.5 h-3.5" style={{ color: '#000' }} />
                </button>
              </form>
            ) : (
              <div className="p-4 text-center text-zinc-500 text-xs border-t border-white/5">
                Chat closed while offline.
              </div>
            )}

          </div>

        </div>

      ) : (
        
        /* STREAMER DASHBOARD LAYOUT */
        <div className="p-5 bg-zinc-900/60 rounded-3xl border border-white/5 space-y-6">
          
          <div className="flex justify-between items-center flex-wrap gap-4 pb-4 border-b border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
                <Activity className="w-6 h-6 text-orange-400" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-base leading-none text-white">Go Live Control Panel</h3>
                <p className="text-[11px] text-zinc-500 mt-1">Status: {isStreamingOnline ? '● BROADCASTING ONLINE' : '○ BROADCAST READY'}</p>
              </div>
            </div>

            <div className="flex gap-2">
              {!isStreamingOnline ? (
                <button 
                  onClick={startGoLiveCountdown}
                  className="px-5 py-2.5 rounded-xl text-black font-heading font-bold text-xs hover:opacity-90 active:scale-95 transition-all cursor-pointer shadow-lg"
                  style={{ backgroundColor: themeColor }}
                >
                  Start Broadcoasting Now
                </button>
              ) : (
                <button 
                  onClick={() => setIsStreamingOnline(false)}
                  className="px-5 py-2.5 rounded-xl bg-zinc-800 text-zinc-400 border border-white/10 hover:bg-zinc-700 hover:text-white transition-all text-xs font-semibold cursor-pointer"
                >
                  End Session Stream
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            
            {/* Column 1: Scene selectors & camera overrides */}
            <div className="p-4 bg-zinc-950/40 rounded-2xl border border-white/5 space-y-4">
              <span className="text-[10px] font-mono tracking-wider text-zinc-500 uppercase font-bold block">Active Broadcasting Mode Scenes</span>
              
              <div className="space-y-2">
                {[
                  { id: 'camera', name: 'Face Camera (Simulated)', desc: '1080p, 60fps local frame' },
                  { id: 'screen', name: 'Screen Capture Share', desc: '4K canvas overlay pipelines' },
                  { id: 'overlay', name: 'Cozy Visual Shaders', desc: 'Ambient loop shaders enabled' }
                ].map((s) => {
                  const check = activeScene === s.id;
                  return (
                    <button
                      key={s.id}
                      onClick={() => { setActiveScene(s.id as any); alert(`Scene modified to ${s.name}`); }}
                      className={`w-full p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        check 
                          ? 'bg-white/5 border-pink-500/30' 
                          : 'bg-zinc-900/60 border-transparent hover:bg-zinc-900 hover:border-white/5'
                      }`}
                      style={{ borderColor: check ? themeColor : undefined }}
                    >
                      <span className="text-xs font-bold block text-white">{s.name}</span>
                      <span className="text-[10px] text-zinc-500 mt-1 block">{s.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Column 2: Health indicators and statistics */}
            <div className="p-4 bg-zinc-950/40 rounded-2xl border border-white/5 space-y-4 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-mono tracking-wider text-zinc-500 uppercase font-bold block mb-3">Broadcaster Telemetry Stats</span>
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-zinc-400">FPS Render Rate:</span>
                    <span className="font-mono text-emerald-400">60.1 fps</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-zinc-400">Bitrate Transcoder:</span>
                    <span className="font-mono text-cyan-400">6250 kbps</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-zinc-400">Total Gift Revenue:</span>
                    <span className="font-mono text-yellow-400">{liveEarnings.toLocaleString()} coins</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-zinc-400">Stream Health Indicator:</span>
                    <span className="font-bold text-emerald-400">Excellent</span>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-white/[0.02] border border-white/5 rounded-xl text-[10px] text-zinc-400">
                Network: Connected directly to Node server clusters. Secure SSL Sandbox.
              </div>
            </div>

            {/* Column 3: Moderation settings */}
            <div className="p-4 bg-zinc-950/40 rounded-2xl border border-white/5 space-y-4">
              <span className="text-[10px] font-mono tracking-wider text-zinc-500 uppercase font-bold block">Integrative moderator control</span>
              <div className="space-y-2.5 text-xs text-zinc-400">
                <div className="flex justify-between items-center">
                  <span>Slow Chat Mode (3s):</span>
                  <input type="checkbox" defaultChecked className="accent-pink-500" />
                </div>
                <div className="flex justify-between items-center">
                  <span>Filter Explicit Links:</span>
                  <input type="checkbox" defaultChecked className="accent-pink-500" />
                </div>
                <div className="flex justify-between items-center">
                  <span>Pin Gift Notifications:</span>
                  <input type="checkbox" defaultChecked className="accent-pink-500" />
                </div>
              </div>

              <button 
                onClick={() => alert("Simulating database clearing protocol... Sandbox system reports OK.")}
                className="w-full text-center py-2.5 rounded-xl bg-zinc-900 border border-white/10 hover:bg-zinc-800 text-[10px] font-semibold tracking-wider text-zinc-300 transition-all mt-4 cursor-pointer"
              >
                CLEAR CHAT BOARD
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
