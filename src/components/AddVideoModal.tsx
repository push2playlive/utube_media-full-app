import React, { useState } from 'react';
import { useVideoStore } from '../videoStore';
import { X, Youtube, Radio, Link as LinkIcon, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface AddVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddVideoModal: React.FC<AddVideoModalProps> = ({ isOpen, onClose }) => {
  const { addCustomRoom, showToast } = useVideoStore();
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'long' | 'short'>('long');
  const [category, setCategory] = useState('Tech & AI');
  const [authorName, setAuthorName] = useState('');

  if (!isOpen) return null;

  // Regex utility to parse standard YouTube ID or Shorts ID
  const extractVideoId = (input: string): string | null => {
    const trimmed = input.trim();
    if (!trimmed) return null;

    // Simple raw ID match
    if (trimmed.length === 11 && !trimmed.includes('/') && !trimmed.includes('.')) {
      return trimmed;
    }

    // Regex for typical YouTube patterns
    const regexList = [
      /(?:https?:\/\/)?(?:www\.)?youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})/,
      /(?:https?:\/\/)?(?:www\.)?youtu\.be\/([a-zA-Z0-9_-]{11})/,
      /(?:https?:\/\/)?(?:www\.)?youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
      /(?:https?:\/\/)?(?:www\.)?youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
      /(?:https?:\/\/)?(?:www\.)?youtube\.com\/live\/([a-zA-Z0-9_-]{11})/
    ];

    for (const regex of regexList) {
      const match = trimmed.match(regex);
      if (match && match[1]) {
        return match[1];
      }
    }

    return null;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const videoId = extractVideoId(url);

    if (!videoId) {
      showToast('Invalid YouTube URL or Video ID! Please verify and retry.', 'error');
      return;
    }

    addCustomRoom({
      youtubeId: videoId,
      title: title.trim() || `Instant Stream Room [${videoId}]`,
      type,
      category,
      author: {
        name: authorName.trim() || 'Custom Streamer',
        avatar: '🔗',
        subscribers: '120K',
        verified: false
      },
      tags: [category.toLowerCase(), 'custom', 'live']
    });

    // Reset fields & close
    setUrl('');
    setTitle('');
    setAuthorName('');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4 select-none">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="w-full max-w-lg bg-[#191919] border border-slate-900 rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(230,109,11,0.15)]"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-900/60 flex items-center justify-between bg-[#121212]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-red-600/10 border border-red-500/20 flex items-center justify-center">
              <Youtube className="w-4 h-4 text-red-500" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-white font-sans tracking-tight">Connect Custom Stream</h2>
              <p className="text-[10px] font-mono text-slate-500">Live Sync dynamic chatrooms instant</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg bg-[#191919] hover:bg-slate-800 text-slate-400 hover:text-white transition-colors border border-slate-900/40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4 font-sans">
          {/* URL / ID Input */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-400 flex items-center gap-1">
              <LinkIcon className="w-3.5 h-3.5 text-[#EC8B06]" />
              YouTube Video URL or 11-Character ID
            </label>
            <input
              type="text"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="e.g., https://www.youtube.com/watch?v=jfKfPfyJRdk"
              className="w-full bg-[#121212] border border-slate-900 hover:border-slate-800 focus:border-[#EC8B06]/50 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-600 focus:outline-none transition-all"
            />
          </div>

          {/* Title Input */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-400">Custom Title (Optional)</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Leave empty to use automatic live placeholder"
              className="w-full bg-[#121212] border border-slate-900 hover:border-slate-800 focus:border-[#EC8B06]/50 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-600 focus:outline-none transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Format Choice */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-400">Stream Layout</label>
              <div className="grid grid-cols-2 bg-[#121212] p-1 rounded-xl border border-slate-900">
                <button
                  type="button"
                  onClick={() => setType('long')}
                  className={`py-1.5 rounded-lg text-[10px] uppercase tracking-wider font-extrabold transition-all ${
                    type === 'long' 
                      ? 'bg-[#E66D0B] text-black shadow' 
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  Widescreen
                </button>
                <button
                  type="button"
                  onClick={() => setType('short')}
                  className={`py-1.5 rounded-lg text-[10px] uppercase tracking-wider font-extrabold transition-all ${
                    type === 'short' 
                      ? 'bg-[#E66D0B] text-black shadow' 
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  Shorts Feed
                </button>
              </div>
            </div>

            {/* Category Dropdown */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-400">Category Tag</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-[#121212] border border-slate-900 hover:border-slate-800 focus:border-[#EC8B06]/50 rounded-xl px-3 py-2 text-xs text-white focus:outline-none appearance-none"
              >
                <option value="Tech & AI">Tech & AI</option>
                <option value="Music">Music</option>
                <option value="ASMR">ASMR</option>
                <option value="Coding">Coding</option>
                <option value="Comedy">Comedy</option>
                <option value="Gaming">Gaming</option>
              </select>
            </div>
          </div>

          {/* Author/Publisher */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-400">Host / Creator (Optional)</label>
            <input
              type="text"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="e.g. FreeCodeCamp, LofiGirl"
              className="w-full bg-[#121212] border border-slate-900 hover:border-slate-800 focus:border-[#EC8B06]/50 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-600 focus:outline-none transition-all"
            />
          </div>

          {/* Prompt warning info */}
          <div className="p-3.5 rounded-2xl bg-[#121212] border border-slate-900 flex gap-2 text-[10px] text-slate-400 font-mono leading-relaxed mt-2 select-none">
            <Sparkles className="w-5 h-5 text-[#F2A902] shrink-0" />
            <span>
              Connected rooms immediately initialize interactive live-chat feeds and allow talking with customizable AI personas. Live chat adapts dynamically to playback duration!
            </span>
          </div>

          {/* Footer actions */}
          <div className="flex gap-3 justify-end mt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold border border-slate-900 hover:border-slate-800 text-slate-400 hover:text-white rounded-xl transition-all"
            >
              Cancel
            </button>
            <motion.button
              whileTap={{ scale: 0.95 }}
              type="submit"
              className="px-5 py-2.5 rounded-xl text-xs font-bold font-sans tracking-wide bg-gradient-to-r from-[#E66D0B] to-[#EC8B06] text-black hover:from-[#EC8B06] hover:to-[#F2A902] hover:shadow-lg hover:shadow-[#E66D0B]/20 transition-all cursor-pointer"
            >
              Launch Live Room ⚡
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
