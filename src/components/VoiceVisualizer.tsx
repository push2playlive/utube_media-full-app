import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Mic, MicOff, Sparkles, Volume2, HelpCircle, Sliders } from "lucide-react";
import { useStore } from "../store";
import { getCommandDescription } from "../utils/voiceCommands";
import VoiceCommandsCheatSheet from "./VoiceCommandsCheatSheet";

interface VoiceVisualizerProps {
  isOpen: boolean;
  onClose: () => void;
  onTranscript: (text: string) => void;
  title?: string;
}

export default function VoiceVisualizer({
  isOpen,
  onClose,
  onTranscript,
  title = "AI Voice Input"
}: VoiceVisualizerProps) {
  const { themeColor } = useStore();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [status, setStatus] = useState<"connecting" | "listening" | "processing" | "error">("connecting");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [micVolume, setMicVolume] = useState(0);
  const [micAllowed, setMicAllowed] = useState<boolean | null>(null);
  const [showCheatSheet, setShowCheatSheet] = useState(false);

  // Persistent settings for microphone gate threshold and visualization gain
  const [threshold, setThreshold] = useState<number>(() => {
    const saved = localStorage.getItem("utube_voice_threshold");
    return saved ? Number(saved) : 12;
  });
  const [gain, setGain] = useState<number>(() => {
    const saved = localStorage.getItem("utube_voice_gain");
    return saved ? Number(saved) : 1.3;
  });
  const [showSettings, setShowSettings] = useState(false);

  const thresholdRef = useRef(threshold);
  const gainRef = useRef(gain);

  useEffect(() => {
    thresholdRef.current = threshold;
    localStorage.setItem("utube_voice_threshold", String(threshold));
  }, [threshold]);

  useEffect(() => {
    gainRef.current = gain;
    localStorage.setItem("utube_voice_gain", String(gain));
  }, [gain]);

  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameId = useRef<number | null>(null);
  const recognitionRef = useRef<any>(null);

  // Sound cue generator for high-fidelity interactive feel
  const playBeep = (freq: number, duration = 0.1) => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gainNode.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {}
  };

  // Intercept and route real-time voice commands directly to the state machine
  const checkVoiceCommand = (text: string): boolean => {
    const t = text.toLowerCase().trim();
    const store = useStore.getState();
    const { 
      setActiveTab, 
      setPlayingSong, 
      nextSong, 
      prevSong, 
      setThemeColor, 
      addCoins, 
      addToast,
      addVoiceHistory
    } = store;

    const desc = getCommandDescription(text);
    if (desc) {
      if (t.includes("navigate home") || t.includes("go to home") || t.includes("go home")) {
        setActiveTab("home");
        addToast('Navigated Home via Voice Command', 'success');
      } else if (t.includes("open shorts") || t.includes("go to shorts")) {
        setActiveTab("shorts");
        addToast('Opened Shorts via Voice Command', 'success');
      } else if (t.includes("open live") || t.includes("go to live")) {
        setActiveTab("live");
        addToast('Opened Live Streams via Voice Command', 'success');
      } else if (t.includes("open music") || t.includes("go to music")) {
        setActiveTab("music");
        addToast('Opened Music App via Voice Command', 'success');
      } else if (t.includes("open store") || t.includes("go to store")) {
        setActiveTab("store");
        addToast('Opened Store via Voice Command', 'success');
      } else if (t.includes("open dashboard") || t.includes("go to dashboard")) {
        setActiveTab("dashboard");
        addToast('Opened Analytics Dashboard via Voice Command', 'success');
      } else if (t.includes("play music") || t.includes("resume music")) {
        setPlayingSong(true);
        addToast('Resumed Music Playback via Voice Command', 'success');
      } else if (t.includes("stop music") || t.includes("pause music")) {
        setPlayingSong(false);
        addToast('Paused Music Playback via Voice Command', 'success');
      } else if (t.includes("next song") || t.includes("skip song")) {
        nextSong();
        addToast('Skipped Song via Voice Command', 'success');
      } else if (t.includes("previous song") || t.includes("back song")) {
        prevSong();
        addToast('Played Previous Song via Voice Command', 'success');
      } else if (t.includes("toggle theme") || t.includes("cycle theme") || t.includes("next theme") || (t.includes("change theme") && !t.includes("pink") && !t.includes("blue") && !t.includes("green"))) {
        const themes = ["#ec4899", "#3b82f6", "#10b981", "#a855f7", "#f59e0b", "#06b6d4"];
        const current = store.themeColor;
        let nextIndex = 0;
        const idx = themes.indexOf(current);
        if (idx !== -1) {
          nextIndex = (idx + 1) % themes.length;
        }
        const nextColor = themes[nextIndex];
        setThemeColor(nextColor);
        addToast(`Cycled Theme Neon Color via Voice Command`, 'success');
      } else if (t.includes("theme pink") || t.includes("change theme pink")) {
        setThemeColor("#ec4899");
        addToast('Applied Rose Pink Theme via Voice Command', 'success');
      } else if (t.includes("theme blue") || t.includes("change theme blue")) {
        setThemeColor("#3b82f6");
        addToast('Applied Cyber Blue Theme via Voice Command', 'success');
      } else if (t.includes("theme green") || t.includes("change theme green")) {
        setThemeColor("#10b981");
        addToast('Applied Neon Green Theme via Voice Command', 'success');
      } else if (t.includes("add free coins") || t.includes("give me coins")) {
        addCoins(500);
        addToast('Claimed +500 developer points via Voice Command', 'success');
      }
      addVoiceHistory(text, true, desc);
      return true;
    }
    return false;
  };

  useEffect(() => {
    if (!isOpen) return;

    // 1. Initialize Speech Recognition
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      try {
        const rec = new SpeechRecognition();
        rec.continuous = false;
        rec.interimResults = true;
        rec.lang = "en-US";

        rec.onstart = () => {
          setStatus("listening");
          playBeep(640, 0.15);
        };

        rec.onresult = (event: any) => {
          let currentInterim = "";
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              const resultText = event.results[i][0].transcript;
              
              // Direct Command Interceptor check
              const isCmd = checkVoiceCommand(resultText);
              if (isCmd) {
                playBeep(880, 0.1);
                onClose();
                return;
              }

              useStore.getState().addVoiceHistory(resultText, false, "Voice Input");
              onTranscript(resultText);
              playBeep(880, 0.1);
              onClose();
              return;
            } else {
              currentInterim += event.results[i][0].transcript;
            }
          }
          setInterimTranscript(currentInterim);
        };

        rec.onerror = (e: any) => {
          console.error("Speech Recognition error:", e);
          if (e.error === "not-allowed") {
            setMicAllowed(false);
          }
          setStatus("error");
        };

        rec.onend = () => {
          // If ended without final result, check if we have any interim to submit
          if (interimTranscript.trim()) {
            const isCmd = checkVoiceCommand(interimTranscript);
            if (!isCmd) {
              useStore.getState().addVoiceHistory(interimTranscript, false, "Voice Input");
              onTranscript(interimTranscript);
            }
            onClose();
          } else {
            setStatus("processing");
            setTimeout(() => {
              onClose();
            }, 1000);
          }
        };

        recognitionRef.current = rec;
        rec.start();
      } catch (err) {
        console.error("Failed to construct SpeechRecognition", err);
      }
    } else {
      setStatus("error");
    }

    // 2. Initialize Web Audio API for the Canvas Visualizer
    const initAudioVisuals = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        setMicAllowed(true);

        const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
        const audioCtx = new AudioCtxClass();
        audioContextRef.current = audioCtx;

        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        analyserRef.current = analyser;

        // Start drawing loop
        drawVisuals();
      } catch (err) {
        console.warn("Microphone access declined for audio visualizer, falling back to simulation.", err);
        setMicAllowed(false);
        drawSimulatedVisuals();
      }
    };

    initAudioVisuals();

    return () => {
      // Cleanup all resources
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {}
      }
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (audioContextRef.current) {
        try {
          audioContextRef.current.close();
        } catch (e) {}
      }
    };
  }, [isOpen]);

  // Real Web Audio API Drawing Loop
  const drawVisuals = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const analyser = analyserRef.current;
    if (!ctx || !analyser) return;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      if (!canvasRef.current) return;
      animationFrameId.current = requestAnimationFrame(draw);

      const width = canvas.width;
      const height = canvas.height;

      analyser.getByteFrequencyData(dataArray);

      // Calculate average volume to pulse background glow
      let sum = 0;
      for (let i = 0; i < bufferLength; i++) {
        sum += dataArray[i];
      }
      const rawAverage = sum / bufferLength;

      // Apply ambient noise gate threshold and gain calibration
      let adjustedVolume = 0;
      const currentThres = thresholdRef.current;
      const currentGain = gainRef.current;
      if (rawAverage >= currentThres) {
        adjustedVolume = (rawAverage - currentThres) * currentGain;
      }
      setMicVolume(adjustedVolume);

      ctx.clearRect(0, 0, width, height);

      // Draw background glow grid
      ctx.strokeStyle = "rgba(255, 255, 255, 0.03)";
      ctx.lineWidth = 1;
      const gridSpacing = 20;
      for (let x = 0; x < width; x += gridSpacing) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSpacing) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw beautiful circular sound pulses in center
      const centerX = width / 2;
      const centerY = height / 2;
      const baseRadius = 45;
      const pulseRadius = baseRadius + (adjustedVolume * 0.4);

      // Radial neon gradient
      const radialGrad = ctx.createRadialGradient(centerX, centerY, baseRadius * 0.5, centerX, centerY, pulseRadius * 1.5);
      radialGrad.addColorStop(0, `${themeColor}20`);
      radialGrad.addColorStop(0.5, `${themeColor}08`);
      radialGrad.addColorStop(1, "transparent");

      ctx.fillStyle = radialGrad;
      ctx.beginPath();
      ctx.arc(centerX, centerY, pulseRadius * 1.5, 0, 2 * Math.PI);
      ctx.fill();

      // Outer thin pulsing ring
      ctx.strokeStyle = `${themeColor}60`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(centerX, centerY, pulseRadius, 0, 2 * Math.PI);
      ctx.stroke();

      // Cybernetic crosshairs
      ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(centerX - pulseRadius - 10, centerY);
      ctx.lineTo(centerX - pulseRadius - 2, centerY);
      ctx.moveTo(centerX + pulseRadius + 2, centerY);
      ctx.lineTo(centerX + pulseRadius + 10, centerY);
      ctx.moveTo(centerX, centerY - pulseRadius - 10);
      ctx.lineTo(centerX, centerY - pulseRadius - 2);
      ctx.moveTo(centerX, centerY + pulseRadius + 2);
      ctx.lineTo(centerX, centerY + pulseRadius + 10);
      ctx.stroke();

      // Draw beautiful dynamic waveform bars at the bottom
      const barWidth = 3;
      const barGap = 2;
      const barCount = 45;
      const startX = (width - (barCount * (barWidth + barGap))) / 2;

      ctx.fillStyle = themeColor;
      for (let i = 0; i < barCount; i++) {
        // Map frequency bins to bars symmetrically
        const dataIndex = Math.floor(Math.abs(i - barCount / 2) * (bufferLength / (barCount / 2)));
        const value = dataArray[dataIndex] || 0;

        // Apply noise gate to frequency bins
        let adjustedBinValue = 0;
        if (value >= currentThres) {
          adjustedBinValue = (value - currentThres) * currentGain;
        }

        const percent = Math.min(1, adjustedBinValue / 255);
        const barHeight = Math.max(4, percent * (height * 0.5));

        const x = startX + i * (barWidth + barGap);
        const y = height - barHeight - 15;

        // Create elegant round corner bars
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, 2);
        ctx.fill();
      }
    };

    draw();
  };

  // Resilient Simulated Fallback Draw Loop (in case mic access is blocked or not allowed)
  const drawSimulatedVisuals = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let time = 0;

    const drawSim = () => {
      if (!canvasRef.current) return;
      animationFrameId.current = requestAnimationFrame(drawSim);

      const width = canvas.width;
      const height = canvas.height;
      time += 0.08;

      // Simulated volume peaks
      const simulatedVolumeRaw = Math.abs(Math.sin(time * 0.5) * 40 + Math.cos(time * 1.1) * 20 + 30);
      
      let adjustedSimulated = 0;
      const currentThres = thresholdRef.current;
      const currentGain = gainRef.current;
      if (simulatedVolumeRaw >= currentThres) {
        adjustedSimulated = (simulatedVolumeRaw - currentThres) * currentGain;
      }
      setMicVolume(adjustedSimulated);

      ctx.clearRect(0, 0, width, height);

      // Draw background grid
      ctx.strokeStyle = "rgba(255, 255, 255, 0.02)";
      ctx.lineWidth = 1;
      const gridSpacing = 20;
      for (let x = 0; x < width; x += gridSpacing) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSpacing) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      const centerX = width / 2;
      const centerY = height / 2;
      const baseRadius = 45;
      const pulseRadius = baseRadius + (adjustedSimulated * 0.3);

      // Draw background simulated pulsing glow
      const radialGrad = ctx.createRadialGradient(centerX, centerY, baseRadius * 0.5, centerX, centerY, pulseRadius * 1.4);
      radialGrad.addColorStop(0, `${themeColor}15`);
      radialGrad.addColorStop(0.5, `${themeColor}05`);
      radialGrad.addColorStop(1, "transparent");

      ctx.fillStyle = radialGrad;
      ctx.beginPath();
      ctx.arc(centerX, centerY, pulseRadius * 1.4, 0, 2 * Math.PI);
      ctx.fill();

      // Glowing simulated ring
      ctx.strokeStyle = `${themeColor}40`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(centerX, centerY, pulseRadius, 0, 2 * Math.PI);
      ctx.stroke();

      // Render a gorgeous virtual double sine-wave in center
      ctx.strokeStyle = themeColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x < width; x++) {
        const relativeX = x - centerX;
        // Apply envelope so the wave pinches beautifully at edges
        const envelope = Math.exp(-Math.pow(relativeX / 100, 2));
        const y = centerY + Math.sin(x * 0.06 + time) * (adjustedSimulated * 0.5) * envelope;
        
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Draw a second phase-shifted neon wave
      ctx.strokeStyle = `${themeColor}50`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x < width; x++) {
        const relativeX = x - centerX;
        const envelope = Math.exp(-Math.pow(relativeX / 100, 2));
        const y = centerY + Math.sin(x * 0.08 - time * 1.2) * (adjustedSimulated * 0.3) * envelope;
        
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };

    drawSim();
  };

  if (!isOpen) return null;

  return (
    <>
      <AnimatePresence>
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          {/* Darkened backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              playBeep(350, 0.1);
              onClose();
            }}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
          />

          {/* Modal Window */}
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 15 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 15 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            className="relative w-full max-w-sm overflow-hidden rounded-3xl bg-zinc-950/95 border border-white/10 shadow-2xl p-6 flex flex-col items-center"
            style={{
              boxShadow: `0 0 40px -15px ${themeColor}40, inset 0 1px 0 rgba(255, 255, 255, 0.05)`
            }}
          >
            {/* Top aesthetic color indicators */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-[3px] rounded-b-full" style={{ backgroundColor: themeColor }} />

            {/* Help / Cheat Sheet button */}
            <button
              onClick={() => {
                playBeep(420, 0.1);
                setShowCheatSheet(true);
              }}
              className="absolute top-4 left-4 p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-all cursor-pointer border border-white/5"
              title="Show Supported Voice Commands Cheat Sheet"
            >
              <HelpCircle className="w-4 h-4" style={{ color: themeColor }} />
            </button>

            {/* Sensitivity Settings Toggle */}
            <button
              onClick={() => {
                playBeep(420, 0.1);
                setShowSettings(!showSettings);
              }}
              className="absolute top-4 left-14 p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-all cursor-pointer border border-white/5"
              style={{ color: showSettings ? themeColor : undefined }}
              title="Acoustic Calibration & Sensitivity Settings"
            >
              <Sliders className="w-4 h-4" />
            </button>

            {/* Close button */}
            <button
              onClick={() => {
                playBeep(350, 0.1);
                onClose();
              }}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-all cursor-pointer border border-white/5"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Title & Status */}
            <div className="text-center mt-2 mb-4">
              <h3 className="text-xs font-black tracking-widest uppercase text-zinc-400 font-heading flex items-center justify-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" style={{ color: themeColor }} />
                {title}
              </h3>
              
              <div className="flex items-center justify-center gap-1.5 mt-2">
                <span className={`w-1.5 h-1.5 rounded-full ${
                  status === "listening" ? "bg-rose-500 animate-ping" :
                  status === "processing" ? "bg-cyan-500 animate-pulse" :
                  status === "error" ? "bg-amber-500" : "bg-zinc-600"
                }`} />
                <span className="text-[10px] font-mono uppercase font-bold text-zinc-500 tracking-wider">
                  {status === "connecting" ? "Establishing Mic Feed..." :
                   status === "listening" ? "Listening to Vocal Input..." :
                   status === "processing" ? "Synthesizing Audio Payload..." :
                   "Speech Engine Unavailable"}
                </span>
              </div>
            </div>

            {/* Visualizer Canvas Area */}
            <div className="w-full aspect-[4/3] bg-black/40 rounded-2xl border border-white/5 relative overflow-hidden flex items-center justify-center">
              <canvas
                ref={canvasRef}
                width={320}
                height={220}
                className="w-full h-full block"
              />

              {/* Glowing Icon in center */}
              <div 
                className="absolute pointer-events-none w-14 h-14 rounded-full flex items-center justify-center bg-black/50 border border-white/10 transition-transform duration-75 shadow-inner"
                style={{
                  borderColor: status === "listening" ? `${themeColor}40` : "rgba(255,255,255,0.1)",
                  transform: `scale(${1 + (micVolume * 0.0015)})`
                }}
              >
                {status === "listening" ? (
                  <Mic className="w-5 h-5" style={{ color: themeColor }} />
                ) : status === "error" ? (
                  <MicOff className="w-5 h-5 text-amber-500" />
                ) : (
                  <Volume2 className="w-5 h-5 text-zinc-500 animate-pulse" />
                )}
              </div>

              {/* Simulated overlay prompt if no mic allowed */}
              {micAllowed === false && (
                <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center p-4 text-center">
                  <MicOff className="w-8 h-8 text-amber-500 mb-2" />
                  <span className="text-[10px] font-mono text-amber-500 font-extrabold uppercase">Mic Permission Needed</span>
                  <p className="text-[9px] text-zinc-400 mt-1 max-w-[200px] leading-relaxed">
                    Provide browser mic privileges. Falling back to synthetic vector simulation loop.
                  </p>
                  <button
                    onClick={async () => {
                      try {
                        await navigator.mediaDevices.getUserMedia({ audio: true });
                        window.location.reload();
                      } catch (e) {}
                    }}
                    className="mt-3 px-3 py-1 bg-amber-500/10 hover:bg-amber-500 hover:text-black border border-amber-500/20 text-amber-400 text-[9px] font-black tracking-widest uppercase rounded-lg transition-all cursor-pointer"
                  >
                    Request Again
                  </button>
                </div>
              )}
            </div>

            {/* Interactive Calibration Drawer */}
            <AnimatePresence>
              {showSettings && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="w-full mt-4 p-4 rounded-2xl bg-zinc-900/80 border border-white/5 overflow-hidden text-left"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <Sliders className="w-4 h-4 text-zinc-400" style={{ color: themeColor }} />
                    <span className="text-[10px] font-black font-heading uppercase text-white tracking-wider">
                      Acoustics & Calibration
                    </span>
                  </div>

                  <div className="space-y-4 text-left">
                    {/* Slider 1: Noise Gate Threshold */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="font-bold text-zinc-300">Ambient Noise Gate Filter</span>
                        <span className="font-mono text-zinc-400 font-bold">{threshold} dB</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="50"
                        step="1"
                        value={threshold}
                        onChange={(e) => setThreshold(Number(e.target.value))}
                        className="w-full h-1.5 bg-black rounded-lg appearance-none cursor-pointer outline-none"
                        style={{ accentColor: themeColor }}
                      />
                      <p className="text-[9px] text-zinc-500 leading-normal">
                        Sets noise floor cut-off. Increase to block continuous fan or white background noise.
                      </p>
                    </div>

                    {/* Slider 2: Gain Multiplier */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="font-bold text-zinc-300">Visualizer Amplitude Gain</span>
                        <span className="font-mono text-zinc-400 font-bold">{gain.toFixed(1)}x</span>
                      </div>
                      <input
                        type="range"
                        min="0.5"
                        max="3.0"
                        step="0.1"
                        value={gain}
                        onChange={(e) => setGain(Number(e.target.value))}
                        className="w-full h-1.5 bg-black rounded-lg appearance-none cursor-pointer outline-none"
                        style={{ accentColor: themeColor }}
                      />
                      <p className="text-[9px] text-zinc-500 leading-normal">
                        Framer amplitude scaler. Increase to boost visual wave bounce if speak level is low.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Real-time speech transcript output box */}
            <div className="w-full mt-4 p-3 bg-black/40 border border-white/5 rounded-2xl min-h-[56px] flex flex-col justify-center">
              {interimTranscript ? (
                <p className="text-xs text-white text-center leading-relaxed font-sans italic">
                  "{interimTranscript}"
                </p>
              ) : (
                <p className="text-[10px] text-zinc-500 text-center font-mono uppercase tracking-wide">
                  Speak now...
                </p>
              )}
            </div>

            {/* Guidelines */}
            <p className="text-[9px] text-zinc-600 font-mono text-center mt-3 select-none">
              Speech automatically terminates and transcribes upon silence.
            </p>
          </motion.div>
        </div>
      </AnimatePresence>

      {/* Voice Commands Cheat Sheet Overlay */}
      <VoiceCommandsCheatSheet 
        isOpen={showCheatSheet}
        onClose={() => setShowCheatSheet(false)}
      />
    </>
  );
}
