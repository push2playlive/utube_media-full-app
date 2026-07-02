import React, { useState } from 'react';
import { useStore } from '../store';
import { 
  Home, 
  Compass, 
  Tv, 
  Flame, 
  Music, 
  ShoppingBag, 
  Sparkles, 
  Plus, 
  Bell, 
  Download, 
  ChevronRight, 
  ChevronDown, 
  Check, 
  Bookmark, 
  Search, 
  X, 
  SlidersHorizontal,
  FolderHeart,
  Volume2,
  VolumeX,
  Play,
  Share2,
  Menu,
  Trash2,
  History
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import VoiceVisualizer from './VoiceVisualizer';
import VoiceHistoryDrawer from './VoiceHistoryDrawer';

export default function Navigation({ children }: { children?: React.ReactNode }) {
  const { 
    activeTab, 
    setActiveTab, 
    themeColor, 
    setThemeColor, 
    coinsBalance, 
    searchQuery, 
    setSearchQuery,
    isInstallable,
    isInstalled,
    setInstalled,
    notifications,
    markNotificationsAsRead,
    subscribedChannels,
    toggleSubscribe,
    videos,
    userName,
    userAvatar,
    watchLater,
    selectedCategory,
    setSelectedCategory,
    toggleWatchLater,
    playVideo,
    categories,
    voiceHistory
  } = useStore();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showProfilePopover, setShowProfilePopover] = useState(false);
  const [voiceActive, setVoiceActive] = useState(false);
  const [showVoiceSearchVisualizer, setShowVoiceSearchVisualizer] = useState(false);
  const [showVoiceHistoryDrawer, setShowVoiceHistoryDrawer] = useState(false);
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);
  const [isBookmarksCollapsed, setIsBookmarksCollapsed] = useState(false);

  const bookmarkedVideos = videos.filter((v) => watchLater.includes(v.id));

  // Upload simulation state
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadCategory, setUploadCategory] = useState('Tech');
  const [uploadTags, setUploadTags] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  // Local PC file upload states
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setSelectedFileName(file.name);
      // Auto-fill video title if not already entered
      if (!uploadTitle.trim()) {
        const nameWithoutExt = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
        setUploadTitle(nameWithoutExt);
      }
      useStore.getState().addToast(`Selected local video: ${file.name}`, 'info');
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (file.type.startsWith('video/')) {
        setSelectedFile(file);
        setSelectedFileName(file.name);
        if (!uploadTitle.trim()) {
          const nameWithoutExt = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
          setUploadTitle(nameWithoutExt);
        }
        useStore.getState().addToast(`Dropped local video: ${file.name}`, 'success');
        try { playPing(); } catch (err) {}
      } else {
        useStore.getState().addToast('Please drop a valid video file (MP4, WEBM, or MOV)', 'warn');
      }
    }
  };

  // Sound cue for notification shake
  const playPing = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.1); // A5
      gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.3);
    } catch (e) {}
  };

  const handlePwaInstall = () => {
    playPing();
    alert("📱 PWA Installation Initiated! Adding 'Utube Media' directly to your desktop or mobile app tray. Offline caching and media syncing ready.");
    setInstalled(true);
  };

  const handleVoiceSearch = () => {
    setShowVoiceSearchVisualizer(true);
  };

  const handleSimulateUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadTitle.trim()) return;
    setIsUploading(true);
    let current = 0;
    const interval = setInterval(() => {
      current += 8;
      if (current >= 100) {
        setUploadProgress(100);
        clearInterval(interval);
        setTimeout(() => {
          setIsUploading(false);
          setShowUploadModal(false);
          
          const newVideoTitle = uploadTitle;
          const newVideoCategory = uploadCategory;
          const parsedTags = uploadTags
            .split(',')
            .map(t => {
              let trimmed = t.trim();
              if (trimmed.startsWith('#')) {
                trimmed = trimmed.slice(1).trim();
              }
              return trimmed;
            })
            .filter(t => t.length > 0);
          
          setUploadTitle('');
          setUploadCategory('Tech');
          setUploadTags('');
          setUploadProgress(0);
          setSelectedFile(null);
          setSelectedFileName('');

          // Add to system notifications
          useStore.getState().addNotification({
            type: 'video',
            title: 'Upload Successful!',
            description: `"${newVideoTitle}" is now transcoded under our speed pipeline.`,
            timeAgo: 'Just now'
          });

          // Create a realistic high-fidelity video entry in the store
          const videoId = `v-upload-${Date.now()}`;
          const newVideoObj = {
            id: videoId,
            title: newVideoTitle,
            description: `This is a high-fidelity video stream for "${newVideoTitle}", transcoded via Utube Media's ultra-speed hardware-accelerated pipeline with real-time CDN edge distribution. Viewers can support this stream via live coin gating and digital gifts.`,
            videoUrl: selectedFile ? URL.createObjectURL(selectedFile) : "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4",
            thumbnailUrl: "https://images.unsplash.com/photo-1515260268569-9271009adfdb?auto=format&fit=crop&q=80&w=800", // neon/cyber aesthetic
            channelName: userName,
            channelAvatar: userAvatar,
            subscribers: "1.2K",
            verified: true,
            views: "1",
            uploadDate: "Just now",
            likes: 1,
            dislikes: 0,
            duration: "04:20",
            category: newVideoCategory,
            tags: parsedTags,
            comments: [
              {
                id: `c-init-${Date.now()}`,
                author: "System Bot",
                avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100",
                text: "Video uploaded and successfully synchronized across all 24 regional edge servers! Transcoding quality verified: 4K 60fps.",
                likes: 5,
                timeAgo: "Just now"
              }
            ]
          };

          // Save video into store & notify user
          useStore.getState().addVideo(newVideoObj);
          useStore.getState().addToast(`"${newVideoTitle}" published successfully!`, 'success');
          setTimeout(() => {
            useStore.getState().addToast(
              `METADATA: [Category: ${newVideoCategory}] [Codec: AV1 4K @ 60fps] [CDN Sync: 24 Edge Nodes] [Status: Active]`,
              'info'
            );
          }, 1500);
        }, 800);
      } else {
        setUploadProgress(current);
      }
    }, 150);
  };

  const themeColors = [
    { value: '#f43f5e', name: 'Neon Rose', glow: 'rgba(244, 63, 94, 0.4)' },
    { value: '#06b6d4', name: 'Cyberspace Cyan', glow: 'rgba(6, 182, 212, 0.4)' },
    { value: '#10b981', name: 'Emerald Flux', glow: 'rgba(16, 185, 129, 0.4)' },
    { value: '#a855f7', name: 'Amethyst Surge', glow: 'rgba(168, 85, 247, 0.4)' },
    { value: '#f59e0b', name: 'Hyperdrive Amber', glow: 'rgba(245, 158, 11, 0.4)' }
  ];

  const categoryPills = ["All", ...categories];

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <>
      <style>{`
        :root {
          --neon-color: ${themeColor};
        }
      `}</style>

      {/* TOP GLASS NAVIGATION BAR */}
      <nav id="top-navigation" className="fixed top-0 left-0 right-0 h-16 glass-panel z-50 flex items-center justify-between px-4 md:px-6 transition-all border-b border-white/5">
        
        {/* Left section: Hamburger + Brand Logo */}
        <div className="flex items-center gap-3">
          {/* Hamburger Menu 3 Lines */}
          <button
            id="hamburger-menu-btn"
            onClick={() => {
              setIsSidebarExpanded(!isSidebarExpanded);
              playPing();
            }}
            className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-900/80 transition-all cursor-pointer flex items-center justify-center border border-transparent hover:border-white/5"
            title="Toggle Sidebar Menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Animated Brand Logo */}
          <div 
            id="brand-logo-container"
            onClick={() => setActiveTab('home')} 
            className="flex items-center gap-2 cursor-pointer group"
          >
            <motion.div 
              className="w-9 h-9 rounded-xl flex items-center justify-center relative overflow-hidden"
              style={{ backgroundColor: themeColor }}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.95 }}
            >
              <motion.div 
                className="absolute inset-0 bg-white/20"
                animate={{ rotate: [0, 360] }}
                transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
              />
              <Tv className="w-5 h-5 text-black relative z-10 font-bold" />
            </motion.div>
            <div className="flex flex-col">
              <span className="font-heading font-bold text-lg md:text-xl tracking-tight text-white flex items-center gap-1.5">
                UTUBE <span className="px-1.5 py-0.5 text-[9px] rounded font-mono font-medium tracking-normal text-black" style={{ backgroundColor: themeColor }}>MEDIA</span>
              </span>
            </div>
          </div>
        </div>

        {/* Smart Voice & Input Search Bar */}
        <div className="flex items-center gap-2 flex-grow max-w-[150px] xs:max-w-[220px] sm:max-w-md lg:max-w-lg mx-1.5 sm:mx-6 relative">
          <div className="relative w-full">
            <input 
              type="text" 
              placeholder="Search neon channels, space documentary, live audio..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-900/60 text-white pl-4 pr-10 py-2 border border-white/10 rounded-full text-sm outline-none focus:border-white/20 focus:bg-zinc-950 transition-all font-sans"
            />
            <Search className="absolute right-3.5 top-2.5 w-4 h-4 text-zinc-500" />
          </div>
          
          <button 
            id="voice-search-btn"
            onClick={handleVoiceSearch}
            className={`p-2.5 rounded-full border transition-all ${
              voiceActive 
                ? 'bg-rose-500/20 text-rose-500 border-rose-500 animate-pulse' 
                : 'bg-zinc-900/40 text-zinc-400 border-white/5 hover:bg-zinc-900/90'
            }`}
            title="AI Voice Search Synth"
          >
            {voiceActive ? (
              <span className="flex gap-0.5 h-4 justify-center items-end">
                <span className="w-0.5 bg-red-500 h-3 animate-bounce"></span>
                <span className="w-0.5 bg-red-500 h-1.5 animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                <span className="w-0.5 bg-red-500 h-4 animate-bounce" style={{ animationDelay: '0.4s' }}></span>
              </span>
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
          </button>

          <button 
            id="voice-history-btn"
            onClick={() => { setShowVoiceHistoryDrawer(true); playPing(); }}
            className="p-2.5 rounded-full border bg-zinc-900/40 text-zinc-400 border-white/5 hover:bg-zinc-900/90 hover:text-white transition-all relative cursor-pointer shrink-0"
            title="Voice Commands Log History"
          >
            <History className="w-4 h-4" />
            {voiceHistory.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-zinc-800 text-[9px] font-bold border border-white/10 flex items-center justify-center" style={{ color: themeColor }}>
                {voiceHistory.length}
              </span>
            )}
          </button>
        </div>

        {/* Right Nav Action Controls */}
        <div className="flex items-center gap-3">
          
          {/* PWA Smart Installer */}
          {!isInstalled && (
            <motion.button 
              id="pwa-installer"
              onClick={handlePwaInstall}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 text-xs font-heading font-medium rounded-xl border border-white/10 cursor-pointer active:scale-95 transition-all text-white bg-zinc-900/80 hover:bg-zinc-800"
              whileHover={{ 
                borderColor: themeColor,
                boxShadow: `0 0 12px ${themeColors.find(tc => tc.value === themeColor)?.glow || 'rgba(255,255,255,0.1)'}` 
              }}
            >
              <Download className="w-3.5 h-3.5" style={{ color: themeColor }} />
              Install PWA
            </motion.button>
          )}

          {/* Wallet Coins balance counter */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900/60 border border-white/5 font-mono text-xs text-yellow-400">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-yellow-500 shadow-[0_0_10px_#eab308] animate-pulse"></span>
            <span>{coinsBalance.toLocaleString()} pts</span>
          </div>

          {/* Theme customizer button */}
          <button 
            id="theme-trigger"
            onClick={() => { setShowThemePicker(!showThemePicker); playPing(); }}
            className={`p-2 rounded-xl text-zinc-400 transition-all border cursor-pointer hover:text-white ${
              showThemePicker ? 'bg-zinc-900 border-white/10' : 'bg-transparent border-transparent'
            }`}
            title="Custom Theme Palette"
          >
            <SlidersHorizontal className="w-4 h-4" style={{ color: themeColor }} />
          </button>

          {/* Dynamic upload pulse trigger */}
          <button 
            id="nav-upload-video"
            onClick={() => { setShowUploadModal(true); playPing(); }}
            className="p-2 rounded-xl border border-white/10 bg-zinc-900 text-white relative hover:bg-zinc-800 transition-all cursor-pointer overflow-hidden group"
          >
            <span className="absolute inset-0 bg-gradient-to-r opacity-0 group-hover:opacity-10 transition-opacity" style={{ backgroundImage: `linear-gradient(45deg, ${themeColor}, transparent)` }}></span>
            <Plus className="w-4 h-4 text-zinc-200" />
          </button>

          {/* Notification bell */}
          <div className="relative">
            <button 
              id="notification-bell-btn"
              onClick={() => { setShowNotifications(!showNotifications); markNotificationsAsRead(); playPing(); }}
              className={`p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-900/80 transition-all cursor-pointer ${showNotifications ? 'text-white' : ''}`}
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[9px] font-bold text-white flex items-center justify-center animate-bounce">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notification Drawer Popover */}
            <AnimatePresence>
              {showNotifications && (
                <motion.div 
                  id="notifications-popover"
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto rounded-2xl glass-panel shadow-2xl p-4 z-40 border border-white/10"
                >
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-heading font-semibold text-xs text-zinc-400 tracking-wider">NOTIFICATIONS</h3>
                    <button onClick={() => setShowNotifications(false)} className="text-zinc-500 hover:text-white transition-all">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="space-y-3">
                    {notifications.map((n) => (
                      <div key={n.id} className="flex gap-2.5 p-2 rounded-xl bg-white/[0.02] border border-white/[0.04] hover:bg-white/[0.04] transition-all">
                        <div className="w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: n.type === 'live' ? '#ef4444' : themeColor }} />
                        <div className="flex-1">
                          <p className="text-xs font-semibold text-white leading-tight">{n.title}</p>
                          <p className="text-[11px] text-zinc-400 mt-0.5">{n.description}</p>
                          <p className="text-[9px] text-zinc-500 mt-1">{n.timeAgo}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* User profile with interactive status line & neon dropdown popover */}
          <div className="relative">
            <div 
              onClick={() => {
                setShowProfilePopover(!showProfilePopover);
                playPing();
              }}
              className="relative group cursor-pointer pr-1 hover:scale-105 active:scale-95 transition-all"
              title="Identity & Quick Presets"
            >
              <div className="w-8 h-8 rounded-xl overflow-hidden border border-white/20 aspect-square" style={{ borderColor: showProfilePopover ? themeColor : 'rgba(255,255,255,0.2)' }}>
                <img src={userAvatar} alt="Avatar" className="w-full h-full object-cover" />
              </div>
              <div className="absolute right-0 bottom-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-black rounded-full animate-pulse"></div>
            </div>

            <AnimatePresence>
              {showProfilePopover && (
                <motion.div 
                  initial={{ opacity: 0, y: 12, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 12, scale: 0.95 }}
                  className="absolute right-0 mt-3.5 w-80 rounded-2xl glass-panel shadow-2xl p-4 z-50 border border-white/10 text-white"
                >
                  <div className="flex justify-between items-center pb-2 border-b border-white/5 mb-3">
                    <span className="font-heading font-extrabold text-[10px] text-zinc-400 uppercase tracking-widest block">CREATOR PROFILE</span>
                    <button 
                      onClick={() => setShowProfilePopover(false)} 
                      className="text-zinc-500 hover:text-white transition-all cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    {/* Current info view */}
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl overflow-hidden border-2" style={{ borderColor: themeColor }}>
                        <img src={userAvatar} alt="Active avatar" className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1">
                        <label className="text-[9px] text-zinc-500 font-mono block uppercase">Active Handle</label>
                        <input 
                          type="text" 
                          value={userName} 
                          onChange={(e) => {
                            useStore.getState().setUserName(e.target.value);
                          }}
                          placeholder="Set username..."
                          className="w-full bg-black/40 border border-white/5 rounded-lg px-2 py-1 text-xs outline-none focus:border-white/20 text-white font-medium transition-all"
                        />
                      </div>
                    </div>

                    {/* Quick Avatar selection picker */}
                    <div className="space-y-2">
                      <span className="text-[9px] text-zinc-500 font-mono block uppercase tracking-wide">Cyber Neon Presets</span>
                      <div className="grid grid-cols-6 gap-2">
                        {[
                          { name: 'Rose', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150' },
                          { name: 'Hacker', url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150' },
                          { name: 'Retro', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150' },
                          { name: 'Pilot', url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150' },
                          { name: 'Runner', url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150' },
                          { name: 'Cyber', url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150' }
                        ].map((p) => {
                          const isSelected = userAvatar === p.url;
                          return (
                            <button
                              key={p.url}
                              onClick={() => {
                                useStore.getState().setUserAvatar(p.url);
                                useStore.getState().addToast(`Switched avatar preset to: ${p.name}`, 'success');
                                try { playPing(); } catch (err) {}
                              }}
                              className="w-10 h-10 rounded-lg overflow-hidden border-2 transition-all hover:scale-105 active:scale-95 cursor-pointer relative group"
                              style={{ borderColor: isSelected ? themeColor : 'rgba(255, 255, 255, 0.08)' }}
                              title={p.name}
                            >
                              <img src={p.url} alt={p.name} className="w-full h-full object-cover" />
                              {isSelected && (
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                  <Check className="w-3.5 h-3.5 text-white stroke-[3px]" style={{ color: themeColor }} />
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Actions shortcuts */}
                    <div className="pt-2.5 border-t border-white/5">
                      <button 
                        onClick={() => {
                          setActiveTab('dashboard');
                          setShowProfilePopover(false);
                          playPing();
                        }}
                        className="w-full py-2 rounded-xl text-[11px] font-bold text-black text-center transition-all cursor-pointer flex items-center justify-center gap-1.5"
                        style={{ backgroundColor: themeColor }}
                      >
                        👤 Open Creator Dashboard & Studio
                      </button>
                    </div>

                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>

      </nav>

      {/* HORIZONTAL CATEGORIES BAR - Beneath navigation bar only for Main home */}
      {activeTab === 'home' && (
        <div id="categories-horizontal-bar" className={`fixed top-16 right-0 h-11 bg-zinc-950/80 backdrop-blur-md z-40 flex items-center px-4 md:px-6 overflow-x-auto whitespace-nowrap scrollbar-none gap-2 border-b border-white/5 animate-fade-in transition-all duration-300 ${isSidebarExpanded ? 'left-16 md:left-64' : 'left-0 md:left-16'}`}>
          {categoryPills.map((pill) => (
            <button 
              key={pill} 
              onClick={() => {
                if (pill === "All") {
                  setSearchQuery("");
                  setSelectedCategory("All");
                } else {
                  setSearchQuery("");
                  setSelectedCategory(pill);
                }
              }}
              className={`px-3.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-all ${
                selectedCategory.toLowerCase() === pill.toLowerCase() || (pill === "All" && selectedCategory === "All")
                  ? "text-black" 
                  : "text-zinc-400 bg-white/5 hover:bg-white/10"
              }`}
              style={{
                backgroundColor: (selectedCategory.toLowerCase() === pill.toLowerCase() || (pill === "All" && selectedCategory === "All")) ? themeColor : undefined
              }}
            >
              {pill}
            </button>
          ))}
        </div>
      )}

      {/* Mobile Sidebar Overlay Backdrop */}
      <AnimatePresence>
        {isSidebarExpanded && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarExpanded(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
          />
        )}
      </AnimatePresence>

      {/* LEFT SIDEBAR NAVIGATION WITH COLLAPSIBILITY */}
      <aside 
        id="left-sidebar" 
        className={`fixed left-0 top-16 bottom-0 bg-zinc-950 border-r border-white/5 p-2 md:p-4 z-45 flex flex-col justify-between transition-all duration-300 ${
          isSidebarExpanded 
            ? 'w-64 translate-x-0' 
            : 'w-16 -translate-x-full md:translate-x-0 md:w-16'
        }`}
      >
        <div className="space-y-6">
          
          {/* Main Navigation List */}
          <div className="space-y-1">
            {[
              { id: 'home', label: 'Home Feed', icon: Home },
              { id: 'shorts', label: 'Vertical Shorts', icon: Flame },
              { id: 'live', label: 'Live Stream Hub', icon: Compass },
              { id: 'music', label: 'Utube Music App', icon: Music },
              { id: 'store', label: 'Coin Store & Merch', icon: ShoppingBag },
              { id: 'dashboard', label: 'Studio Dashboard', icon: Sparkles }
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => { setActiveTab(item.id); playPing(); }}
                  className={`w-full flex items-center justify-center md:justify-start gap-3 px-2 md:px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer relative group ${
                    isActive 
                      ? 'text-white' 
                      : 'text-zinc-400 hover:text-white hover:bg-white/[0.03]'
                  }`}
                  title={item.label}
                >
                  {isActive && (
                    <motion.div 
                      layoutId="active-sidebar-indicator" 
                      className="absolute inset-0 bg-white/[0.04] rounded-xl border-l-2"
                      style={{ borderLeftColor: themeColor }}
                    />
                  )}
                  <Icon className="w-4 h-4 relative z-10 transition-transform group-hover:scale-110 shrink-0" style={{ color: isActive ? themeColor : undefined }} />
                  <span className={`relative z-10 truncate transition-all duration-300 ${isSidebarExpanded ? 'inline' : 'hidden'}`}>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Subscriptions section */}
          <div className={`space-y-2 ${isSidebarExpanded ? 'block' : 'hidden'}`}>
            <h3 className="font-heading font-semibold text-[11px] text-zinc-500 tracking-wider px-3 uppercase">Subscriptions</h3>
            <div className="space-y-1 max-h-48 overflow-y-auto">
              {subscribedChannels.map((chanName) => {
                const isStreamingLive = chanName === "RetroSound"; // mock indicator
                return (
                  <div 
                    key={chanName}
                    className="flex justify-between items-center px-3 py-1.5 rounded-lg hover:bg-white/[0.02] cursor-pointer group"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg overflow-hidden border border-white/5 relative bg-zinc-800">
                        <img 
                          src={
                            chanName === "VaporRetrowaves" 
                              ? "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=80" 
                              : "https://images.unsplash.com/photo-1587620962725-abab7fe55159?auto=format&fit=crop&q=80&w=80"
                          } 
                          alt="Avatar" 
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover" 
                        />
                      </div>
                      <span className="text-xs text-zinc-300 group-hover:text-white font-medium truncate max-w-[120px]">{chanName}</span>
                    </div>
                    {isStreamingLive ? (
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 shadow-[0_0_8px_#ef4444] animate-pulse"></span>
                    ) : (
                      <span className="w-1.5 h-1.5 rounded-full bg-zinc-600"></span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* User Playlist/Library folders */}
          <div className={`space-y-1 ${isSidebarExpanded ? 'block' : 'hidden'}`}>
            <h3 className="font-heading font-semibold text-[11px] text-zinc-500 tracking-wider px-3 uppercase">Quick Library</h3>
            <button 
              onClick={() => {
                setActiveTab('home');
                setSelectedCategory('Watch Later');
                try {
                  const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
                  const osc = audioCtx.createOscillator();
                  const gain = audioCtx.createGain();
                  osc.frequency.setValueAtTime(650, audioCtx.currentTime);
                  gain.gain.setValueAtTime(0.03, audioCtx.currentTime);
                  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);
                  osc.connect(gain);
                  gain.connect(audioCtx.destination);
                  osc.start();
                  osc.stop(audioCtx.currentTime + 0.15);
                } catch (e) {}
              }}
              className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                selectedCategory === 'Watch Later' && activeTab === 'home'
                  ? 'text-white bg-white/[0.06] border-l-2'
                  : 'text-zinc-400 hover:text-white hover:bg-white/[0.02]'
              }`}
              style={selectedCategory === 'Watch Later' && activeTab === 'home' ? { borderLeftColor: themeColor } : undefined}
            >
              <div className="flex items-center gap-2">
                <Bookmark className="w-3.5 h-3.5" style={{ color: selectedCategory === 'Watch Later' && activeTab === 'home' ? themeColor : '#71717a' }} />
                <span>Watch Later ({watchLater.length})</span>
              </div>
              <ChevronRight className="w-3 h-3 text-zinc-600" />
            </button>
            <button 
              onClick={() => {
                setActiveTab('home');
                setSelectedCategory('All');
              }}
              className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-white hover:bg-white/[0.02] cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <FolderHeart className="w-3.5 h-3.5 text-zinc-500" />
                <span>Liked Stream Log</span>
              </div>
              <ChevronRight className="w-3 h-3 text-zinc-600" />
            </button>
          </div>

          {/* Saved Bookmarks List Section */}
          <div className={`space-y-2 pt-3 border-t border-white/5 ${isSidebarExpanded ? 'block' : 'hidden'}`}>
            <button
              onClick={() => {
                setIsBookmarksCollapsed(!isBookmarksCollapsed);
                try {
                  const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
                  const osc = audioCtx.createOscillator();
                  const gain = audioCtx.createGain();
                  osc.frequency.setValueAtTime(isBookmarksCollapsed ? 650 : 450, audioCtx.currentTime);
                  gain.gain.setValueAtTime(0.02, audioCtx.currentTime);
                  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.12);
                  osc.connect(gain);
                  gain.connect(audioCtx.destination);
                  osc.start();
                  osc.stop(audioCtx.currentTime + 0.12);
                } catch (e) {}
              }}
              className="w-full flex items-center justify-between px-3 text-left focus:outline-none group/bookmarkheader cursor-pointer"
            >
              <h3 className="font-heading font-semibold text-[11px] text-zinc-500 tracking-wider uppercase flex items-center gap-1.5 group-hover/bookmarkheader:text-zinc-300 transition-colors">
                <Bookmark className="w-3 h-3 text-zinc-400 group-hover/bookmarkheader:scale-110 transition-transform" style={{ color: watchLater.length > 0 ? themeColor : undefined }} />
                <span>Saved Bookmarks ({watchLater.length})</span>
              </h3>
              <motion.div
                animate={{ rotate: isBookmarksCollapsed ? 0 : 180 }}
                transition={{ duration: 0.2 }}
                className="text-zinc-500 group-hover/bookmarkheader:text-white"
              >
                <ChevronDown className="w-3 h-3" />
              </motion.div>
            </button>
            
            <AnimatePresence initial={false}>
              {!isBookmarksCollapsed && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.25, ease: 'easeInOut' }}
                  className="space-y-1 max-h-60 overflow-y-auto pr-1 scrollbar-thin overflow-x-hidden"
                >
                  {bookmarkedVideos.length === 0 ? (
                    <div className="px-3 py-3 text-center rounded-xl bg-white/[0.01] border border-white/5 mx-1">
                      <p className="text-[10px] text-zinc-500 leading-normal">
                        No streams saved yet.<br />Tap the 🔖 button on stream cards to bookmark!
                      </p>
                    </div>
                  ) : (
                    bookmarkedVideos.map((video) => (
                      <motion.div
                        key={video.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -15, height: 0, transition: { duration: 0.2 } }}
                        className="group relative flex items-center gap-2 p-1.5 rounded-xl hover:bg-white/[0.03] transition-all border border-transparent hover:border-white/5 cursor-pointer mx-1"
                        onClick={() => {
                          playVideo(video);
                          setActiveTab('home');
                          try { playPing(); } catch (err) {}
                        }}
                      >
                        {/* Small aspect-ratio thumbnail */}
                        <div className="relative w-12 aspect-video rounded-lg overflow-hidden bg-zinc-900 shrink-0 border border-white/5">
                          <img 
                            src={video.thumbnailUrl} 
                            alt={video.title} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <Play className="w-3 h-3 text-white fill-white" />
                          </div>
                        </div>

                        {/* Text labels */}
                        <div className="min-w-0 flex-1">
                          <h4 className="text-[11px] font-semibold text-zinc-200 group-hover:text-white truncate leading-tight">
                            {video.title}
                          </h4>
                          <p className="text-[9px] text-zinc-500 truncate mt-0.5">
                            {video.channelName}
                          </p>
                        </div>

                        {/* Remove from watchlist trigger */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWatchLater(video.id);
                            try {
                              const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
                              const osc = audioCtx.createOscillator();
                              const gain = audioCtx.createGain();
                              osc.frequency.setValueAtTime(320, audioCtx.currentTime);
                              gain.gain.setValueAtTime(0.02, audioCtx.currentTime);
                              gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
                              osc.connect(gain);
                              gain.connect(audioCtx.destination);
                              osc.start();
                              osc.stop(audioCtx.currentTime + 0.1);
                            } catch (err) {}
                            useStore.getState().addToast(`Removed "${video.title}" from bookmarks`, 'info');
                          }}
                          className="p-1 rounded-lg bg-zinc-900/60 border border-white/5 opacity-0 group-hover:opacity-100 hover:bg-red-500/15 hover:border-red-500/30 text-zinc-500 hover:text-red-400 transition-all cursor-pointer relative z-10 shrink-0"
                          title="Remove bookmark"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </motion.div>
                    ))
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>

        {/* Brand Copyright Info with interactive toggle support */}
        <div className={`pt-4 border-t border-white/5 flex flex-col gap-2 ${isSidebarExpanded ? 'flex' : 'hidden'}`}>
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
            <Check className="w-3.5 h-3.5 text-emerald-500" />
            <span>Secure SSL Sandbox</span>
          </div>
          <span className="text-[10px] text-zinc-600 tracking-tight">© 2026 Utube Media Inc.<br/>Fully Offline Configured PWA</span>
        </div>
      </aside>

      {/* CORE ACTIVE VIEWPORT CHANNELS & CARDS INJECTION CONTAINER */}
      <div 
        id="main-content-wrapper" 
        className={`pt-16 ${activeTab === 'home' ? 'pt-28' : ''} min-h-screen transition-all duration-300 ${
          isSidebarExpanded 
            ? 'pl-0 md:pl-64' 
            : 'pl-0 md:pl-16'
        }`}
      >
        {children}
      </div>

      {/* FLOAT PICKERS: THEME SELECTOR DIALOG DRAWER */}
      <AnimatePresence>
        {showThemePicker && (
          <div id="theme-modal-overlay" className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-sm glass-panel text-white p-6 rounded-2xl relative shadow-2xl border border-white/10"
            >
              <button 
                onClick={() => setShowThemePicker(false)} 
                className="absolute top-4 right-4 text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>

              <h2 className="font-heading font-bold text-lg mb-1 flex items-center gap-2">
                🎨 Custom Accent Pulse
              </h2>
              <p className="text-xs text-zinc-400 mb-5 leading-normal">
                Personalize Utube Media's complete layout by selecting your favorite hardware theme color:
              </p>

              <div className="space-y-2.5">
                {themeColors.map((color) => {
                  const isSelect = themeColor === color.value;
                  return (
                    <button
                      key={color.value}
                      onClick={() => setThemeColor(color.value)}
                      className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                        isSelect 
                          ? 'bg-white/5 border-white/20' 
                          : 'bg-zinc-900/40 border-white/5 hover:bg-zinc-900'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-4 h-4 rounded-full border border-white/10" style={{ backgroundColor: color.value }}></span>
                        <span className="text-xs font-semibold">{color.name}</span>
                      </div>
                      {isSelect && <Check className="w-3.5 h-3.5" style={{ color: themeColor }} />}
                    </button>
                  );
                })}
              </div>

              <button 
                onClick={() => setShowThemePicker(false)}
                className="w-full mt-6 py-2.5 rounded-xl font-heading font-medium text-xs text-black transition-all hover:opacity-90"
                style={{ backgroundColor: themeColor }}
              >
                Confirm Preferences
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DETAILED SIMULATE VIDEO UPLOAD MODAL */}
      <AnimatePresence>
        {showUploadModal && (
          <div id="upload-modal-overlay" className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md glass-panel text-white p-6 rounded-2xl relative shadow-2xl border border-white/10"
            >
              <button 
                onClick={() => setShowUploadModal(false)} 
                className="absolute top-4 right-4 text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>

              <h2 className="font-heading font-bold text-lg mb-1 flex items-center gap-2">
                🚀 Upload Neon Stream
              </h2>
              <p className="text-xs text-zinc-400 mb-5 leading-normal">
                Encode and publish high-definition video loops under our 60fps compression pipelines.
              </p>

              {isUploading ? (
                <div className="py-5 flex flex-col items-center space-y-4">
                  <div className="w-full flex items-center justify-between text-xs font-mono text-zinc-400">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-yellow-400 animate-ping"></span>
                      Status: Transcoding Pipeline
                    </span>
                    <span className="font-bold text-yellow-400">{uploadProgress}%</span>
                  </div>

                  <div className="w-full h-2 bg-zinc-950 rounded-full overflow-hidden border border-white/5 p-[1px]">
                    <motion.div 
                      className="h-full rounded-full"
                      style={{ 
                        backgroundColor: themeColor, 
                        width: `${uploadProgress}%`,
                        boxShadow: `0 0 10px ${themeColor}`
                      }}
                      animate={{ opacity: [0.7, 1, 0.7] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    />
                  </div>

                  {/* Terminal Logs Simulation Console */}
                  <div className="w-full text-left font-mono text-[10px] text-zinc-400 bg-black/70 p-3.5 rounded-xl border border-white/5 space-y-1.5 select-none overflow-hidden max-h-[140px]">
                    <div className="text-[9px] text-zinc-500 border-b border-white/5 pb-1 mb-2 uppercase tracking-wider flex justify-between">
                      <span>Console Logs</span>
                      <span>Bps: 8.4 Gb/s</span>
                    </div>
                    
                    <p className="text-emerald-400 flex items-center gap-1">
                      <span className="text-zinc-600">❯</span> [00:01] SOCKET: Initialized secure handshake...
                    </p>
                    
                    {uploadProgress >= 20 && (
                      <p className="text-emerald-400/90 flex items-center gap-1">
                        <span className="text-zinc-600">❯</span> [00:03] ENCODER: Analyzed raw input stream. Codec ok.
                      </p>
                    )}
                    
                    {uploadProgress >= 45 && (
                      <p className="text-emerald-400/80 flex items-center gap-1">
                        <span className="text-zinc-600">❯</span> [00:06] CODEC: Transcoding AV1 stream (4K 60fps)...
                      </p>
                    )}

                    {uploadProgress >= 70 && (
                      <p className="text-emerald-400/70 flex items-center gap-1 text-yellow-400 animate-pulse">
                        <span className="text-zinc-600">❯</span> [00:09] CDN: Replicating video shards across 24 nodes...
                      </p>
                    )}

                    {uploadProgress >= 90 && (
                      <p className="text-emerald-400/60 flex items-center gap-1 text-emerald-300">
                        <span className="text-zinc-600">❯</span> [00:11] INTEGRITY: Ledger hash code verified.
                      </p>
                    )}

                    {uploadProgress >= 100 && (
                      <p className="text-cyan-400 flex items-center gap-1 font-extrabold">
                        <span className="text-zinc-600">❯</span> [00:12] SYSTEM: Video synchronized successfully!
                      </p>
                    )}
                  </div>

                  <p className="text-[10px] text-zinc-500 font-sans italic text-center">
                    Please do not close the pipeline stream. Overclocking processor speeds...
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSimulateUpload} className="space-y-4">
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 mb-1.5">VIDEO TITLE</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. DEEP RAIN FOREST: Ultimate Concentrated Waveform Coding Mix"
                      value={uploadTitle}
                      onChange={(e) => setUploadTitle(e.target.value)}
                      className="w-full bg-zinc-900 border border-white/5 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-white/20 text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 mb-1.5">CATEGORY</label>
                    <select 
                      value={uploadCategory}
                      onChange={(e) => setUploadCategory(e.target.value)}
                      className="w-full bg-zinc-900 border border-white/5 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-white/20 text-white"
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 mb-1.5">TAGS (COMMA SEPARATED)</label>
                    <input 
                      type="text" 
                      placeholder="e.g. tutorial, music, cyberpunk, coding"
                      value={uploadTags}
                      onChange={(e) => setUploadTags(e.target.value)}
                      className="w-full bg-zinc-900 border border-white/5 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-white/20 text-white"
                    />
                    <p className="text-[9px] text-zinc-500 font-mono mt-1">Separate tags with commas. They will automatically render as #tags.</p>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-400 mb-1.5 font-sans">UPLOAD VIDEO SOURCE</label>
                    <div 
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      className={`p-6 rounded-xl border border-dashed text-center flex flex-col items-center cursor-pointer transition-all duration-300 relative ${
                        isDragging 
                          ? 'border-solid bg-white/[0.05] scale-[1.02]' 
                          : 'border-white/10 hover:bg-white/[0.01]'
                      }`}
                      style={{ 
                        borderColor: isDragging ? themeColor : 'rgba(255,255,255,0.1)',
                        boxShadow: isDragging ? `0 0 20px ${themeColor}40` : 'none'
                      }}
                    >
                      <Plus className="w-6 h-6 text-zinc-400 mb-2 transition-transform duration-300" style={{ transform: isDragging ? 'rotate(90deg)' : 'none', color: isDragging ? themeColor : 'inherit' }} />
                      
                      <p className="text-xs font-semibold text-zinc-200">
                        {selectedFileName ? `✓ Selected: ${selectedFileName}` : 'Choose or drag video from your PC'}
                      </p>
                      
                      <p className="text-[10px] text-zinc-500 mt-1 max-w-[280px]">
                        {selectedFileName 
                          ? 'Click or drag a new file to replace' 
                          : 'MP4, WEBM, or MOV matching 16:9 aspect ratio widescreen metadata'}
                      </p>

                      <input 
                        type="file" 
                        accept="video/*" 
                        required={!selectedFileName}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" 
                        onChange={handleFileChange}
                      />
                    </div>
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-2.5 rounded-xl font-heading font-medium text-xs text-black transition-all hover:opacity-90 mt-2 cursor-pointer flex items-center justify-center gap-1.5"
                    style={{ backgroundColor: themeColor }}
                  >
                    🚀 Start Real-Time Encode
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <VoiceVisualizer 
        isOpen={showVoiceSearchVisualizer}
        onClose={() => setShowVoiceSearchVisualizer(false)}
        onTranscript={(text) => {
          setSearchQuery(text);
          useStore.getState().addToast(`Searched: "${text}"`, 'success');
        }}
        title="Voice Search"
      />

      <VoiceHistoryDrawer 
        isOpen={showVoiceHistoryDrawer}
        onClose={() => setShowVoiceHistoryDrawer(false)}
      />
    </>
  );
}
