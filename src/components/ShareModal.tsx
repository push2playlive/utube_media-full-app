import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Copy, 
  Check, 
  Send, 
  MessageSquare, 
  Facebook, 
  Twitter, 
  Mail, 
  Globe, 
  Share2, 
  Sparkles,
  QrCode
} from 'lucide-react';
import { useStore } from '../store';

export default function ShareModal() {
  const { sharingVideo, setSharingVideo, themeColor, addToast, logVideoShare } = useStore();
  const [copied, setCopied] = useState(false);
  const [showQR, setShowQR] = useState(false);

  if (!sharingVideo) return null;

  // Custom synth sound generator for cyberpunk click feel
  const playClack = (freq: number, type: 'sine' | 'triangle' = 'sine') => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.15);
    } catch (e) {
      // Audio context block safeguard
    }
  };

  // Generate dynamic URL
  const shareUrl = `${window.location.origin}?v=${sharingVideo.id}`;
  const shareTitle = `Watch "${sharingVideo.title}" on Utube Media - Next Gen Video Platform!`;

  // Social share configs
  const socialShares = [
    {
      name: 'X / Twitter',
      icon: Twitter,
      color: '#1DA1F2',
      bg: 'rgba(29, 161, 242, 0.1)',
      url: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareTitle)}&url=${encodeURIComponent(shareUrl)}`,
      customIcon: (props: any) => (
        <svg viewBox="0 0 24 24" className={props.className} style={props.style} fill="currentColor">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
        </svg>
      )
    },
    {
      name: 'Discord',
      icon: Send,
      color: '#5865F2',
      bg: 'rgba(88, 101, 242, 0.1)',
      url: `https://discord.com/channels/@me`,
      customIcon: (props: any) => (
        <svg viewBox="0 0 24 24" className={props.className} style={props.style} fill="currentColor">
          <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.03c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.03A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.894.077.077 0 0 0-.041-.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.156-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.156 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.156-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.156 2.418z"/>
        </svg>
      )
    },
    {
      name: 'Reddit',
      icon: Send,
      color: '#FF4500',
      bg: 'rgba(255, 69, 0, 0.1)',
      url: `https://www.reddit.com/submit?url=${encodeURIComponent(shareUrl)}&title=${encodeURIComponent(shareTitle)}`,
      customIcon: (props: any) => (
        <svg viewBox="0 0 24 24" className={props.className} style={props.style} fill="currentColor">
          <path d="M24 11.5c0-1.65-1.35-3-3-3-.96 0-1.86.48-2.42 1.24-1.64-1-3.85-1.64-6.29-1.72l1.3-4.14 4.19 1c.02.99.83 1.8 1.84 1.8 1.02 0 1.85-.83 1.85-1.85s-.83-1.85-1.85-1.85c-.75 0-1.4.45-1.69 1.1l-4.59-1.1c-.26-.06-.52.11-.58.38l-1.44 4.6c-2.48.04-4.73.68-6.39 1.7-1.43-.8-3.07-.15-3.32 1.43z M12 18c-3.18 0-5.75-1.25-5.75-2.75 0-.14.11-.25.25-.25h11c.14 0 .25.11.25.25 0 1.5-2.57 2.75-5.75 2.75z"/>
        </svg>
      )
    },
    {
      name: 'Telegram',
      icon: Send,
      color: '#0088cc',
      bg: 'rgba(0, 136, 204, 0.1)',
      url: `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareTitle)}`,
      customIcon: (props: any) => (
        <svg viewBox="0 0 24 24" className={props.className} style={props.style} fill="currentColor">
          <path d="M12 0C5.37 0 0 5.37 0 12s5.37 12 12 12 12-5.37 12-12S18.63 0 12 0zm5.56 8.61l-1.92 9.06c-.14.63-.52.79-1.04.5l-2.93-2.16-1.41 1.36c-.16.16-.29.29-.6.29l.21-2.97 5.41-4.89c.23-.21-.05-.33-.36-.12L10 13.3l-2.88-.9c-.63-.2-1.25-.2-1.3-.48.12-.28.84-.57 2.16-1.12l8.44-3.25c.61-.22 1.13.13.92.93v.13z"/>
        </svg>
      )
    },
    {
      name: 'WhatsApp',
      icon: MessageSquare,
      color: '#25D366',
      bg: 'rgba(37, 211, 102, 0.1)',
      url: `https://api.whatsapp.com/send?text=${encodeURIComponent(shareTitle + ' ' + shareUrl)}`,
      customIcon: (props: any) => (
        <svg viewBox="0 0 24 24" className={props.className} style={props.style} fill="currentColor">
          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.713-1.457L0 24zm6.59-4.846c1.6.95 3.488 1.45 5.41 1.451 5.58 0 10.122-4.542 10.125-10.125.002-2.704-1.047-5.247-2.951-7.153C17.327 1.42 14.786.37 12.013.37c-5.584 0-10.126 4.544-10.13 10.129-.001 1.986.517 3.93 1.5 5.64l-.988 3.612 3.702-.97z"/>
        </svg>
      )
    },
    {
      name: 'Facebook',
      icon: Facebook,
      color: '#1877F2',
      bg: 'rgba(24, 119, 242, 0.1)',
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
      customIcon: (props: any) => (
        <svg viewBox="0 0 24 24" className={props.className} style={props.style} fill="currentColor">
          <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c4.56-.93 8-4.96 8-9.75z"/>
        </svg>
      )
    }
  ];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      playClack(800, 'triangle');
      logVideoShare(sharingVideo.id, 'copy');
      addToast(`"${sharingVideo.title}" shareable link copied to clipboard!`, 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      addToast('Failed to copy to clipboard', 'warn');
    }
  };

  const handleSocialClick = (url: string, name: string) => {
    playClack(650);
    logVideoShare(sharingVideo.id, name);
    window.open(url, '_blank', 'noopener,noreferrer');
    addToast(`Launching ${name} integration...`, 'info');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        {/* Backdrop glass blur */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => { setSharingVideo(null); playClack(300); }}
          className="absolute inset-0 bg-black/85 backdrop-blur-md"
        />

        {/* Modal Window Container */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: "spring", damping: 25, stiffness: 350 }}
          className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-zinc-950/90 border border-white/10 shadow-2xl p-6 md:p-8"
          style={{ 
            boxShadow: `0 0 50px -10px ${themeColor}30, inset 0 1px 0 rgba(255,255,255,0.1)` 
          }}
        >
          {/* Cybernetic decorative elements */}
          <div className="absolute top-0 left-0 w-8 h-[2px]" style={{ backgroundColor: themeColor }} />
          <div className="absolute top-0 left-0 w-[2px] h-8" style={{ backgroundColor: themeColor }} />
          <div className="absolute bottom-0 right-0 w-8 h-[2px]" style={{ backgroundColor: themeColor }} />
          <div className="absolute bottom-0 right-0 w-[2px] h-8" style={{ backgroundColor: themeColor }} />
          
          {/* Background grid texture */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.015)_0%,transparent_70%)] pointer-events-none" />

          {/* Close button */}
          <button 
            onClick={() => { setSharingVideo(null); playClack(300); }}
            className="absolute top-4 right-4 p-2 rounded-xl bg-white/5 hover:bg-white/10 hover:rotate-90 transition-all duration-300 border border-white/5 text-zinc-400 hover:text-white cursor-pointer"
          >
            <X className="w-4.5 h-4.5" />
          </button>

          {/* Header */}
          <div className="flex items-center gap-2 mb-6">
            <div className="p-2 rounded-xl bg-white/5 flex items-center justify-center border border-white/10" style={{ color: themeColor }}>
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-1.5 font-heading uppercase">
                Transmit Stream
                <span className="w-1.5 h-1.5 rounded-full animate-ping" style={{ backgroundColor: themeColor }} />
              </h3>
              <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">Secure network payload</p>
            </div>
          </div>

          {/* Video Preview Panel */}
          <div className="flex items-center gap-4 p-3 rounded-2xl bg-white/[0.02] border border-white/5 mb-6">
            <div className="w-24 aspect-video rounded-xl overflow-hidden relative shrink-0 border border-white/10">
              <img 
                src={sharingVideo.thumbnailUrl} 
                alt="" 
                className="w-full h-full object-cover" 
              />
              <span className="absolute bottom-1 right-1 bg-black/80 px-1 py-0.5 rounded text-[8px] font-mono text-white">
                {sharingVideo.duration}
              </span>
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <h4 className="text-xs font-bold text-white truncate">{sharingVideo.title}</h4>
              <p className="text-[10px] text-zinc-400 flex items-center gap-1 truncate">
                {sharingVideo.channelName}
              </p>
              <div className="flex items-center gap-3 text-[9px] font-mono text-zinc-500">
                <span>{sharingVideo.views.toLocaleString()} viewings</span>
                <span>•</span>
                <span>{sharingVideo.uploadDate}</span>
              </div>
            </div>
          </div>

          {/* Interactive tabs: Link vs QR Code */}
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => { setShowQR(false); playClack(500); }}
              className="flex-1 py-2 rounded-xl text-[10px] font-mono font-bold uppercase tracking-wider transition-all border cursor-pointer"
              style={{
                backgroundColor: !showQR ? 'rgba(255,255,255,0.03)' : 'transparent',
                borderColor: !showQR ? 'rgba(255,255,255,0.1)' : 'transparent',
                color: !showQR ? '#fff' : '#71717a'
              }}
            >
              Copy Stream Link
            </button>
            <button
              onClick={() => { setShowQR(true); playClack(500); }}
              className="flex-1 py-2 rounded-xl text-[10px] font-mono font-bold uppercase tracking-wider transition-all border cursor-pointer"
              style={{
                backgroundColor: showQR ? 'rgba(255,255,255,0.03)' : 'transparent',
                borderColor: showQR ? 'rgba(255,255,255,0.1)' : 'transparent',
                color: showQR ? '#fff' : '#71717a'
              }}
            >
              Generate QR Code
            </button>
          </div>

          <AnimatePresence mode="wait">
            {!showQR ? (
              <motion.div
                key="link-panel"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
                className="space-y-4"
              >
                {/* Copy Input Row */}
                <div 
                  className="flex items-center gap-2 p-1.5 rounded-2xl bg-zinc-900/60 border focus-within:border-white/20 transition-all duration-300"
                  style={{ borderColor: copied ? `${themeColor}60` : 'rgba(255,255,255,0.05)' }}
                >
                  <div className="flex items-center gap-2 pl-3 text-zinc-500">
                    <Globe className="w-3.5 h-3.5 shrink-0" />
                  </div>
                  <input 
                    type="text" 
                    readOnly 
                    value={shareUrl}
                    className="flex-1 bg-transparent border-none text-xs text-zinc-300 font-mono outline-none truncate select-all py-1.5"
                  />
                  <button
                    onClick={handleCopy}
                    className="px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer text-white"
                    style={{ backgroundColor: themeColor }}
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy URL</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Social Deep Links Section */}
                <div className="space-y-2.5">
                  <p className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest pl-1">Network Channels</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {socialShares.map((channel, i) => {
                      const ChannelIcon = channel.icon;
                      return (
                        <motion.button
                          key={channel.name}
                          whileHover={{ scale: 1.03, translateY: -2 }}
                          whileTap={{ scale: 0.97 }}
                          onClick={() => handleSocialClick(channel.url, channel.name)}
                          className="flex flex-col items-center justify-center p-3.5 rounded-2xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.04] transition-all cursor-pointer relative group text-zinc-400 hover:text-white"
                        >
                          {/* Subtle Brand Color border glow on hover */}
                          <div 
                            className="absolute inset-0 rounded-2xl border border-transparent group-hover:opacity-100 opacity-0 transition-opacity"
                            style={{ borderColor: channel.color }}
                          />
                          <div 
                            className="w-10 h-10 rounded-xl flex items-center justify-center mb-2.5 transition-all border border-white/5 relative overflow-hidden"
                            style={{ backgroundColor: channel.bg }}
                          >
                            {(channel as any).customIcon ? (
                              (channel as any).customIcon({ className: "w-5 h-5 transition-transform group-hover:scale-110", style: { color: channel.color } })
                            ) : (
                              <ChannelIcon className="w-4.5 h-4.5 transition-transform group-hover:scale-110" style={{ color: channel.color }} />
                            )}
                          </div>
                          <span className="text-[10px] font-bold font-mono tracking-tight">{channel.name}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="qr-panel"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
                className="flex flex-col items-center justify-center p-4 space-y-4"
              >
                {/* Cyber Mock QR code */}
                <div className="relative p-4 rounded-3xl bg-zinc-950/40 border border-white/5 flex items-center justify-center overflow-hidden">
                  {/* Glowing ambient radial light */}
                  <div 
                    className="absolute inset-0 opacity-10 animate-pulse pointer-events-none"
                    style={{ background: `radial-gradient(circle, ${themeColor} 0%, transparent 70%)` }}
                  />
                  
                  {/* Decorative bracket lines */}
                  <div className="absolute inset-2 border border-dashed border-white/10 rounded-2xl" />

                  {/* SVG Custom High Tech QR Mock */}
                  <svg width="150" height="150" viewBox="0 0 100 100" className="relative z-10">
                    <defs>
                      <linearGradient id="qr-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor={themeColor} />
                        <stop offset="100%" stopColor="#ffffff" />
                      </linearGradient>
                    </defs>
                    {/* Corner anchors */}
                    {/* Top Left */}
                    <rect x="5" y="5" width="22" height="22" rx="4" fill="none" stroke="url(#qr-grad)" strokeWidth="3" />
                    <rect x="10" y="10" width="12" height="12" rx="2" fill="url(#qr-grad)" />
                    {/* Top Right */}
                    <rect x="73" y="5" width="22" height="22" rx="4" fill="none" stroke="url(#qr-grad)" strokeWidth="3" />
                    <rect x="78" y="10" width="12" height="12" rx="2" fill="url(#qr-grad)" />
                    {/* Bottom Left */}
                    <rect x="5" y="73" width="22" height="22" rx="4" fill="none" stroke="url(#qr-grad)" strokeWidth="3" />
                    <rect x="10" y="78" width="12" height="12" rx="2" fill="url(#qr-grad)" />
                    
                    {/* QR Code Dots (cyber grid format) */}
                    <path d="M 35,10 H 40 V 15 H 35 Z M 45,5 H 55 V 10 H 45 Z M 60,10 H 65 V 15 H 60 Z M 60,20 H 70 V 25 H 60 Z M 35,22 H 50 V 27 H 35 Z" fill="url(#qr-grad)" opacity="0.8" />
                    <path d="M 5,35 H 10 V 50 H 5 Z M 15,35 H 25 V 40 H 15 Z M 15,45 H 30 V 50 H 15 Z M 5,55 H 20 V 60 H 5 Z M 25,55 H 30 V 70 H 25 Z" fill="url(#qr-grad)" opacity="0.8" />
                    <path d="M 75,35 H 90 V 40 H 75 Z M 80,45 H 85 V 60 H 80 Z M 90,50 H 95 V 65 H 90 Z M 75,65 H 85 V 70 H 75 Z" fill="url(#qr-grad)" opacity="0.8" />
                    <path d="M 35,35 H 45 V 45 H 35 Z M 50,35 H 55 V 40 H 50 Z M 60,35 H 70 V 45 H 60 Z" fill="url(#qr-grad)" opacity="0.8" />
                    <path d="M 35,50 H 40 V 65 H 35 Z M 45,50 H 55 V 55 H 45 Z M 45,60 H 50 V 70 H 45 Z M 55,60 H 70 V 65 H 55 Z" fill="url(#qr-grad)" opacity="0.8" />
                    <path d="M 35,75 H 45 V 80 H 35 Z M 35,85 H 40 V 95 H 35 Z M 45,85 H 60 V 90 H 45 Z M 50,92 H 55 V 97 H 50 Z" fill="url(#qr-grad)" opacity="0.8" />
                    <path d="M 75,75 H 95 V 80 H 75 Z M 75,85 H 80 V 90 H 75 Z M 85,85 H 95 V 95 H 85 Z" fill="url(#qr-grad)" opacity="0.8" />
                    <circle cx="50" cy="50" r="4" fill={themeColor} />
                  </svg>

                  {/* Horizontal scanner bar animation */}
                  <div 
                    className="absolute left-0 right-0 h-[2px] pointer-events-none"
                    style={{
                      background: `linear-gradient(90deg, transparent 15%, ${themeColor} 50%, transparent 85%)`,
                      boxShadow: `0 0 8px 1.5px ${themeColor}`,
                      top: '10%'
                    }}
                  />
                </div>
                
                <div className="text-center space-y-1">
                  <p className="text-[11px] font-bold text-white">Scan to Stream</p>
                  <p className="text-[10px] text-zinc-500 max-w-xs leading-relaxed">
                    Point a mobile camera device at the high-frequency grid signature for instantaneous playback.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Footer lock indicator */}
          <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between text-[9px] font-mono text-zinc-600">
            <span className="flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-yellow-500/60" />
              UTUBE QUANTUM LINK ENCRYPTION
            </span>
            <span>SECURE PAYLOAD</span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
