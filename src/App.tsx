import React, { useState } from 'react';
import { useVideoStore } from './videoStore';
import { LongVideoArea } from './components/LongVideoArea';
import { ShortsArea } from './components/ShortsArea';
import { ChatSidebar } from './components/ChatSidebar';
import { AddVideoModal } from './components/AddVideoModal';
import { 
  Play, 
  Youtube, 
  Tv, 
  Compass, 
  Clock, 
  Plus, 
  Tag, 
  Flame, 
  Music, 
  Sparkles, 
  MessageSquare,
  Volume2,
  TrendingUp,
  ShoppingBag
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AffiliateHub } from './components/AffiliateHub';

const CATEGORIES = ['All', 'Music', 'Tech & AI', 'ASMR', 'Coding', 'Comedy'];

const App: React.FC = () => {
  const {
    rooms,
    activeRoomId,
    setActiveRoom,
    toast,
    clearToast
  } = useVideoStore();

  const [activeTab, setActiveTab] = useState<'long' | 'short' | 'affiliate'>('affiliate');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const activeRoom = rooms.find(r => r.id === activeRoomId);

  // Filter rooms by tab (long/short/affiliate) and category
  const filteredRooms = rooms.filter(room => {
    const matchesTab = activeTab === 'affiliate' ? true : room.type === activeTab;
    const matchesCategory = selectedCategory === 'All' || room.category === selectedCategory;
    return matchesTab && matchesCategory;
  });

  return (
    <div className="h-screen w-screen bg-[#121212] text-slate-100 flex flex-col overflow-hidden relative font-sans">
      {/* Background Grid Pattern Accent */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1a1a24_1px,transparent_1px),linear-gradient(to_bottom,#1a1a24_1px,transparent_1px)] bg-[size:3rem_3rem] pointer-events-none opacity-20 z-0" />

      {/* 1. APP HEADER */}
      <header className="h-16 border-b border-slate-900 bg-[#191919]/75 backdrop-blur-xl flex items-center justify-between px-6 z-40 shrink-0 select-none">
        {/* Left Side Logo */}
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-r from-[#E66D0B] to-[#EC8B06] flex items-center justify-center shadow-lg shadow-[#E66D0B]/20">
            <Play className="w-5 h-5 text-black fill-black" />
          </div>
          <div className="flex flex-col">
            <span className="font-sans font-black tracking-tighter text-base text-white">
              utube<span className="text-[#EC8B06]">chat</span>
            </span>
            <span className="text-[8px] font-mono font-bold uppercase text-slate-500 tracking-widest -mt-1">
              Live Arena
            </span>
          </div>
        </div>

        {/* Center Tabs: Cinema Room vs. Shorts Feed */}
        <nav className="flex items-center bg-[#121212] border border-slate-900 p-1 rounded-xl">
          <button
            onClick={() => {
              setActiveTab('long');
              // Auto select first long room
              const firstLong = rooms.find(r => r.type === 'long');
              if (firstLong) setActiveRoom(firstLong.id);
            }}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition-all duration-300 ${
              activeTab === 'long'
                ? 'bg-gradient-to-r from-[#E66D0B]/15 to-[#EC8B06]/5 border border-[#EC8B06]/35 text-[#F2A902] font-extrabold shadow-sm'
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Tv className="w-3.5 h-3.5" />
            Cinema Arena
          </button>
          <button
            onClick={() => {
              setActiveTab('short');
              // Auto select first short room
              const firstShort = rooms.find(r => r.type === 'short');
              if (firstShort) setActiveRoom(firstShort.id);
            }}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition-all duration-300 ${
              activeTab === 'short'
                ? 'bg-gradient-to-r from-[#E66D0B]/15 to-[#EC8B06]/5 border border-[#EC8B06]/35 text-[#F2A902] font-extrabold shadow-sm'
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            Shorts Arena
          </button>
          <button
            onClick={() => {
              setActiveTab('affiliate');
            }}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition-all duration-300 ${
              activeTab === 'affiliate'
                ? 'bg-gradient-to-r from-[#E66D0B]/15 to-[#EC8B06]/5 border border-[#EC8B06]/35 text-[#F2A902] font-extrabold shadow-sm'
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5 animate-pulse" />
            Affiliate Hub
          </button>
        </nav>

        {/* Right Side Actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-900 hover:border-[#EC8B06]/40 bg-[#121212] hover:bg-slate-900 text-xs text-slate-300 hover:text-[#F2A902] font-bold font-sans tracking-wide shadow-md transition-all duration-200 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#EC8B06]" />
            Connect Stream
          </button>
          
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-900 bg-[#121212]/80 text-[10px] font-mono text-slate-500 select-none">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <span>UTC LIVE</span>
          </div>
        </div>
      </header>

      {/* 2. BODY LAYOUT */}
      <div className="flex-1 flex overflow-hidden relative z-10">
        
        {/* LEFT COMPANION: Channel Navigation Rail */}
        <aside id="channel-rail" className="w-80 border-r border-slate-900 bg-[#191919] p-4 flex flex-col gap-4 select-none shrink-0 h-full overflow-hidden">
          {/* Tag Category Selector */}
          <div className="flex flex-col gap-1.5 shrink-0">
            <div className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest">
              Browse Categories
            </div>
            <div className="flex gap-1 overflow-x-auto scrollbar-none pb-1 select-none">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold tracking-wide font-sans shrink-0 border transition-all duration-200 ${
                    selectedCategory === cat
                      ? 'bg-[#E66D0B]/10 text-[#F2A902] border-[#EC8B06]/40 shadow-sm shadow-[#E66D0B]/5'
                      : 'bg-[#121212] text-slate-500 border-slate-900 hover:text-slate-300 hover:border-slate-800'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Channels / Streams List */}
          <div className="flex-1 flex flex-col gap-2 overflow-y-auto scrollbar-thin pr-1">
            <div className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-1">
              Active Stream Rooms ({filteredRooms.length})
            </div>
            
            {filteredRooms.length === 0 ? (
              <div className="p-4 rounded-xl border border-slate-900 bg-[#121212]/40 text-center text-xs text-slate-600 font-sans">
                No active rooms in this category. Connect one above!
              </div>
            ) : (
              filteredRooms.map((room) => {
                const isActive = room.id === activeRoomId;
                return (
                  <div
                    key={room.id}
                    onClick={() => setActiveRoom(room.id)}
                    className={`p-3 rounded-xl border flex gap-3 cursor-pointer select-none transition-all duration-300 ${
                      isActive
                        ? 'bg-gradient-to-r from-[#E66D0B]/15 to-[#EC8B06]/5 border-[#EC8B06]/35 text-white shadow-md shadow-[#E66D0B]/5'
                        : 'bg-[#121212] border-slate-900 text-slate-400 hover:border-slate-800 hover:text-slate-200 hover:bg-[#121212]/80'
                    }`}
                  >
                    {/* Tiny video preview stand-in / placeholder thumbnail */}
                    <div className="w-14 h-10 rounded-lg bg-black/60 shrink-0 overflow-hidden relative border border-slate-800">
                      <img 
                        src={`https://img.youtube.com/vi/${room.youtubeId}/hqdefault.jpg`} 
                        alt="thumbnail"
                        className="w-full h-full object-cover opacity-70"
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Play className="w-2.5 h-2.5 text-white fill-white opacity-80" />
                      </div>
                    </div>

                    <div className="flex-col min-w-0 flex-1">
                      <h4 className={`text-xs font-bold leading-tight truncate ${isActive ? 'text-[#F2A902]' : 'text-slate-300'}`}>
                        {room.title}
                      </h4>
                      <div className="flex items-center gap-1.5 mt-1 text-[9px] text-slate-500 font-mono">
                        <span className="truncate">@{room.author.name}</span>
                        <span>•</span>
                        <span className="text-red-500 flex items-center gap-0.5 font-bold">
                          <Volume2 className="w-2.5 h-2.5 text-[#EC8B06] animate-pulse" />
                          {room.liveViewers} online
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Left Rail Static Info Foot */}
          <div className="p-3 bg-[#121212]/50 border border-slate-900 rounded-2xl flex flex-col gap-1.5">
            <div className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-wider">
              Simulation Status
            </div>
            <p className="text-[10px] text-slate-400 font-sans leading-relaxed">
              Live audience simulations generate authentic chatter based on video timestamps. Set speed controls in the stream chat tab!
            </p>
          </div>
        </aside>

        {/* CENTER PLAYER STAGE AREA */}
        <main className="flex-1 flex flex-col relative overflow-hidden bg-[#121212] overflow-y-auto">
          {activeTab === 'affiliate' ? (
            <div className="p-6">
              <AffiliateHub />
            </div>
          ) : activeRoom?.type === 'long' ? (
            <LongVideoArea />
          ) : (
            <ShortsArea />
          )}
        </main>

        {/* RIGHT LIVE CHAT DRAWER */}
        <ChatSidebar />
      </div>

      {/* CONNECT STREAM MODAL */}
      <AnimatePresence>
        {modalOpen && (
          <AddVideoModal 
            isOpen={modalOpen} 
            onClose={() => setModalOpen(false)} 
          />
        )}
      </AnimatePresence>

      {/* GLOBAL TOAST PING SYSTEM */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
          >
            <div className={`p-3.5 rounded-2xl border shadow-2xl flex items-center gap-3 bg-[#121212]/95 backdrop-blur-md pointer-events-auto max-w-sm ${
              toast.type === 'success' 
                ? 'border-green-500/30 shadow-green-500/5 text-green-400' 
                : (toast.type === 'error' ? 'border-red-500/30 shadow-red-500/5 text-red-400' : 'border-[#EC8B06]/35 shadow-[#E66D0B]/5 text-[#F2A902]')
            }`}>
              <div className="w-2 h-2 rounded-full bg-current animate-ping" />
              <span className="text-xs font-sans font-bold">{toast.message}</span>
              <button 
                onClick={clearToast}
                className="ml-auto text-[10px] text-slate-500 hover:text-white font-mono uppercase font-bold"
              >
                Dismiss
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
