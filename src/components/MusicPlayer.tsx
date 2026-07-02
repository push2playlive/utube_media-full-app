import React, { useState, useRef, useEffect } from 'react';
import { useStore } from '../store';
import { 
  Play, 
  Pause, 
  SkipForward, 
  SkipBack, 
  Disc, 
  ChevronUp, 
  ChevronDown, 
  Shuffle, 
  Repeat, 
  Plus, 
  ListMusic, 
  Sparkles, 
  Volume2, 
  X,
  FolderHeart,
  Music4
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Song } from '../types';

export default function MusicPlayer() {
  const { 
    songs, 
    currentSong, 
    isPlayingSong, 
    playSong, 
    setPlayingSong, 
    nextSong, 
    prevSong, 
    themeColor,
    isMusicMinimized,
    setMusicMinimized
  } = useStore();

  const audioRef = useRef<HTMLAudioElement>(null);
  const lyricContainerRef = useRef<HTMLDivElement>(null);

  const playPop = (freq: number) => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.02, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.1);
    } catch (e) {}
  };

  // States
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);
  const [showLyricsTab, setShowLyricsTab] = useState(true);

  // Auto-audio play bindings
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlayingSong) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [isPlayingSong, currentSong]);

  // Handle source changes
  useEffect(() => {
    const audio = audioRef.current;
    if (audio && currentSong) {
      audio.load();
      if (isPlayingSong) {
        audio.play().catch(() => {});
      }
    }
  }, [currentSong]);

  // Sync lyrics scrolling active states
  useEffect(() => {
    if (!currentSong || !showLyricsTab) return;
    const activeIdx = currentSong.lyrics.findIndex(
      (ly, i) => currentTime >= ly.time && (i === currentSong.lyrics.length - 1 || currentTime < currentSong.lyrics[i + 1].time)
    );

    if (activeIdx !== -1 && lyricContainerRef.current) {
      const activeEl = lyricContainerRef.current.children[activeIdx] as HTMLElement;
      if (activeEl) {
        lyricContainerRef.current.scrollTo({
          top: activeEl.offsetTop - 120,
          behavior: 'smooth'
        });
      }
    }
  }, [currentTime, currentSong, showLyricsTab]);

  const toggleSongPlay = () => {
    setPlayingSong(!isPlayingSong);
  };

  const handleAudioTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleAudioDurationChange = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration || currentSong?.duration || 0);
    }
  };

  const handleAudioSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = val;
    }
    setCurrentTime(val);
  };

  const formatTimeMinutes = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const activeSong = currentSong || songs[0];

  return (
    <div id="music-player-view" className="w-full max-w-6xl mx-auto px-4 py-2 text-white">
      
      {/* HTML5 BACKGROUND AUDIO REPAIR PIPELINE */}
      <audio 
        ref={audioRef}
        src={activeSong.audioUrl}
        onTimeUpdate={handleAudioTimeUpdate}
        onDurationChange={handleAudioDurationChange}
        onEnded={nextSong}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: SONGS SELECTION COMPOSER (Librarian) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="font-heading font-bold text-xl tracking-tight flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-pink-500 animate-pulse" style={{ color: themeColor }} />
              Audio Sphere Library
            </h2>
            <span className="text-zinc-500 text-xs font-mono">UTUBE HQ CHIPSETS</span>
          </div>

          {/* Interactive Library Playlist Rows */}
          <div className="space-y-2.5">
            {songs.map((song) => {
              const isActive = currentSong?.id === song.id;
              return (
                <div 
                  key={song.id} 
                  onClick={() => {
                    playSong(song);
                    setMusicMinimized(false);
                  }}
                  className={`p-3.5 rounded-2xl cursor-pointer flex items-center justify-between border select-none transition-all ${
                    isActive 
                      ? 'bg-zinc-900 border-white/10' 
                      : 'bg-zinc-900/40 border-transparent hover:bg-zinc-900 hover:border-white/5'
                  }`}
                  style={{
                    boxShadow: isActive ? `0 0 20px ${themeColor}1a` : undefined
                  }}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-zinc-800 relative flex-shrink-0">
                      <img src={song.coverUrl} alt="" className="w-full h-full object-cover" />
                      {isActive && isPlayingSong && (
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                          <span className="w-2 bg-emerald-400 h-6 mx-0.5 eq-bar eq-bar-1" style={{ backgroundColor: themeColor }}></span>
                          <span className="w-2 bg-emerald-400 h-4 mx-0.5 eq-bar eq-bar-2" style={{ backgroundColor: themeColor }}></span>
                          <span className="w-2 bg-emerald-400 h-5 mx-0.5 eq-bar eq-bar-3" style={{ backgroundColor: themeColor }}></span>
                        </div>
                      )}
                    </div>
                    <div>
                      <h3 className={`text-sm font-bold truncate max-w-[180px] ${isActive ? 'text-pink-400' : 'text-zinc-200'}`} style={{ color: isActive ? themeColor : undefined }}>
                        {song.title}
                      </h3>
                      <p className="text-xs text-zinc-400 truncate max-w-[150px] mt-0.5">{song.artist}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 font-mono text-zinc-500 text-xs">
                    <span>{song.album}</span>
                    <div className="w-1.5 h-1.5 bg-zinc-700 rounded-full"></div>
                    <span>{formatTimeMinutes(song.duration)}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick interactive search recommendations */}
          <div className="p-4 rounded-2xl bg-zinc-900/20 border border-white/5">
            <span className="font-heading font-semibold text-xs tracking-wider text-zinc-400 uppercase">AI RECOMMENDED COLLABORATIONS</span>
            <div className="flex gap-2.5 flex-wrap mt-3">
              {['Midnight Coding Drive', 'Amethyst Wave Synth', 'Cosmic Relay Echoes', 'Relax Forest Ambient'].map((g) => (
                <button 
                  key={g} 
                  onClick={() => alert(`Creating procedural custom playlist for: "${g}"`)}
                  className="px-3.5 py-1.5 rounded-xl border border-white/5 bg-zinc-900 text-xs text-zinc-300 hover:text-white"
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: TAKEOVER LYRICS AND AUDIO VISUALS PANEL */}
        <div className="lg:col-span-5">
          <div className="p-5 bg-zinc-900/60 rounded-3xl border border-white/5 space-y-5 shadow-2xl relative overflow-hidden flex flex-col items-center">
            
            {/* Blurred background cover art */}
            <div className="absolute inset-0 bg-cover bg-center filter blur-3xl opacity-10 pointer-events-none select-none" style={{ backgroundImage: `url(${activeSong.coverUrl})` }} />

            <div className="flex justify-between items-center w-full z-10 pb-2 border-b border-white/5">
              <span className="font-heading font-medium text-xs text-zinc-400 flex items-center gap-1">
                <Music4 className="w-3.5 h-3.5 text-zinc-500" style={{ color: themeColor }} />
                Synchronous Soundboard
              </span>
              <div className="flex gap-1.5">
                <button 
                  onClick={() => setShowLyricsTab(true)} 
                  className={`px-3 py-1 text-xs rounded-xl font-medium ${showLyricsTab ? 'bg-white/10 text-white' : 'text-zinc-500'}`}
                >
                  Lyrics
                </button>
                <button 
                  onClick={() => setShowLyricsTab(false)} 
                  className={`px-3 py-1 text-xs rounded-xl font-medium ${!showLyricsTab ? 'bg-white/10 text-white' : 'text-zinc-500'}`}
                >
                  Visual EQ
                </button>
              </div>
            </div>

            {/* COVER ART WITH ROTATING VINYL DISC */}
            <div className="relative py-4 z-10 flex flex-col items-center select-none">
              <motion.div 
                animate={{ rotate: isPlayingSong ? 360 : 0 }}
                transition={{ repeat: Infinity, duration: 18, ease: 'linear' }}
                className="w-40 h-40 rounded-full bg-cover bg-center border-4 border-zinc-900 shadow-2xl overflow-hidden bg-black flex items-center justify-center relative shadow-[0_0_25px_#000]"
                style={{ 
                  backgroundImage: `url(${activeSong.coverUrl})`,
                  boxShadow: isPlayingSong ? `0 0 35px ${themeColor}20` : undefined
                }}
              >
                <div className="w-10 h-10 bg-black rounded-full border-4 border-zinc-900 flex items-center justify-center">
                  <div className="w-2.5 h-2.5 bg-zinc-400 rounded-full" />
                </div>
              </motion.div>
              
              <div className="text-center mt-4">
                <h3 className="font-heading font-bold text-base leading-none text-white tracking-tight">{activeSong.title}</h3>
                <p className="text-xs text-zinc-400 mt-1.5">{activeSong.artist}</p>
              </div>
            </div>

            {/* SWITCH PANEL LAYER: LYRICS OR EQUALIZER CHANNELS */}
            <div className="w-full h-44 z-10">
              {showLyricsTab ? (
                /* SYNCED LYRIC ENGINE */
                <div 
                  ref={lyricContainerRef} 
                  className="w-full h-full overflow-y-auto space-y-3 px-2 text-center scrollbar-none"
                >
                  {activeSong.lyrics.map((ly, idx) => {
                    const isPassed = currentTime >= ly.time;
                    const isCurrent = currentTime >= ly.time && (idx === activeSong.lyrics.length - 1 || currentTime < activeSong.lyrics[idx + 1].time);
                    return (
                      <p 
                        key={idx} 
                        className={`text-xs transition-all duration-300 leading-relaxed font-semibold cursor-pointer ${
                          isCurrent 
                            ? 'text-pink-400 scale-110' 
                            : isPassed ? 'text-zinc-300 opacity-60' : 'text-zinc-600 opacity-30'
                        }`}
                        style={{ color: isCurrent ? themeColor : undefined }}
                      >
                        {ly.text}
                      </p>
                    );
                  })}
                </div>
              ) : (
                /* EQUALIZER GRAPHIC PANEL */
                <div className="w-full h-full flex items-end justify-center gap-1.5 p-4 bg-black/40 border border-white/5 rounded-2xl">
                  {Array.from({ length: 16 }).map((_, i) => (
                    <motion.div
                      key={i}
                      animate={{
                        height: isPlayingSong ? [30, Math.floor(Math.random() * 110) + 20, 30] : 10
                      }}
                      transition={{
                        repeat: Infinity,
                        duration: 0.6 + i * 0.05,
                        ease: 'easeInOut'
                      }}
                      className="w-2.5 rounded-t-sm"
                      style={{ backgroundColor: themeColor }}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* PLAYBACK ACTION RIGS CONTROLS */}
            <div className="w-full space-y-3 z-10 pt-2 border-t border-white/5">
              
              {/* slider range bar */}
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] text-zinc-500 w-8 text-right">{formatTimeMinutes(currentTime)}</span>
                <input 
                  type="range"
                  min={0}
                  max={duration || activeSong.duration || 100}
                  step={1}
                  value={currentTime}
                  onChange={handleAudioSeek}
                  className="flex-grow accent-white bg-zinc-800 h-1 rounded-full appearance-none outline-none cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, ${themeColor} 0%, ${themeColor} ${(currentTime / (duration || activeSong.duration || 100)) * 100}%, #27272a ${(currentTime / (duration || activeSong.duration || 100)) * 100}%, #27272a 100%)`
                  }}
                />
                <span className="font-mono text-[10px] text-zinc-500 w-8">{formatTimeMinutes(duration || activeSong.duration)}</span>
              </div>

              {/* loop, shuffle, plays icons */}
              <div className="flex items-center justify-around">
                <button 
                  onClick={() => { setIsShuffle(!isShuffle); playPop(440); }}
                  className={`p-1.5 transition-all text-zinc-500 hover:text-white ${isShuffle ? 'text-zinc-200' : ''}`}
                >
                  <Shuffle className="w-4 h-4" style={{ color: isShuffle ? themeColor : undefined }} />
                </button>

                <button onClick={prevSong} className="p-1.5 text-zinc-300 hover:text-white transition-all cursor-pointer">
                  <SkipBack className="w-5 h-5 fill-zinc-300 hover:fill-white" />
                </button>

                <button 
                  onClick={toggleSongPlay} 
                  className="w-11 h-11 rounded-full flex items-center justify-center text-black shadow-lg cursor-pointer hover:scale-105 active:scale-95 transition-all"
                  style={{ backgroundColor: themeColor }}
                >
                  {isPlayingSong ? <Pause className="w-5 h-5 fill-black" /> : <Play className="w-5 h-5 ml-0.5 fill-black" />}
                </button>

                <button onClick={nextSong} className="p-1.5 text-zinc-300 hover:text-white transition-all cursor-pointer">
                  <SkipForward className="w-5 h-5 fill-zinc-300 hover:fill-white" />
                </button>

                <button 
                  onClick={() => { setIsRepeat(!isRepeat); playPop(480); }}
                  className={`p-1.5 transition-all text-zinc-500 hover:text-white ${isRepeat ? 'text-zinc-200' : ''}`}
                >
                  <Repeat className="w-4 h-4" style={{ color: isRepeat ? themeColor : undefined }} />
                </button>
              </div>

            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
export function MicroMusicBar() {
  const { currentSong, isPlayingSong, setPlayingSong, setMusicMinimized, themeColor } = useStore();
  if (!currentSong) return null;

  return (
    <div id="micro-music-bar" className="fixed bottom-0 left-0 md:left-64 right-0 h-14 bg-zinc-950/90 backdrop-blur-md border-t border-white/5 z-40 flex items-center justify-between px-4">
      <div className="flex items-center gap-3 cursor-pointer" onClick={() => setMusicMinimized(false)}>
        <div className="w-9 h-9 rounded-lg overflow-hidden bg-zinc-800 relative">
          <img src={currentSong.coverUrl} alt="CoverArt" className="w-full h-full object-cover" />
          {isPlayingSong && (
            <div className="absolute inset-x-0 bottom-0 top-1/2 bg-black/50 flex justify-center items-end py-1">
              <span className="w-0.5 bg-emerald-400 h-2 mx-px animate-bounce"></span>
              <span className="w-0.5 bg-emerald-400 h-3 mx-px animate-bounce" style={{ animationDelay: '0.15s' }}></span>
            </div>
          )}
        </div>
        <div>
          <p className="text-xs font-bold text-white tracking-tight leading-none truncate max-w-[120px] sm:max-w-[180px]">{currentSong.title}</p>
          <p className="text-[10px] text-zinc-500 leading-none mt-1 truncate max-w-[100px]">{currentSong.artist}</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button 
          onClick={() => {
            setPlayingSong(!isPlayingSong);
            const audioCtx = new AudioContext();
            const osc = audioCtx.createOscillator();
            osc.connect(audioCtx.destination);
            osc.start();
            osc.stop(0.15);
          }}
          className="p-1 rounded-full text-black"
          style={{ backgroundColor: themeColor }}
        >
          {isPlayingSong ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </button>
        <button 
          onClick={() => { useStore.getState().nextSong(); }}
          className="text-zinc-400 hover:text-white"
        >
          <SkipForward className="w-4 h-4 fill-zinc-400 hover:fill-white" />
        </button>
        <button 
          onClick={() => setMusicMinimized(false)}
          className="text-zinc-400 hover:text-white border border-white/10 px-2 py-0.5 rounded text-[10px]"
        >
          Expand
        </button>
      </div>
    </div>
  );
}
