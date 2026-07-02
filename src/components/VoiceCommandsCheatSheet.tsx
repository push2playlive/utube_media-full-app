import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  X, 
  Terminal, 
  Compass, 
  Music, 
  Settings, 
  Play, 
  VolumeX, 
  LayoutGrid, 
  Sparkles, 
  Zap, 
  Radio, 
  ShoppingBag,
  Mic,
  CornerDownRight
} from "lucide-react";
import { useStore } from "../store";

interface VoiceCommandsCheatSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function VoiceCommandsCheatSheet({ isOpen, onClose }: VoiceCommandsCheatSheetProps) {
  const { themeColor, setActiveTab, setPlayingSong, nextSong, prevSong, addToast } = useStore();

  const commandCategories = [
    {
      title: "Navigation Commands",
      icon: Compass,
      color: "from-blue-500 to-indigo-500",
      commands: [
        { phrase: "Navigate Home", desc: "Go to the primary video feeds", action: () => setActiveTab("home") },
        { phrase: "Open Shorts", desc: "Instantly snap to the State-of-the-Art Shorts view", action: () => setActiveTab("shorts") },
        { phrase: "Open Live", desc: "View active live streams with real-time comments", action: () => setActiveTab("live") },
        { phrase: "Open Music", desc: "Launch the immersive sound streaming app", action: () => setActiveTab("music") },
        { phrase: "Open Store", desc: "Browse emotes, memberships, and coin packages", action: () => setActiveTab("store") },
        { phrase: "Open Dashboard", desc: "Enter your full telemetry creator analytics panel", action: () => setActiveTab("dashboard") }
      ]
    },
    {
      title: "Media Controller",
      icon: Music,
      color: "from-purple-500 to-pink-500",
      commands: [
        { phrase: "Play Music", desc: "Resumes background music playback", action: () => setPlayingSong(true) },
        { phrase: "Stop Music", desc: "Pauses active streaming sound files", action: () => setPlayingSong(false) },
        { phrase: "Next Song", desc: "Skips current track in your collaborative queue", action: () => nextSong() },
        { phrase: "Previous Song", desc: "Returns to the previous queue track", action: () => prevSong() }
      ]
    },
    {
      title: "System & Style",
      icon: Settings,
      color: "from-emerald-500 to-teal-500",
      commands: [
        { phrase: "Toggle Theme", desc: "Cycles the global neon theme color through high-contrast presets", action: () => {
          const themes = ["#ec4899", "#3b82f6", "#10b981", "#a855f7", "#f59e0b", "#06b6d4"];
          const current = useStore.getState().themeColor;
          let nextIndex = 0;
          const idx = themes.indexOf(current);
          if (idx !== -1) {
            nextIndex = (idx + 1) % themes.length;
          }
          useStore.getState().setThemeColor(themes[nextIndex]);
        } },
        { phrase: "Change Theme Pink", desc: "Set the global neon glow to rose theme", action: () => useStore.getState().setThemeColor("#ec4899") },
        { phrase: "Change Theme Blue", desc: "Set the global neon glow to high-tech blue", action: () => useStore.getState().setThemeColor("#3b82f6") },
        { phrase: "Change Theme Green", desc: "Set the global neon glow to cyber green", action: () => useStore.getState().setThemeColor("#10b981") },
        { phrase: "Add Free Coins", desc: "Instantly claim +500 developer testing coins", action: () => useStore.getState().addCoins(500) }
      ]
    }
  ];

