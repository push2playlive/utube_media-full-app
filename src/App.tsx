import React, { useEffect, useState } from "react";
import { useStore } from "./store";
import Navigation from "./components/Navigation";
import VideoPlayer from "./components/VideoPlayer";
import Shorts from "./components/Shorts";
import LiveStream from "./components/LiveStream";
import MusicPlayer, { MicroMusicBar } from "./components/MusicPlayer";
import Store, { MicroCartBar } from "./components/Store";
import Dashboard from "./components/Dashboard";
import BotTab from "./components/BotTab";
import ShareModal from "./components/ShareModal";
import VideoCard from "./components/VideoCard";
import { Play, Flame, Check, MoreVertical, Bookmark, Share2, ChevronDown, SlidersHorizontal, LayoutGrid, List, X, Plus, CheckSquare } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const { 
    activeTab, 
    videos, 
    currentVideo, 
    playVideo, 
    themeColor, 
    searchQuery,
    setSearchQuery,
    isMusicMinimized,
    watchLater,
    toggleWatchLater,
    addToast,
    setSharingVideo,
    selectedCategory,
    setSelectedCategory,
    categories,
    addCategory,
    deleteCategory,
    selectedTag,
    setSelectedTag,
    bulkWatchLater,
    bulkAddCategory
  } = useStore();
  const [sortBy, setSortBy] = useState<'newest' | 'views' | 'alphabetical'>('newest');
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const [isBulkMode, setIsBulkMode] = useState(false);
  const [selectedVideoIds, setSelectedVideoIds] = useState<string[]>([]);
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);

  const handleToggleSelectVideo = (videoId: string) => {
    setSelectedVideoIds(prev => 
      prev.includes(videoId) 
        ? prev.filter(id => id !== videoId)
        : [...prev, videoId]
    );
  };

  // Close dropdown on click outside
  useEffect(() => {
    if (!isSortOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.sort-dropdown-container')) {
        setIsSortOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isSortOpen]);

  // Scroll content container to top on tab changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [activeTab, currentVideo]);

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
    } catch (e) {}
  };

  // Filter video list by search queries, category, and selectedTag
  const filteredVideos = videos.filter(v => {
    // 1. Search filter
    const matchesSearch = v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          v.channelName.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;

    // 2. Category Filter
    if (selectedCategory !== 'All') {
      if (selectedCategory === 'Watch Later') {
        if (!watchLater.includes(v.id)) return false;
      } else {
        if (v.category?.toLowerCase() !== selectedCategory.toLowerCase()) return false;
      }
    }

    // 3. Dynamic Tag Filter
    if (selectedTag !== 'All') {
      const hasTag = v.tags?.some(tag => {
        const cleanTag = tag.toLowerCase().replace('#', '').trim();
        const cleanSelected = selectedTag.toLowerCase().replace('#', '').trim();
        return cleanTag === cleanSelected;
      });
      if (!hasTag) return false;
    }

    return true;
  });

  // Sorting helpers
  const parseViews = (viewsStr: string): number => {
    const cleanStr = viewsStr.toUpperCase().trim();
    if (cleanStr.endsWith('M')) {
      return parseFloat(cleanStr.replace('M', '')) * 1_000_000;
    }
    if (cleanStr.endsWith('K')) {
      return parseFloat(cleanStr.replace('K', '')) * 1_000;
    }
    return parseFloat(cleanStr) || 0;
  };

  const parseUploadDateToDays = (dateStr: string): number => {
    const cleanStr = dateStr.toUpperCase().trim();
    if (cleanStr.includes('LIVE NOW') || cleanStr.includes('LIVE')) return 0;
    if (cleanStr.includes('HOUR')) {
      const num = parseFloat(cleanStr) || 1;
      return num / 24;
    }
    if (cleanStr.includes('DAY')) {
      const num = parseFloat(cleanStr) || 1;
      return num;
    }
    if (cleanStr.includes('WEEK')) {
      const num = parseFloat(cleanStr) || 1;
      return num * 7;
    }
    if (cleanStr.includes('MONTH')) {
      const num = parseFloat(cleanStr) || 1;
      return num * 30;
    }
    return 999;
  };

  const sortedVideos = [...filteredVideos].sort((a, b) => {
    if (sortBy === 'views') {
      return parseViews(b.views) - parseViews(a.views);
    }
    if (sortBy === 'alphabetical') {
      return a.title.localeCompare(b.title);
    }
    // Default 'newest' (fewest relative days first)
    return parseUploadDateToDays(a.uploadDate) - parseUploadDateToDays(b.uploadDate);
  });

  // Dynamic tags aggregator from all videos
  const allTags = Array.from(
    new Set(
      videos
        .flatMap(v => v.tags || [])
        .map(t => {
          let trimmed = t.trim();
          if (trimmed.startsWith('#')) {
            trimmed = trimmed.slice(1);
          }
          return trimmed;
        })
        .filter(t => t.length > 0)
    )
  );

  return (
    <div className="min-h-screen bg-black text-zinc-100 selection:bg-pink-500 selection:text-white relative">
      
      {/* GLOBAL THEME COLOR VARIABLE SYNCER */}
      <style>{`
        :root {
          --neon-color: ${themeColor};
        }
      `}</style>

      {/* CORE NAVIGATION BAR WRAPPER */}
      <Navigation>
        
        <main className="pb-24 pt-4">
          <AnimatePresence mode="wait">
            
            {/* 1. STATE-OF-THE-ART DETAILED VIDEO INJECTION MODULE */}
            {currentVideo ? (
              <motion.div
                key="player-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
              >
                <VideoPlayer />
              </motion.div>
            ) : (
              
              /* 2. MAIN ACTIVE TAB CONDITIONAL SWITCH ROUTER */
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                {activeTab === 'home' && (
                  
                  /* HOMEPAGE WRAPPER: BEAUTIFULLY STYLED CAROUSEL HEADERS AND MASONRY GRID */
                  <div className="space-y-6 px-4">
                    
                    {/* TOP HERO PREVIEW LOOP SLIDER */}
                    <div className="p-6 md:p-10 rounded-3xl bg-zinc-90 w bg-gradient-to-r from-zinc-950 via-zinc-900 to-black border border-white/5 relative overflow-hidden flex items-center min-h-[180px] sm:min-h-[220px]">
                      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,var(--neon-color),transparent_55%)] opacity-10 pointer-events-none" />
                      
                      <div className="relative z-10 max-w-xl space-y-3.5">
                        <span className="px-2.5 py-1 rounded-md bg-white/10 text-[9px] font-mono tracking-widest font-bold text-white uppercase inline-block">
                          FEATURED PLATFORM BROADCAST
                        </span>
                        <h2 className="font-heading font-black text-xl sm:text-2xl tracking-tight leading-none text-white">
                          Unlocking Cyberpunk Synthesizers & Sound Engines
                        </h2>
                        <p className="text-xs text-zinc-400 leading-normal">
                          Watch community audio leads sequence frequency-modulated parameters inside real-time browser wrappers at 60fps.
                        </p>
                        <button 
                          onClick={() => {
                            playVideo(videos[0]);
                            soundClack(700);
                          }}
                          className="px-5 py-2 rounded-xl text-black font-semibold text-xs hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center gap-1.5"
                          style={{ backgroundColor: themeColor }}
                        >
                          <Play className="w-4 h-4 fill-black" />
                          Initialize Cinema Track
                        </button>
                      </div>
                    </div>

                      {/* VIDEOS GRID CONTAINER LIST */}
                      <div className="space-y-4">
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                          <h3 className="font-heading font-bold text-sm tracking-widest text-zinc-400 uppercase flex items-center gap-1.5">
                            <Flame className="w-4 h-4 text-pink-500 animate-pulse" />
                            Recommended Feeds Cache
                          </h3>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-zinc-500 font-mono font-bold">SQLITE SYNCHRONIZED</span>
                          </div>
                        </div>

                        {/* Categories & Sorting Row */}
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          {/* Interactive Category Pills Row */}
                          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0 flex-1">
                            {['All', 'Watch Later', ...categories].map((cat) => {
                              const isActive = selectedCategory === cat;
                              const isSpecial = ['All', 'Watch Later'].includes(cat);
                              return (
                                <div
                                  key={cat}
                                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
                                    isActive 
                                      ? 'text-black font-black font-heading border-transparent' 
                                      : 'bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-850 border border-white/5'
                                  }`}
                                  style={isActive ? { backgroundColor: themeColor } : undefined}
                                >
                                  <button
                                    onClick={() => {
                                      setSelectedCategory(cat);
                                      soundClack(600);
                                    }}
                                    className="cursor-pointer font-semibold transition-all outline-none"
                                  >
                                    {cat === 'Watch Later' ? '🔖 Watch Later' : cat}
                                  </button>
                                  
                                  {!isSpecial && (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        deleteCategory(cat);
                                        soundClack(350);
                                        addToast(`Category "${cat}" deleted.`, 'info');
                                      }}
                                      className={`rounded-full w-4 h-4 flex items-center justify-center hover:bg-black/15 transition-colors cursor-pointer outline-none ${
                                        isActive ? 'text-black/60 hover:text-black' : 'text-zinc-500 hover:text-red-400'
                                      }`}
                                      title={`Delete category "${cat}"`}
                                    >
                                      <X className="w-2.5 h-2.5 stroke-[2.5]" />
                                    </button>
                                  )}
                                </div>
                              );
                            })}

                            {isAddingCategory ? (
                              <form 
                                onSubmit={(e) => {
                                  e.preventDefault();
                                  if (!newCatName.trim()) return;
                                  addCategory(newCatName.trim());
                                  addToast(`Category "${newCatName.trim()}" created!`, 'success');
                                  soundClack(700);
                                  setSelectedCategory(newCatName.trim());
                                  setNewCatName('');
                                  setIsAddingCategory(false);
                                }} 
                                className="flex items-center gap-1.5 animate-fade-in bg-zinc-900 border border-white/10 rounded-xl px-2.5 py-1 shrink-0"
                              >
                                <input
                                  type="text"
                                  autoFocus
                                  placeholder="New category..."
                                  value={newCatName}
                                  onChange={(e) => setNewCatName(e.target.value)}
                                  className="bg-transparent text-xs outline-none text-white w-24 sm:w-32 py-0.5 font-sans"
                                />
                                <button type="submit" className="text-emerald-400 hover:text-emerald-300 font-bold text-xs p-1 cursor-pointer">✓</button>
                                <button type="button" onClick={() => setIsAddingCategory(false)} className="text-zinc-500 hover:text-zinc-300 font-bold text-xs p-1 cursor-pointer">×</button>
                              </form>
                            ) : (
                              <button
                                onClick={() => {
                                  setIsAddingCategory(true);
                                  soundClack(650);
                                }}
                                className="px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap transition-all bg-zinc-900/60 text-zinc-400 hover:text-white hover:bg-zinc-800 border border-dashed border-white/10 flex items-center gap-1 shrink-0"
                              >
                                <Plus className="w-3.5 h-3.5" style={{ color: themeColor }} />
                                <span>Add Category</span>
                              </button>
                            )}

                            {/* Reset Filters button */}
                            {(selectedCategory !== 'All' || selectedTag !== 'All' || searchQuery) && (
                              <button
                                onClick={() => {
                                  setSelectedCategory('All');
                                  setSelectedTag('All');
                                  setSearchQuery('');
                                  soundClack(455);
                                  addToast('Active queries, tags, and categories cleared.', 'info');
                                }}
                                className="px-4 py-1.5 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap transition-all bg-red-950/40 text-red-400 hover:text-white hover:bg-red-900/40 border border-red-500/20 flex items-center gap-1 shrink-0 animate-fade-in"
                                title="Reset all search filters, tags, and active categories"
                              >
                                <X className="w-3.5 h-3.5" />
                                <span>Clear Filters</span>
                              </button>
                            )}
                          </div>

                          {/* Controls Row Container (Sort + Layout Switcher) */}
                          <div className="flex items-center gap-3 self-start md:self-auto select-none z-30">
                            
                            {/* Bulk Mode Activation Toggle */}
                            <button
                              onClick={() => {
                                if (isBulkMode) {
                                  setIsBulkMode(false);
                                  setSelectedVideoIds([]);
                                  setIsCategoryDropdownOpen(false);
                                } else {
                                  setIsBulkMode(true);
                                }
                                soundClack(500);
                              }}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold font-mono tracking-tight border transition-all cursor-pointer ${
                                isBulkMode
                                  ? 'text-black font-black border-transparent'
                                  : 'bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-850 border border-white/5'
                              }`}
                              style={isBulkMode ? { backgroundColor: themeColor } : undefined}
                              title="Toggle Bulk Action Mode"
                            >
                              <CheckSquare className="w-3.5 h-3.5" />
                              <span>BULK MODE</span>
                            </button>

                            {/* View Mode Switcher Toggle */}
                            <div className="flex items-center bg-zinc-900 border border-white/5 rounded-xl p-1 gap-1">
                              <button
                                onClick={() => {
                                  setViewMode('grid');
                                  soundClack(480);
                                }}
                                className={`p-1.5 rounded-lg cursor-pointer transition-all ${
                                  viewMode === 'grid'
                                    ? 'text-black font-black'
                                    : 'text-zinc-500 hover:text-zinc-300'
                                }`}
                                style={viewMode === 'grid' ? { backgroundColor: themeColor } : undefined}
                                title="Grid View"
                                aria-label="Switch to Grid layout"
                              >
                                <LayoutGrid className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => {
                                  setViewMode('list');
                                  soundClack(480);
                                }}
                                className={`p-1.5 rounded-lg cursor-pointer transition-all ${
                                  viewMode === 'list'
                                    ? 'text-black font-black'
                                    : 'text-zinc-500 hover:text-zinc-300'
                                }`}
                                style={viewMode === 'list' ? { backgroundColor: themeColor } : undefined}
                                title="List View"
                                aria-label="Switch to Accessibility List layout"
                              >
                                <List className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {/* Sorting Dropdown Menu */}
                            <div className="relative sort-dropdown-container shrink-0">
                              <button
                                onClick={() => {
                                  setIsSortOpen(!isSortOpen);
                                  soundClack(550);
                                }}
                                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-850 border border-white/5 hover:border-white/10 transition-all cursor-pointer text-xs font-bold font-mono tracking-tight"
                              >
                                <SlidersHorizontal className="w-3.5 h-3.5" style={{ color: isSortOpen ? themeColor : undefined }} />
                                <span>SORT BY: <span className="text-white uppercase font-bold">{sortBy === 'newest' ? 'Newest' : sortBy === 'views' ? 'Most Viewed' : 'Alphabetical'}</span></span>
                                <ChevronDown 
                                  className={`w-3.5 h-3.5 transition-transform duration-300 ${isSortOpen ? 'rotate-180' : ''}`}
                                  style={{ color: isSortOpen ? themeColor : undefined }}
                                />
                              </button>

                              <AnimatePresence>
                                {isSortOpen && (
                                  <motion.div
                                    initial={{ opacity: 0, scale: 0.95, y: -8 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95, y: -8 }}
                                    transition={{ duration: 0.15, ease: "easeOut" }}
                                    className="absolute right-0 mt-2 w-48 rounded-2xl bg-zinc-950/95 backdrop-blur-md border border-white/10 shadow-2xl p-1.5 space-y-1 overflow-hidden"
                                    style={{
                                      boxShadow: `0 10px 30px -5px rgba(0,0,0,0.85), 0 0 15px -3px ${themeColor}20`
                                    }}
                                  >
                                    {/* Holographic background glow */}
                                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,var(--neon-color),transparent_70%)] opacity-5 pointer-events-none" />

                                    <div className="px-2.5 py-1.5 border-b border-white/5 text-[9px] font-mono tracking-wider text-zinc-500 uppercase">
                                      Sort Parameters
                                    </div>

                                    {[
                                      { value: 'newest', label: 'Newest', desc: 'Recency cache timeline' },
                                      { value: 'views', label: 'Most Viewed', desc: 'Streaming metric weight' },
                                      { value: 'alphabetical', label: 'Alphabetical', desc: 'Lexical titles order' }
                                    ].map((opt) => {
                                      const isSelected = sortBy === opt.value;
                                      return (
                                        <button
                                          key={opt.value}
                                          onClick={() => {
                                            setSortBy(opt.value as any);
                                            setIsSortOpen(false);
                                            soundClack(650);
                                          }}
                                          className="w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-all duration-200 cursor-pointer group"
                                          style={{
                                            backgroundColor: isSelected ? 'rgba(255,255,255,0.03)' : 'transparent',
                                          }}
                                        >
                                          <div className="space-y-0.5">
                                            <span 
                                              className="font-bold block transition-colors"
                                              style={{ color: isSelected ? themeColor : '#d4d4d8' }}
                                            >
                                              {opt.label}
                                            </span>
                                            <span className="text-[8px] font-mono text-zinc-500 block uppercase tracking-tight group-hover:text-zinc-400">
                                              {opt.desc}
                                            </span>
                                          </div>
                                          {isSelected && (
                                            <Check className="w-3.5 h-3.5 shrink-0" style={{ color: themeColor }} />
                                          )}
                                        </button>
                                      );
                                    })}
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          </div>
                        </div>

                        {/* Dynamic Metadata Tag-Filtering Bar */}
                        {allTags.length > 0 && (
                          <div className="flex items-center gap-2 overflow-x-auto pb-3 pt-1 select-none border-b border-white/5 no-scrollbar overflow-y-hidden">
                            <span className="text-[10px] font-mono tracking-wider text-zinc-500 uppercase font-bold shrink-0 flex items-center gap-1">
                              <span className="inline-block w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: themeColor }} />
                              HASHTAGS:
                            </span>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                onClick={() => {
                                  setSelectedTag('All');
                                  soundClack(420);
                                }}
                                className={`px-3 py-1 rounded-full text-[10px] font-mono font-bold border transition-all cursor-pointer ${
                                  selectedTag === 'All'
                                    ? 'text-black bg-white border-white shadow-[0_0_10px_rgba(255,255,255,0.25)]'
                                    : 'text-zinc-400 bg-white/5 border-white/5 hover:border-white/20 hover:text-white hover:bg-white/10'
                                }`}
                              >
                                #all
                              </button>
                              
                              {allTags.map((tag) => {
                                const isSelected = selectedTag.toLowerCase().replace('#', '').trim() === tag.toLowerCase();
                                return (
                                  <button
                                    key={tag}
                                    onClick={() => {
                                      setSelectedTag(tag);
                                      soundClack(450);
                                    }}
                                    className="px-3 py-1 rounded-full text-[10px] font-mono font-bold border transition-all cursor-pointer"
                                    style={{
                                      backgroundColor: isSelected ? `${themeColor}20` : 'rgba(255,255,255,0.02)',
                                      borderColor: isSelected ? themeColor : 'rgba(255,255,255,0.05)',
                                      color: isSelected ? themeColor : '#a1a1aa',
                                      boxShadow: isSelected ? `0 0 10px ${themeColor}30` : 'none'
                                    }}
                                  >
                                    #{tag}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                      {sortedVideos.length === 0 ? (
                        <div className="p-12 text-center text-zinc-500 rounded-3xl border border-white/5 bg-zinc-950/40 flex flex-col items-center justify-center gap-3">
                          {selectedCategory === 'Watch Later' ? (
                            <>
                              <Bookmark className="w-8 h-8 animate-bounce mb-1" style={{ color: themeColor }} />
                              <span className="text-sm font-semibold text-zinc-300">Your Watch Later playlist is empty</span>
                              <span className="text-xs text-zinc-500 max-w-sm">Tap the Bookmark icon on any stream card to save and build your offline queue!</span>
                            </>
                          ) : (
                            <span>Sandbox search cache returned empty. Reset querying bar.</span>
                          )}
                        </div>
                      ) : (
                        <div className={
                          viewMode === 'grid' 
                            ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6 select-none" 
                            : "flex flex-col gap-4 select-none"
                        }>
                          {sortedVideos.map((video) => (
                            <VideoCard 
                              key={video.id} 
                              video={video} 
                              viewMode={viewMode} 
                              isBulkMode={isBulkMode}
                              isSelected={selectedVideoIds.includes(video.id)}
                              onToggleSelect={handleToggleSelectVideo}
                            />
                          ))}
                        </div>
                      )}
                    </div>

                  </div>
                )}

                {activeTab === 'shorts' && <Shorts />}
                {activeTab === 'live' && <LiveStream />}
                {activeTab === 'music' && <MusicPlayer />}
                {activeTab === 'store' && <Store />}
                {activeTab === 'dashboard' && <Dashboard />}
                {activeTab === 'bot' && <BotTab />}

              </motion.div>
            )}

          </AnimatePresence>
        </main>

      </Navigation>

      {/* DETECT IF MUSIC IS MINIMIZED TO DISPLAY COZY BOTTOM CONTROL BANNER */}
      {isMusicMinimized && <MicroMusicBar />}

      {/* FLOAT SECURE CART INDICATOR BANNER IF CART CONTAINS ITEMS */}
      <MicroCartBar />

      {/* GLOBAL CUSTOM SHARE MODAL */}
      <ShareModal />

      {/* FLOATING BATCH ACTIONS PANEL */}
      <AnimatePresence>
        {isBulkMode && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            transition={{ type: 'spring', damping: 20, stiffness: 120 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-4xl bg-zinc-950/95 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-[0_20px_50px_rgba(0,0,0,0.85)] flex flex-col md:flex-row md:items-center justify-between gap-4"
            style={{
              boxShadow: `0 20px 50px rgba(0,0,0,0.85), 0 0 25px -3px ${themeColor}30`,
              borderLeftWidth: '4px',
              borderLeftColor: themeColor
            }}
          >
            {/* Left section: selection summary */}
            <div className="flex items-center gap-3 justify-between md:justify-start">
              <div className="flex items-center gap-2">
                <div 
                  className="w-2.5 h-2.5 rounded-full animate-pulse"
                  style={{ backgroundColor: themeColor }}
                />
                <span className="text-xs font-mono font-bold tracking-tight text-zinc-400">
                  BATCH CONTROLS
                </span>
              </div>
              <div className="text-sm font-semibold">
                Selected <span className="font-extrabold text-white" style={{ color: themeColor }}>{selectedVideoIds.length}</span> / {sortedVideos.length} videos
              </div>
            </div>

            {/* Quick Action links */}
            <div className="flex items-center gap-2 flex-wrap justify-center md:justify-end">
              <button
                onClick={() => {
                  if (selectedVideoIds.length === sortedVideos.length) {
                    setSelectedVideoIds([]);
                  } else {
                    setSelectedVideoIds(sortedVideos.map(v => v.id));
                  }
                  soundClack(500);
                }}
                className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-xs font-bold text-zinc-300 hover:text-white transition-all cursor-pointer"
              >
                {selectedVideoIds.length === sortedVideos.length ? 'Deselect All' : 'Select All'}
              </button>

              {/* Action: Add to Watch Later */}
              <button
                disabled={selectedVideoIds.length === 0}
                onClick={() => {
                  bulkWatchLater(selectedVideoIds, true);
                  setSelectedVideoIds([]);
                  setIsBulkMode(false);
                  soundClack(800);
                }}
                className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-all cursor-pointer flex items-center gap-1"
                title="Add selected videos to Watch Later"
              >
                <span>🔖 Add to Watch Later</span>
              </button>

              {/* Action: Remove from Watch Later */}
              <button
                disabled={selectedVideoIds.length === 0}
                onClick={() => {
                  bulkWatchLater(selectedVideoIds, false);
                  setSelectedVideoIds([]);
                  setIsBulkMode(false);
                  soundClack(350);
                }}
                className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold text-red-400 hover:text-red-300 transition-all cursor-pointer flex items-center gap-1"
                title="Remove selected videos from Watch Later"
              >
                <span>🗑️ Remove WL</span>
              </button>

              {/* Action: Category Selector Dropdown */}
              <div className="relative">
                <button
                  disabled={selectedVideoIds.length === 0}
                  onClick={() => {
                    setIsCategoryDropdownOpen(!isCategoryDropdownOpen);
                    soundClack(550);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-all cursor-pointer flex items-center gap-1"
                >
                  <span>📂 Set Category</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-300 ${isCategoryDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown Options */}
                <AnimatePresence>
                  {isCategoryDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: 10 }}
                      transition={{ duration: 0.15 }}
                      className="absolute bottom-full right-0 mb-2 w-48 rounded-xl bg-zinc-950 border border-white/10 p-1.5 shadow-2xl z-50 flex flex-col gap-0.5 max-h-48 overflow-y-auto"
                      style={{ boxShadow: `0 -10px 30px rgba(0,0,0,0.95)` }}
                    >
                      <div className="px-2 py-1 border-b border-white/5 text-[9px] font-mono tracking-wider text-zinc-500 uppercase">
                        Select Category
                      </div>
                      {categories.map((cat) => (
                        <button
                          key={cat}
                          onClick={() => {
                            bulkAddCategory(selectedVideoIds, cat);
                            setSelectedVideoIds([]);
                            setIsBulkMode(false);
                            setIsCategoryDropdownOpen(false);
                            soundClack(800);
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold text-zinc-300 hover:text-white hover:bg-white/5 transition-colors cursor-pointer capitalize"
                        >
                          {cat}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Cancel Button */}
              <button
                onClick={() => {
                  setIsBulkMode(false);
                  setSelectedVideoIds([]);
                  setIsCategoryDropdownOpen(false);
                  soundClack(400);
                }}
                className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors cursor-pointer flex items-center justify-center"
                title="Cancel Bulk Mode"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
