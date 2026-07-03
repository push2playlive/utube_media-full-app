import React, { useState, useRef, useEffect } from 'react';
import { useVideoStore, AI_PERSONAS } from '../videoStore';
import { Send, Users, Sparkles, MessageSquare, Zap, VolumeX, Volume2, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const ChatSidebar: React.FC = () => {
  const {
    rooms,
    activeRoomId,
    chatHistory,
    sendChatMessage,
    activePersona,
    setPersona,
    simulatedAudienceSpeed,
    setSimulatedSpeed,
    triggerAudienceReaction
  } = useVideoStore();

  const [activeTab, setActiveTab] = useState<'audience' | 'ai'>('audience');
  const [inputText, setInputText] = useState('');
  const [personaPickerOpen, setPersonaPickerOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const activeRoom = rooms.find(r => r.id === activeRoomId);
  const currentChats = chatHistory[activeRoomId] || [];

  // Filter chats by role or show together based on tab
  const filteredChats = currentChats.filter(chat => {
    if (activeTab === 'ai') {
      return chat.sender.role === 'user' || chat.sender.role === 'ai';
    } else {
      return chat.sender.role !== 'ai'; // show user & simulated stream together
    }
  });

  // Keep chat scrolled to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [filteredChats]);

  // Handle periodic audience chat simulations based on selected speed
  useEffect(() => {
    if (simulatedAudienceSpeed === 'off') return;

    let intervalMs = 4000; // Normal
    if (simulatedAudienceSpeed === 'slow') intervalMs = 8000;
    if (simulatedAudienceSpeed === 'hyper') intervalMs = 1500;

    const timer = setInterval(() => {
      triggerAudienceReaction();
    }, intervalMs);

    return () => clearInterval(timer);
  }, [simulatedAudienceSpeed, activeRoomId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    sendChatMessage(inputText.trim(), 'user');
    setInputText('');
  };

  return (
    <aside id="chat-sidebar-container" className="w-80 border-l border-slate-900 bg-[#191919] flex flex-col h-full overflow-hidden select-none">
      {/* Sidebar Header Tabs */}
      <div className="p-4 border-b border-slate-900 flex flex-col gap-3 shrink-0">
        <div className="flex bg-[#121212] p-1 rounded-xl border border-slate-900">
          <button
            onClick={() => setActiveTab('audience')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-300 ${
              activeTab === 'audience'
                ? 'bg-gradient-to-r from-[#E66D0B]/15 to-[#EC8B06]/5 border border-[#EC8B06]/20 text-[#F2A902] shadow-sm'
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Stream Chat
          </button>
          <button
            onClick={() => setActiveTab('ai')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-300 ${
              activeTab === 'ai'
                ? 'bg-gradient-to-r from-[#E66D0B]/15 to-[#EC8B06]/5 border border-[#EC8B06]/20 text-[#F2A902] shadow-sm'
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            AI Companion
          </button>
        </div>

        {/* Dynamic Controls based on tab selection */}
        <div className="flex items-center justify-between text-xs font-mono">
          {activeTab === 'audience' ? (
            <>
              <span className="text-slate-500 flex items-center gap-1">
                <Users className="w-3 h-3 text-[#EC8B06]" />
                Simulated speed:
              </span>
              <div className="flex bg-[#121212] border border-slate-900 rounded-lg p-0.5">
                {(['off', 'slow', 'normal', 'hyper'] as const).map((speed) => (
                  <button
                    key={speed}
                    onClick={() => setSimulatedSpeed(speed)}
                    className={`px-1.5 py-0.5 rounded text-[9px] uppercase font-bold tracking-wider transition-all ${
                      simulatedAudienceSpeed === speed
                        ? 'bg-[#E66D0B] text-black font-extrabold'
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    {speed}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <span className="text-slate-500 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[#EC8B06]" />
                Active Persona:
              </span>
              <button
                onClick={() => setPersonaPickerOpen(!personaPickerOpen)}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#121212] border border-slate-900 text-[10px] text-white hover:border-[#EC8B06]/40 transition-all font-bold"
              >
                <span>{activePersona.avatar} {activePersona.name}</span>
                <span className="text-[8px] text-slate-500">▼</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Dynamic Persona Selection Overlay Panel */}
      <AnimatePresence>
        {activeTab === 'ai' && personaPickerOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-3 bg-[#121212] border-b border-slate-900 flex flex-col gap-2 shrink-0 relative z-30"
          >
            <div className="text-[10px] font-mono font-bold text-slate-500 mb-1 uppercase tracking-wider">
              Choose stream chat companion:
            </div>
            <div className="grid grid-cols-2 gap-2">
              {AI_PERSONAS.map((p) => {
                const isSelected = p.name === activePersona.name;
                return (
                  <button
                    key={p.name}
                    onClick={() => {
                      setPersona(p.name);
                      setPersonaPickerOpen(false);
                    }}
                    className={`flex flex-col p-2 rounded-xl text-left border transition-all ${
                      isSelected
                        ? 'bg-[#191919] border-[#EC8B06] text-white shadow-md'
                        : 'bg-[#191919]/50 border-slate-900 text-slate-400 hover:border-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="text-sm">{p.avatar}</span>
                      <span className="text-[11px] font-sans font-bold text-slate-200">{p.name}</span>
                    </div>
                    <span className="text-[9px] text-slate-500 leading-tight font-sans line-clamp-2">
                      {p.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Chat Message Stream List */}
      <div 
        ref={scrollRef}
        className="flex-1 p-4 overflow-y-auto scrollbar-thin flex flex-col gap-3.5 bg-[#121212]"
      >
        {filteredChats.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-4">
            <MessageSquare className="w-8 h-8 text-slate-700 mb-2 animate-bounce" />
            <span className="text-xs text-slate-600 font-sans">
              No messages yet in this room. Be the first to start the chat room!
            </span>
          </div>
        ) : (
          filteredChats.map((chat) => {
            const isUser = chat.sender.role === 'user';
            const isAI = chat.sender.role === 'ai';
            const isStreamer = chat.sender.role === 'streamer';
            
            return (
              <div 
                key={chat.id} 
                className={`flex gap-2 text-xs min-w-0 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
              >
                {/* Avatar */}
                <div 
                  className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                    isUser 
                      ? 'bg-[#F2A902]/20 text-sm' 
                      : (isAI ? 'bg-indigo-950/40 text-sm' : 'bg-slate-900 text-slate-400')
                  }`}
                  style={{ border: chat.sender.badgeColor ? `1px solid ${chat.sender.badgeColor}40` : undefined }}
                >
                  {chat.sender.avatar}
                </div>

                {/* Message Content Bubble */}
                <div className={`flex flex-col min-w-0 max-w-[80%] ${isUser ? 'items-end' : 'items-start'}`}>
                  <div className="flex items-center gap-1.5 mb-1 font-sans">
                    <span className={`font-bold truncate ${
                      isUser 
                        ? 'text-[#F2A902]' 
                        : (isAI ? 'text-indigo-400 font-extrabold' : (isStreamer ? 'text-[#EC8B06]' : 'text-slate-400'))
                    }`}>
                      {chat.sender.name}
                    </span>
                    {isAI && (
                      <span className="text-[8px] font-mono uppercase bg-indigo-950 border border-indigo-500/30 text-indigo-400 px-1 rounded">
                        Companion
                      </span>
                    )}
                    {isStreamer && (
                      <span className="text-[8px] font-mono uppercase bg-amber-950 border border-amber-500/30 text-amber-400 px-1 rounded">
                        Mod
                      </span>
                    )}
                    <span className="text-[9px] font-mono text-slate-600">{chat.timestamp}</span>
                  </div>
                  
                  <div 
                    className={`p-2.5 rounded-2xl select-text break-words leading-relaxed ${
                      isUser
                        ? 'bg-[#E66D0B] text-black font-medium rounded-tr-none shadow-md'
                        : (isAI 
                            ? 'bg-slate-900 border border-indigo-500/20 text-slate-100 rounded-tl-none shadow-sm shadow-indigo-500/5' 
                            : 'bg-[#191919] border border-slate-900 text-slate-300 rounded-tl-none')
                    }`}
                  >
                    {chat.content}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Input Form Box Footer */}
      <form 
        onSubmit={handleSubmit}
        className="p-4 bg-[#191919] border-t border-slate-900 shrink-0"
      >
        <div className="relative flex items-center">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={activeTab === 'ai' ? `Ask ${activePersona.name} anything...` : "Type to chat with stream..."}
            className="w-full bg-[#121212] border border-slate-900 hover:border-slate-800 focus:border-[#EC8B06]/50 rounded-xl py-2.5 pl-3.5 pr-11 text-xs text-slate-300 focus:outline-none transition-all placeholder-slate-600"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className={`absolute right-1.5 p-1.5 rounded-lg transition-all ${
              inputText.trim() 
                ? 'bg-gradient-to-r from-[#E66D0B] to-[#EC8B06] hover:from-[#EC8B06] hover:to-[#F2A902] text-black shadow-lg cursor-pointer' 
                : 'bg-slate-900 text-slate-600 cursor-not-allowed'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="mt-2 text-center text-[9px] font-mono text-slate-600 select-none">
          {activeTab === 'ai' 
            ? `Your conversation is powered in real-time by Gemini 3.5.` 
            : `Live stream comments generate automatically based on playback.`
          }
        </div>
      </form>
    </aside>
  );
};