  // Sound cue feedback
  const playPop = (freq: number) => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.12);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.12);
    } catch (e) {}
  };

  const executeSimulatedAction = (phrase: string, action: () => void) => {
    playPop(780);
    action();
    addToast(`Executed voice command: "${phrase}"`, "success");
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
        {/* Backdrop glass blur */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => {
            playPop(350);
            onClose();
          }}
          className="absolute inset-0 bg-black/85 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ scale: 0.94, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.94, opacity: 0, y: 20 }}
          transition={{ type: "spring", damping: 28, stiffness: 380 }}
          className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl bg-zinc-950/95 border border-white/10 shadow-2xl p-6 md:p-8 flex flex-col scrollbar-none"
          style={{
            boxShadow: `0 0 50px -10px ${themeColor}25, inset 0 1px 0 rgba(255, 255, 255, 0.05)`
          }}
        >
          {/* Aesthetic top strip */}
          <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ backgroundColor: themeColor }} />

          {/* Close button */}
          <button
            onClick={() => {
              playPop(350);
              onClose();
            }}
            className="absolute top-5 right-5 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-all cursor-pointer border border-white/5"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Header section */}
          <div className="flex items-start gap-4 mb-6 pb-5 border-b border-white/5">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-white/5 border border-white/10 shrink-0" style={{ boxShadow: `0 0 15px -3px ${themeColor}30` }}>
              <Mic className="w-6 h-6" style={{ color: themeColor }} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-extrabold uppercase px-2 py-0.5 rounded bg-zinc-900 border border-white/5 text-zinc-400">
                  Feature Guide
                </span>
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
              </div>
              <h2 className="text-lg md:text-xl font-heading font-black text-white tracking-tight mt-1">
                Utube Voice Control Engine
              </h2>
              <p className="text-zinc-400 text-xs mt-1 leading-relaxed max-w-lg">
                Command the platform hand-free. Trigger the microphone inside search fields or active AI bot chats, and express your request using these predefined verbal phrases.
              </p>
            </div>
          </div>

          {/* Command Categories Grid */}
          <div className="space-y-6 flex-grow">
            {commandCategories.map((category) => {
              const CategoryIcon = category.icon;
              return (
                <div key={category.title} className="space-y-3">
                  <div className="flex items-center gap-2">
                    <div className={`p-1.5 rounded-lg bg-gradient-to-br ${category.color} bg-opacity-20 text-white`}>
                      <CategoryIcon className="w-4 h-4" />
                    </div>
                    <h3 className="text-xs font-black tracking-wider uppercase text-zinc-300 font-heading">
                      {category.title}
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {category.commands.map((cmd) => (
                      <motion.div
                        key={cmd.phrase}
                        whileHover={{ scale: 1.01, borderColor: `${themeColor}30` }}
                        className="p-3.5 bg-zinc-900/40 rounded-2xl border border-white/5 hover:bg-zinc-900/60 transition-all flex flex-col justify-between group relative overflow-hidden"
                      >
                        {/* Interactive glow effect */}
                        <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-white/[0.02] to-transparent pointer-events-none rounded-bl-3xl" />

                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-black text-zinc-100 font-heading group-hover:text-white flex items-center gap-1.5">
                              <CornerDownRight className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                              "{cmd.phrase}"
                            </span>
                            
                            {/* Interactive simulation badge */}
                            <button
                              onClick={() => executeSimulatedAction(cmd.phrase, cmd.action)}
                              className="text-[9px] font-mono font-black uppercase text-zinc-500 hover:text-white px-2 py-0.5 rounded border border-white/5 bg-zinc-950/80 hover:bg-zinc-900 cursor-pointer flex items-center gap-1 transition-all"
                              style={{ hoverBorderColor: themeColor }}
                              title="Simulate this command's action instantly"
                            >
                              <Zap className="w-2.5 h-2.5" />
                              Simulate
                            </button>
                          </div>
                          <p className="text-[11px] text-zinc-400 leading-relaxed font-sans pr-16">
                            {cmd.desc}
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Prompt / Sandboxing status */}
          <div className="mt-8 pt-4 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4 text-center sm:text-left">
            <div className="flex items-center gap-2.5">
              <Terminal className="w-4 h-4 text-zinc-500 font-mono" />
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                Speech recognition engine: HTML5 Web Speech API
              </span>
            </div>

            <button
              onClick={() => {
                playPop(420);
                onClose();
              }}
              className="px-5 py-2.5 rounded-xl text-xs font-black tracking-wider uppercase text-black cursor-pointer transition-all active:scale-95 shadow-md shrink-0"
              style={{
                backgroundColor: themeColor,
                boxShadow: `0 8px 20px -6px ${themeColor}40`
              }}
            >
              Acknowledge & Close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
