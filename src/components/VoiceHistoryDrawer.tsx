import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Mic, Sparkles, Copy, Check, Play, Trash2, Terminal, Volume2, HelpCircle } from "lucide-react";
import { useStore } from "../store";
import { executeVoiceCommandAndLog } from "../utils/voiceCommands";

interface VoiceHistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function VoiceHistoryDrawer({ isOpen, onClose }: VoiceHistoryDrawerProps) {
  const { themeColor, voiceHistory, clearVoiceHistory, addToast } = useStore();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Soft sci-fi sound cue for actions
  const playSound = (type: 'copy' | 'clear' | 'execute') => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      if (type === 'copy') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, audioCtx.currentTime);
        osc.frequency.setValueAtTime(1200, audioCtx.currentTime + 0.08);
        gainNode.gain.setValueAtTime(0.03, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.2);
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.2);
      } else if (type === 'clear') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(440, audioCtx.currentTime);
        osc.frequency.linearRampToValueAtTime(220, audioCtx.currentTime + 0.3);
        gainNode.gain.setValueAtTime(0.03, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.3);
      } else if (type === 'execute') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
        osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.1); // A5
        osc.frequency.setValueAtTime(1174.66, audioCtx.currentTime + 0.2); // D6
        gainNode.gain.setValueAtTime(0.04, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.45);
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.45);
      }
    } catch (e) {}
  };

  const handleCopyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    playSound('copy');
    addToast('Copied to Clipboard!', 'success');
    setTimeout(() => {
      setCopiedId(null);
    }, 1500);
  };

  const handleReIssue = (text: string) => {
    playSound('execute');
    executeVoiceCommandAndLog(text);
  };

  const handleClear = () => {
    if (window.confirm("Are you sure you want to clear your entire voice transcript history?")) {
      clearVoiceHistory();
      playSound('clear');
      addToast('Voice commands log cleared.', 'info');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop Blur Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] cursor-pointer"
          />

          {/* Right Sliding Glassmorphism Drawer */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-[420px] bg-black/90 backdrop-blur-xl border-l border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.8)] z-[101] flex flex-col overflow-hidden"
          >
            {/* Header section */}
            <div className="p-5 border-b border-white/5 flex justify-between items-center bg-zinc-950/40">
              <div className="flex items-center gap-2.5">
                <div 
                  className="w-8 h-8 rounded-lg flex items-center justify-center border border-white/10"
                  style={{ boxShadow: `0 0 10px ${themeColor}22`, borderColor: `${themeColor}44` }}
                >
                  <Terminal className="w-4 h-4" style={{ color: themeColor }} />
                </div>
                <div>
                  <h2 className="font-heading font-bold text-base text-white tracking-tight">Voice Logs Console</h2>
                  <p className="text-[11px] text-zinc-400 font-sans">Recent transcriptions and triggers</p>
                </div>
              </div>
              
              <div className="flex items-center gap-1">
                {voiceHistory.length > 0 && (
                  <button
                    onClick={handleClear}
                    className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-white/[0.04] transition-all cursor-pointer"
                    title="Clear All Logs"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.04] transition-all cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* List Body */}
            <div className="flex-grow overflow-y-auto p-5 space-y-4 custom-scrollbar">
              {voiceHistory.length === 0 ? (
                /* Empty State */
                <div className="h-full flex flex-col items-center justify-center text-center px-4">
                  <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="w-16 h-16 rounded-full bg-zinc-900/60 flex items-center justify-center border border-white/5 mb-4 relative"
                  >
                    <div className="absolute inset-0 rounded-full animate-ping bg-white/5" />
                    <Mic className="w-6 h-6 text-zinc-500" />
                  </motion.div>
                  <h3 className="font-heading font-semibold text-sm text-zinc-300">No voice logs captured</h3>
                  <p className="text-xs text-zinc-500 max-w-xs mt-1.5 leading-relaxed">
                    Commands spoken via the top search microphone or assistant chat are securely logged here for rapid re-issue and copying.
                  </p>
                  <div className="mt-6 p-4 rounded-xl border border-white/5 bg-white/[0.02] text-left w-full max-w-sm">
                    <span className="text-[10px] text-zinc-400 font-mono block mb-2 uppercase tracking-widest flex items-center gap-1.5">
                      <HelpCircle className="w-3 h-3" style={{ color: themeColor }} /> Suggested Commands
                    </span>
                    <ul className="text-xs text-zinc-400 space-y-1.5 list-disc pl-4 font-sans">
                      <li><code className="text-white">"Navigate Home"</code></li>
                      <li><code className="text-white">"Open Music"</code></li>
                      <li><code className="text-white">"Stop Music"</code> or <code className="text-white">"Next Song"</code></li>
                      <li><code className="text-white">"Toggle Theme"</code></li>
                    </ul>
                  </div>
                </div>
              ) : (
                /* List of Logs */
                <motion.div 
                  layout
                  className="space-y-3.5"
                >
                  {voiceHistory.map((item, index) => {
                    const isCommand = item.isCommand;
                    const actionName = item.commandAction;

                    return (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: Math.min(index * 0.04, 0.3) }}
                        className="group p-3.5 rounded-xl border border-white/5 bg-zinc-900/40 hover:bg-zinc-900/95 transition-all flex flex-col justify-between gap-3 relative overflow-hidden"
                      >
                        {/* Background subtle neon glow for active items */}
                        {isCommand && (
                          <div 
                            className="absolute -right-20 -bottom-20 w-40 h-40 rounded-full blur-[80px] pointer-events-none opacity-[0.06]"
                            style={{ backgroundColor: themeColor }}
                          />
                        )}

                        <div className="flex justify-between items-start gap-2.5">
                          {/* Left icon indicators */}
                          <div className="flex gap-3 items-start">
                            <div className={`p-1.5 rounded-lg border shrink-0 mt-0.5 ${
                              isCommand 
                                ? 'bg-zinc-950 text-white' 
                                : 'bg-zinc-950/20 text-zinc-400 border-white/5'
                            }`}
                            style={isCommand ? { borderColor: `${themeColor}33`, color: themeColor } : undefined}
                            >
                              {isCommand ? (
                                <Sparkles className="w-3.5 h-3.5" />
                              ) : (
                                <Mic className="w-3.5 h-3.5" />
                              )}
                            </div>

                            {/* Transcript Content */}
                            <div className="space-y-1">
                              <p className="text-sm font-medium text-zinc-100 group-hover:text-white leading-snug tracking-tight">
                                "{item.text}"
                              </p>
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-[10px] text-zinc-500">
                                  {item.timestamp}
                                </span>
                                <span className="text-zinc-700 font-mono text-[9px]">•</span>
                                <span className={`px-1.5 py-0.5 rounded text-[9px] font-medium tracking-tight font-sans ${
                                  isCommand 
                                    ? 'bg-white/[0.04] text-zinc-300 border border-white/5' 
                                    : 'bg-zinc-900 text-zinc-500 border border-transparent'
                                }`}>
                                  {isCommand ? `Command: ${actionName}` : "Voice Search / Speech"}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Hover Action Row */}
                        <div className="flex items-center justify-end gap-2 pt-1 border-t border-white/[0.03]">
                          <button
                            onClick={() => handleCopyText(item.id, item.text)}
                            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-sans font-medium text-zinc-400 hover:text-white hover:bg-white/[0.04] transition-all cursor-pointer"
                            title="Copy Transcript"
                          >
                            {copiedId === item.id ? (
                              <>
                                <Check className="w-3 h-3 text-green-400" />
                                <span className="text-green-400">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>

                          <button
                            onClick={() => handleReIssue(item.text)}
                            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-sans font-medium text-zinc-400 hover:text-white hover:bg-white/[0.04] transition-all cursor-pointer relative overflow-hidden"
                            style={{ color: themeColor }}
                            title="Execute Command Again"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            <span>Re-run</span>
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </motion.div>
              )}
            </div>

            {/* Footer console note */}
            <div className="p-4 border-t border-white/5 bg-zinc-950/60 flex items-center justify-between text-[11px] text-zinc-500 font-sans">
              <span className="flex items-center gap-1.5">
                <Volume2 className="w-3 h-3" /> Audio feedback active
              </span>
              <span>{voiceHistory.length} logs active</span>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
