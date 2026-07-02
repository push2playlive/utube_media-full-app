import { create } from 'zustand';
import { Video, Short, Song, StoreItem, LiveGift, ChatMessage, PagedNotification, Comment, ToastMessage, VoiceHistoryItem, VideoNote, ShareLog } from './types';

interface UtubeState {
  themeColor: string; // e.g. '#ec4899' (pink), '#3b82f6' (blue), '#10b981' (green)
  activeTab: string; // 'home' | 'shorts' | 'live' | 'music' | 'store' | 'dashboard'
  searchQuery: string;
  selectedCategory: string;
  isInstallable: boolean;
  isInstalled: boolean;
  coinsBalance: number;
  cart: { item: StoreItem; qty: number }[];
  notifications: PagedNotification[];
  toasts: ToastMessage[];
  videos: Video[];
  shorts: Short[];
  songs: Song[];
  liveViewers: number;
  liveEarnings: number;
  liveChat: ChatMessage[];
  likedVideos: string[];
  subscribedChannels: string[];
  watchedHistory: string[];
  watchedHistoryDates: Record<string, string>;
  autoPurgeHistory30Days: boolean;
  watchLater: string[];
  downloadedVideoIds: string[];
  categories: string[];
  selectedTag: string;
  
  // Custom user profile state
  userName: string;
  userAvatar: string;
  setUserName: (name: string) => void;
  setUserAvatar: (avatar: string) => void;
  
  // Active playing states
  currentVideo: Video | null;
  sharingVideo: Video | null;
  currentSong: Song | null;
  isPlayingSong: boolean;
  musicQueue: Song[];
  isMusicMinimized: boolean;
  
  // Actions
  setSharingVideo: (video: Video | null) => void;
  setThemeColor: (color: string) => void;
  setActiveTab: (tab: string) => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string) => void;
  setSelectedTag: (tag: string) => void;
  addCategory: (category: string) => void;
  deleteCategory: (category: string) => void;
  setInstallable: (installable: boolean) => void;
  setInstalled: (installed: boolean) => void;
  addCoins: (amount: number) => void;
  spendCoins: (amount: number) => boolean;
  addToast: (message: string, type?: 'success' | 'warn' | 'info') => void;
  removeToast: (id: string) => void;
  addToCart: (item: StoreItem) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  updateCartQty: (itemId: string, qty: number) => void;
  addNotification: (notification: Omit<PagedNotification, 'id' | 'isRead'>) => void;
  markNotificationsAsRead: () => void;
  
  // Player actions
  playVideo: (video: Video | null) => void;
  playSong: (song: Song) => void;
  setPlayingSong: (playing: boolean) => void;
  addToMusicQueue: (song: Song) => void;
  setMusicMinimized: (minimized: boolean) => void;
  nextSong: () => void;
  prevSong: () => void;
  
  // Live features
  addChatMessage: (msg: ChatMessage) => void;
  addLiveGift: (gift: Omit<LiveGift, 'id' | 'timestamp'>) => void;
  simulateLiveMetrics: () => void;
  
  // Interaction states
  toggleLikeVideo: (videoId: string) => void;
  toggleWatchLater: (videoId: string) => void;
  toggleDownloadVideo: (videoId: string) => void;
  toggleSubscribe: (channelName: string) => void;
  addComment: (videoId: string, commentText: string) => void;
  addVideo: (video: Video) => void;
  updateVideoProgress: (videoId: string, progress: number) => void;
  updateVideoMetadata: (videoId: string, title: string, description?: string, tags?: string[]) => void;
  clearWatchedHistory: () => void;
  removeFromHistory: (videoId: string) => void;
  resetOfflineCache: () => void;
  setAutoPurgeHistory30Days: (enabled: boolean) => void;
  purgeHistoryOlderThan30Days: () => void;
  voiceHistory: VoiceHistoryItem[];
  addVoiceHistory: (text: string, isCommand: boolean, commandAction?: string) => void;
  clearVoiceHistory: () => void;
  globalAutoplay: boolean;
  setGlobalAutoplay: (enabled: boolean) => void;
  videoNotes: Record<string, VideoNote[]>;
  addVideoNote: (videoId: string, noteText: string, timeSeconds: number) => void;
  deleteVideoNote: (videoId: string, noteId: string) => void;
  shareLogs: ShareLog[];
  logVideoShare: (videoId: string, platform: string) => void;
  bulkWatchLater: (videoIds: string[], add: boolean) => void;
  bulkAddCategory: (videoIds: string[], category: string) => void;
}

// High fidelity verified mockup static assets
const initialVideos: Video[] = [
  {
    id: "v1",
    title: "NEON HIGHWAY: The Cyberpunk Audiovisual Experience (4K Ultra)",
    description: "Welcome to Neon Highway. An immersive sci-fi audiovisual trip featuring high-energy synthwave synth basslines, deep cyberpunk world simulations, generative digital landscapes, and hardware-accelerated aesthetic overlays. Headphones recommended for maximum spatial immersion.",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4",
    thumbnailUrl: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=800",
    channelName: "VaporRetrowaves",
    channelAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150",
    subscribers: "1.4M",
    verified: true,
    views: "248K",
    uploadDate: "3 days ago",
    likes: 18240,
    dislikes: 120,
    duration: "10:14",
    category: "Creative",
    progress: 45,
    tags: ["Music", "Cyberpunk", "Aesthetic"],
    chapters: [
      { title: "Arrival at Sector 7", time: 0 },
      { title: "Data Stream Collision", time: 140 },
      { title: "Synthetic Nightfalls", time: 320 },
      { title: "The Circuit End", time: 512 }
    ],
    comments: [
      { id: "c1", author: "ZeroCool99", avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100", text: "That transition at 2:20 is pure visual gold! Respect the editor.", likes: 840, timeAgo: "1 day ago" },
      { id: "c2", author: "AdaLovelace", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100", text: "Been playing this in my home lab setup. Matches the matrix perfectly.", likes: 320, timeAgo: "12 hours ago" }
    ]
  },
  {
    id: "v2",
    title: "Why YouTube's Compression is Outdated and How we Solved it",
    description: "In this documentary-style breakdown, we examine the technical blockages of H.264/AV1 compression formats on modern stream pipelines and show how Utube Media's serverless micro-renderers deliver crisp 60fps video with zero buffer lag.",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    thumbnailUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=800",
    channelName: "TechVanguard",
    channelAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150",
    subscribers: "325K",
    verified: true,
    views: "45K",
    uploadDate: "1 week ago",
    likes: 3940,
    dislikes: 31,
    duration: "9:56",
    category: "Tech",
    progress: 80,
    tags: ["Tech", "Tutorial", "Compression"],
    comments: [
      { id: "c3", author: "MarcusDev", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=100", text: "As a video engineer, this is highly educational. Outstanding quality.", likes: 45, timeAgo: "4 days ago" }
    ]
  },
  {
    id: "v3",
    title: "COSMOS SECRETS: Journey Beyond the Known Universe (Interactive)",
    description: "Embark on an deep space flight simulated under real relativistic models, traveling from our Solar Ring directly into the Event Horizon of supermassive cluster holes. Powered by interactive user path parameters.",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
    thumbnailUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=800",
    channelName: "StellarOdyssey",
    channelAvatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150",
    subscribers: "2.8M",
    verified: true,
    views: "1.2M",
    uploadDate: "2 days ago",
    likes: 92300,
    dislikes: 450,
    duration: "14:32",
    category: "Space",
    isLive: false,
    tags: ["Space", "Science", "Physics"],
    comments: []
  },
  {
    id: "v4",
    title: "LO-FI STATION 24/7 - Deep Coding Echoes & Relaxing Synthesizers",
    description: "Welcome to the official 24/7 terminal coding soundscape. High fidelity loops calibrated for deep concentration focus phase, styled under responsive ambient light shaders.",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    thumbnailUrl: "https://images.unsplash.com/photo-1587620962725-abab7fe55159?auto=format&fit=crop&q=80&w=800",
    channelName: "RetroSound",
    channelAvatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150",
    subscribers: "890K",
    verified: false,
    views: "15K watching",
    uploadDate: "LIVE NOW",
    likes: 1840,
    dislikes: 8,
    duration: "Live",
    category: "Music",
    isLive: true,
    tags: ["Music", "Coding", "Lofi"],
    comments: []
  },
  {
    id: "v5",
    title: "ELDEN RING: No-Hit Speedrun Masterclass [World Record Route]",
    description: "An exhaustive mechanical breakdown of the optimal routes, boss strategies, and frame-perfect rolls required to complete Elden Ring without taking a single point of damage.",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
    thumbnailUrl: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&q=80&w=800",
    channelName: "SpeedrunCentral",
    channelAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150",
    subscribers: "420K",
    verified: true,
    views: "89K",
    uploadDate: "5 days ago",
    likes: 7820,
    dislikes: 40,
    duration: "12:15",
    category: "Gaming",
    tags: ["Gaming", "Speedrun", "Tutorial"],
    comments: []
  }
];

const initialShorts: Short[] = [
  {
    id: "s1",
    channelName: "CyberAesthetic",
    channelAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150",
    description: "POV: You stepped into the year 2099 cyber-railway in Neo Tokyo 🌌✨ #cyberpunk #neonvibes #trending #aesthetic",
    songTitle: "Tokyo Cyber Drift (Slowed)",
    songCover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=100",
    likes: 142400,
    commentsCount: 2310,
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    hashtags: ["cyberpunk", "neonvibes", "trending", "aesthetic"]
  },
  {
    id: "s2",
    channelName: "DesignFlow",
    channelAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150",
    description: "The satisfying math behind perfect interactive layouts. Minimal glass card design tutorial! 🎨💻 #uidesign #webdev #css #react",
    songTitle: "Ambient Lo-Fi Synth Chill",
    songCover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=100",
    likes: 89300,
    commentsCount: 940,
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    hashtags: ["uidesign", "webdev", "css", "react"]
  },
  {
    id: "s3",
    channelName: "AstroVibe",
    channelAvatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150",
    description: "Zooming out from a grain of sand to the scale of the cosmic web. Existential shock guaranteed 🚀🪐 #spacetime #cosmos #mindblown",
    songTitle: "The Interstellar Symphony",
    songCover: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=100",
    likes: 215400,
    commentsCount: 4202,
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4",
    hashtags: ["spacetime", "cosmos", "mindblown"]
  }
];

const initialSongs: Song[] = [
  {
    id: "m1",
    title: "Midnight Coding Drive",
    artist: "SynthHorizon x NeonDev",
    album: "Compiler Highway Sessions",
    duration: 372,
    coverUrl: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&q=80&w=300",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    lyrics: [
      { time: 0, text: "🎵 [Ambient Tech Beats: Launching Workspace] 🎵" },
      { time: 8, text: "The glow of the terminal reflects in my eyes..." },
      { time: 18, text: "Midnight coding drive beneath electric purple skies." },
      { time: 30, text: "Compiling line by line, the clock is striking three..." },
      { time: 42, text: "We are writing the future, code will set us free." },
      { time: 55, text: "🎵 [Overclocked Synthesizer Breakdown] 🎵" },
      { time: 75, text: "No errors found on production edge proxies..." },
      { time: 90, text: "Streaming decentralized bits across planetary nodes..." },
      { time: 115, text: "One with the system, deep into the infinite loop." }
    ]
  },
  {
    id: "m2",
    title: "Amethyst Wave Synth",
    artist: "RetroFutura x VaporCore",
    album: "Glitch In Paradise",
    duration: 302,
    coverUrl: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&q=80&w=300",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    lyrics: [
      { time: 0, text: "🎵 [Intense 80s Dreamwave Arpeggio Intro] 🎵" },
      { time: 12, text: "Riding the violet waveforms of the grid..." },
      { time: 24, text: "Amethyst signals bouncing off our chrome design." },
      { time: 36, text: "Hold onto the light before the clock resets..." },
      { time: 48, text: "We are neon runners, searching for the dawn." },
      { time: 65, text: "🎵 [Analog Drum Wave Solo] 🎵" }
    ]
  },
  {
    id: "m3",
    title: "Cosmic Relay Echoes",
    artist: "Prism Waves x CosmosHub",
    album: "Stardust Signal Ledger",
    duration: 254,
    coverUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=300",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    lyrics: [
      { time: 0, text: "🎵 [Deep Galactic Ambient Resonance] 🎵" },
      { time: 10, text: "Signals broadcast from light-years away..." },
      { time: 22, text: "Cosmic relay echoes bouncing through the void." },
      { time: 34, text: "Interstellar telemetry locked in our database..." },
      { time: 46, text: "We are weightless stars navigating the dark." }
    ]
  },
  {
    id: "m4",
    title: "Relax Forest Ambient",
    artist: "EarthFrequency x ZenCoder",
    album: "Green Noise Chronicles",
    duration: 290,
    coverUrl: "https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&q=80&w=300",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    lyrics: [
      { time: 0, text: "🎵 [Tranquil Bird Calls & Forest Rain Noises] 🎵" },
      { time: 15, text: "Breathe the organic pine scent into your compiler..." },
      { time: 30, text: "Let the organic rain calm the CPU cores down..." },
      { time: 48, text: "No noise, no stress, just pure analog growth..." },
      { time: 65, text: "🎵 [Gentle Acoustic Synth Layering] 🎵" }
    ]
  }
];

// Safe localStorage helper functions
const getLocalStorageJSON = <T>(key: string, defaultValue: T): T => {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : defaultValue;
  } catch (e) {
    return defaultValue;
  }
};

const setLocalStorageJSON = <T>(key: string, value: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Error writing key "${key}" to localStorage:`, e);
  }
};

const syncVideosToStorage = (videos: Video[]) => setLocalStorageJSON('utube_offline_videos', videos);
const syncHistoryToStorage = (history: string[]) => setLocalStorageJSON('utube_offline_history', history);
const syncLikedVideos = (liked: string[]) => setLocalStorageJSON('utube_liked_videos', liked);
const syncSubscribed = (subbed: string[]) => setLocalStorageJSON('utube_subscribed_channels', subbed);
const syncWatchLater = (watchLater: string[]) => setLocalStorageJSON('utube_watch_later', watchLater);
const syncThemeColor = (color: string) => setLocalStorageJSON('utube_theme_color', color);
const syncUserName = (name: string) => setLocalStorageJSON('utube_user_name', name);
const syncUserAvatar = (avatar: string) => setLocalStorageJSON('utube_user_avatar', avatar);
const syncCategories = (categories: string[]) => setLocalStorageJSON('utube_categories', categories);
const syncHistoryDatesToStorage = (dates: Record<string, string>) => setLocalStorageJSON('utube_offline_history_dates', dates);
const syncAutoPurgeToStorage = (enabled: boolean) => setLocalStorageJSON('utube_offline_history_auto_purge', enabled);
const syncVoiceHistoryToStorage = (history: VoiceHistoryItem[]) => setLocalStorageJSON('utube_voice_history', history);
const syncGlobalAutoplayToStorage = (enabled: boolean) => setLocalStorageJSON('utube_global_autoplay', enabled);
const syncVideoNotesToStorage = (notes: Record<string, VideoNote[]>) => setLocalStorageJSON('utube_video_notes', notes);
const syncShareLogsToStorage = (logs: ShareLog[]) => setLocalStorageJSON('utube_share_logs', logs);

const initialShareLogs: ShareLog[] = [
  // v1 shares
  { id: "sl1", videoId: "v1", timestamp: new Date(Date.now() - 2 * 3600000).toISOString(), platform: "copy" },
  { id: "sl2", videoId: "v1", timestamp: new Date(Date.now() - 4 * 3600000).toISOString(), platform: "Twitter" },
  { id: "sl3", videoId: "v1", timestamp: new Date(Date.now() - 10 * 3600000).toISOString(), platform: "WhatsApp" },
  { id: "sl4", videoId: "v1", timestamp: new Date(Date.now() - 15 * 3600000).toISOString(), platform: "Telegram" },
  { id: "sl5", videoId: "v1", timestamp: new Date(Date.now() - 25 * 3600000).toISOString(), platform: "Reddit" },
  { id: "sl6", videoId: "v1", timestamp: new Date(Date.now() - 48 * 3600000).toISOString(), platform: "Facebook" },
  { id: "sl7", videoId: "v1", timestamp: new Date(Date.now() - 72 * 3600000).toISOString(), platform: "copy" },
  { id: "sl8", videoId: "v1", timestamp: new Date(Date.now() - 120 * 3600000).toISOString(), platform: "Twitter" },
  
  // v2 shares
  { id: "sl9", videoId: "v2", timestamp: new Date(Date.now() - 3 * 3600000).toISOString(), platform: "copy" },
  { id: "sl10", videoId: "v2", timestamp: new Date(Date.now() - 8 * 3600000).toISOString(), platform: "Telegram" },
  { id: "sl11", videoId: "v2", timestamp: new Date(Date.now() - 14 * 3600000).toISOString(), platform: "WhatsApp" },
  { id: "sl12", videoId: "v2", timestamp: new Date(Date.now() - 22 * 3600000).toISOString(), platform: "Reddit" },
  
  // v3 shares
  { id: "sl13", videoId: "v3", timestamp: new Date(Date.now() - 1 * 3600000).toISOString(), platform: "Twitter" },
  { id: "sl14", videoId: "v3", timestamp: new Date(Date.now() - 5 * 3600000).toISOString(), platform: "copy" },
  { id: "sl15", videoId: "v3", timestamp: new Date(Date.now() - 12 * 3600000).toISOString(), platform: "Facebook" },
  { id: "sl16", videoId: "v3", timestamp: new Date(Date.now() - 30 * 3600000).toISOString(), platform: "WhatsApp" },
  { id: "sl17", videoId: "v3", timestamp: new Date(Date.now() - 45 * 3600000).toISOString(), platform: "Telegram" },
  { id: "sl18", videoId: "v3", timestamp: new Date(Date.now() - 60 * 3600000).toISOString(), platform: "copy" },
  
  // v4 shares
  { id: "sl19", videoId: "v4", timestamp: new Date(Date.now() - 6 * 3600000).toISOString(), platform: "copy" },
  { id: "sl20", videoId: "v4", timestamp: new Date(Date.now() - 18 * 3600000).toISOString(), platform: "Twitter" },
  { id: "sl21", videoId: "v4", timestamp: new Date(Date.now() - 36 * 3600000).toISOString(), platform: "WhatsApp" },
  
  // v5 shares
  { id: "sl22", videoId: "v5", timestamp: new Date(Date.now() - 2 * 3600000).toISOString(), platform: "copy" },
  { id: "sl23", videoId: "v5", timestamp: new Date(Date.now() - 11 * 3600000).toISOString(), platform: "Telegram" },
  { id: "sl24", videoId: "v5", timestamp: new Date(Date.now() - 20 * 3600000).toISOString(), platform: "WhatsApp" },
  { id: "sl25", videoId: "v5", timestamp: new Date(Date.now() - 40 * 3600000).toISOString(), platform: "Twitter" }
];

const defaultHistoryDates: Record<string, string> = {
  v1: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000).toISOString(),
  v2: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000).toISOString(),
  v3: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  v5: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
};

export const useStore = create<UtubeState>((set, get) => ({
  themeColor: getLocalStorageJSON<string>('utube_theme_color', '#f43f5e'),
  activeTab: 'home',
  searchQuery: '',
  selectedCategory: 'All',
  selectedTag: 'All',
  isInstallable: true,
  isInstalled: false,
  coinsBalance: 1500, // Pre-load 1500 loyalty coins for testing
  cart: [],
  notifications: [
    { id: "n1", type: "live", title: "RetroSound went LIVE!", description: "LO-FI STATION 24/7 is on stream now.", timeAgo: "2 min ago", isRead: false },
    { id: "n2", type: "gift", title: "Affiliate Bonus!", description: "Level 2 affiliate subscriber sent a digital gift.", timeAgo: "1 hr ago", isRead: false }
  ],
  toasts: [],
  videos: getLocalStorageJSON<Video[]>('utube_offline_videos', initialVideos),
  shorts: initialShorts,
  songs: initialSongs,
  liveViewers: 2450,
  liveEarnings: 320,
  liveChat: [
    { id: "chat1", sender: "CodeWiz", avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100", message: "Insane video player quality. Absolutely crystal!" },
    { id: "chat2", sender: "AliceDev", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100", message: "Sending 50 dynamic coins!! Keep it up!", isModerator: true }
  ],
  likedVideos: getLocalStorageJSON<string[]>('utube_liked_videos', []),
  subscribedChannels: getLocalStorageJSON<string[]>('utube_subscribed_channels', ["VaporRetrowaves"]),
  watchedHistory: getLocalStorageJSON<string[]>('utube_offline_history', ['v1', 'v2', 'v3', 'v5']),
  watchedHistoryDates: getLocalStorageJSON<Record<string, string>>('utube_offline_history_dates', defaultHistoryDates),
  autoPurgeHistory30Days: getLocalStorageJSON<boolean>('utube_offline_history_auto_purge', false),
  watchLater: getLocalStorageJSON<string[]>('utube_watch_later', []),
  globalAutoplay: getLocalStorageJSON<boolean>('utube_global_autoplay', true),
  videoNotes: getLocalStorageJSON<Record<string, VideoNote[]>>('utube_video_notes', {}),
  shareLogs: getLocalStorageJSON<ShareLog[]>('utube_share_logs', initialShareLogs),
  downloadedVideoIds: [],
  voiceHistory: getLocalStorageJSON<VoiceHistoryItem[]>('utube_voice_history', []),
  categories: getLocalStorageJSON<string[]>('utube_categories', ['Tech', 'Space', 'Music', 'Aesthetic', 'Cyberpunk', 'Docu', 'Live Shows', 'Gaming', 'Creative']),
  userName: getLocalStorageJSON<string>('utube_user_name', "UtubeUser (You)"),
  userAvatar: getLocalStorageJSON<string>('utube_user_avatar', "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150"),
  setUserName: (name) => {
    syncUserName(name);
    set({ userName: name });
  },
  setUserAvatar: (avatar) => {
    syncUserAvatar(avatar);
    set({ userAvatar: avatar });
  },
  
  currentVideo: null,
  sharingVideo: null,
  currentSong: null,
  isPlayingSong: false,
  musicQueue: initialSongs,
  isMusicMinimized: true,

  setSharingVideo: (video) => set({ sharingVideo: video }),
  setThemeColor: (color) => {
    syncThemeColor(color);
    set({ themeColor: color });
  },
  setActiveTab: (tab) => set({ activeTab: tab, currentVideo: null }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setSelectedCategory: (category) => set({ selectedCategory: category }),
  setSelectedTag: (tag) => set({ selectedTag: tag }),
  addCategory: (category) => set((state) => {
    const trimmed = category.trim();
    if (!trimmed) return {};
    if (state.categories.some(c => c.toLowerCase() === trimmed.toLowerCase())) {
      return {};
    }
    const updated = [...state.categories, trimmed];
    syncCategories(updated);
    return { categories: updated };
  }),
  deleteCategory: (category) => set((state) => {
    const updatedCategories = state.categories.filter(c => c !== category);
    const nextSelected = state.selectedCategory === category ? 'All' : state.selectedCategory;
    syncCategories(updatedCategories);
    return { 
      categories: updatedCategories,
      selectedCategory: nextSelected
    };
  }),
  setInstallable: (installable) => set({ isInstallable: installable }),
  setInstalled: (installed) => set({ isInstalled: installed }),
  addCoins: (amount) => set((state) => ({ coinsBalance: state.coinsBalance + amount })),
  spendCoins: (amount) => {
    const current = get().coinsBalance;
    if (current >= amount) {
      set({ coinsBalance: current - amount });
      return true;
    }
    return false;
  },
  addToast: (message, type = 'success') => set((state) => {
    const newToast = { id: `toast-${Date.now()}-${Math.random()}`, message, type };
    return { toasts: [...state.toasts, newToast] };
  }),
  removeToast: (id) => set((state) => ({ toasts: state.toasts.filter(t => t.id !== id) })),
  addToCart: (item) => set((state) => {
    const existing = state.cart.find(c => c.item.id === item.id);
    if (existing) {
      return { cart: state.cart.map(c => c.item.id === item.id ? { ...c, qty: c.qty + 1 } : c) };
    }
    return { cart: [...state.cart, { item, qty: 1 }] };
  }),
  removeFromCart: (itemId) => set((state) => ({ cart: state.cart.filter(c => c.item.id !== itemId) })),
  clearCart: () => set({ cart: [] }),
  updateCartQty: (itemId, qty) => set((state) => ({
    cart: qty <= 0 
      ? state.cart.filter(c => c.item.id !== itemId)
      : state.cart.map(c => c.item.id === itemId ? { ...c, qty } : c)
  })),
  addNotification: (noti) => set((state) => ({
    notifications: [
      { id: `noti-${Date.now()}`, ...noti, isRead: false },
      ...state.notifications
    ]
  })),
  markNotificationsAsRead: () => set((state) => ({
    notifications: state.notifications.map(n => ({ ...n, isRead: true }))
  })),
  
  playVideo: (video) => {
    set((state) => {
      if (!video) {
        return { currentVideo: null };
      }
      // Add to watched history (most recently played first)
      const history = [
        video.id,
        ...state.watchedHistory.filter((id) => id !== video.id)
      ];
      syncHistoryToStorage(history);

      const updatedDates = {
        ...state.watchedHistoryDates,
        [video.id]: new Date().toISOString()
      };
      syncHistoryDatesToStorage(updatedDates);

      // If auto-purge is enabled, run the purge logic in background / safely
      let finalHistory = history;
      let finalDates = updatedDates;
      if (state.autoPurgeHistory30Days) {
        const now = Date.now();
        const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
        const beforeCount = finalHistory.length;
        finalHistory = finalHistory.filter((id) => {
          const watchDateStr = finalDates[id];
          if (!watchDateStr) return true;
          const watchTime = new Date(watchDateStr).getTime();
          return (now - watchTime) <= thirtyDaysMs;
        });
        if (finalHistory.length !== beforeCount) {
          const cleanedDates = { ...finalDates };
          Object.keys(cleanedDates).forEach((id) => {
            if (!finalHistory.includes(id)) {
              delete cleanedDates[id];
            }
          });
          finalDates = cleanedDates;
          syncHistoryToStorage(finalHistory);
          syncHistoryDatesToStorage(finalDates);
        }
      }

      return { 
        currentVideo: video, 
        isPlayingSong: false, // pause music if videos play
        watchedHistory: finalHistory,
        watchedHistoryDates: finalDates
      };
    });
  },
  playSong: (song) => set({ currentSong: song, isPlayingSong: true, currentVideo: null }),
  setPlayingSong: (playing) => set({ isPlayingSong: playing }),
  addToMusicQueue: (song) => set((state) => {
    if (state.musicQueue.find(s => s.id === song.id)) return {};
    return { musicQueue: [...state.musicQueue, song] };
  }),
  setMusicMinimized: (minimized) => set({ isMusicMinimized: minimized }),
  nextSong: () => set((state) => {
    if (!state.currentSong) return {};
    const curIdx = state.musicQueue.findIndex(s => s.id === state.currentSong?.id);
    const nextIdx = (curIdx + 1) % state.musicQueue.length;
    return { currentSong: state.musicQueue[nextIdx], isPlayingSong: true };
  }),
  prevSong: () => set((state) => {
    if (!state.currentSong) return {};
    const curIdx = state.musicQueue.findIndex(s => s.id === state.currentSong?.id);
    const prevIdx = (curIdx - 1 + state.musicQueue.length) % state.musicQueue.length;
    return { currentSong: state.musicQueue[prevIdx], isPlayingSong: true };
  }),
  
  addChatMessage: (msg) => set((state) => ({ liveChat: [...state.liveChat.slice(-100), msg] })),
  addLiveGift: (gift) => {
    const liveGift: LiveGift = {
      ...gift,
      id: `gift-${Date.now()}-${Math.random()}`,
      timestamp: Date.now()
    };
    set((state) => ({
      liveEarnings: state.liveEarnings + gift.cost,
      liveChat: [
        ...state.liveChat,
        {
          id: `chat-g-${Date.now()}`,
          sender: gift.sender,
          avatar: gift.avatar,
          message: `Sent a Gift: ${gift.icon} ${gift.giftName}!`,
          gift: { icon: gift.icon, name: gift.giftName }
        }
      ]
    }));
  },
  simulateLiveMetrics: () => {
    set((state) => {
      const delta = Math.floor(Math.random() * 50) - 20;
      const nextViewers = Math.max(1200, state.liveViewers + delta);
      return { liveViewers: nextViewers };
    });
  },
  
  toggleLikeVideo: (videoId) => set((state) => {
    const active = state.likedVideos.includes(videoId);
    const updatedVideos = state.videos.map(v => {
      if (v.id === videoId) {
        return { ...v, likes: active ? v.likes - 1 : v.likes + 1 };
      }
      return v;
    });
    const updatedLiked = active 
      ? state.likedVideos.filter(id => id !== videoId)
      : [...state.likedVideos, videoId];
    syncVideosToStorage(updatedVideos);
    syncLikedVideos(updatedLiked);
    return {
      videos: updatedVideos,
      likedVideos: updatedLiked
    };
  }),

  toggleWatchLater: (videoId) => set((state) => {
    const active = state.watchLater.includes(videoId);
    const updatedWatchLater = active
      ? state.watchLater.filter(id => id !== videoId)
      : [...state.watchLater, videoId];
    syncWatchLater(updatedWatchLater);
    return { watchLater: updatedWatchLater };
  }),

  toggleDownloadVideo: (videoId) => set((state) => {
    const active = state.downloadedVideoIds.includes(videoId);
    const updatedDownloads = active
      ? state.downloadedVideoIds.filter(id => id !== videoId)
      : [...state.downloadedVideoIds, videoId];
    return { downloadedVideoIds: updatedDownloads };
  }),
  
  toggleSubscribe: (channelName) => set((state) => {
    const isSub = state.subscribedChannels.includes(channelName);
    const updatedSubbed = isSub
      ? state.subscribedChannels.filter(c => c !== channelName)
      : [...state.subscribedChannels, channelName];
    syncSubscribed(updatedSubbed);
    return { subscribedChannels: updatedSubbed };
  }),
  
  addComment: (videoId, commentText) => set((state) => {
    const updatedVideos = state.videos.map(v => {
      if (v.id === videoId) {
        const newComment: Comment = {
          id: `new-c-${Date.now()}`,
          author: state.userName,
          avatar: state.userAvatar,
          text: commentText,
          likes: 0,
          timeAgo: "Just now"
        };
        return { ...v, comments: [newComment, ...v.comments] };
      }
      return v;
    });
    syncVideosToStorage(updatedVideos);
    return { videos: updatedVideos };
  }),
  addVideo: (video) => set((state) => {
    const updatedVideos = [video, ...state.videos];
    syncVideosToStorage(updatedVideos);
    return { videos: updatedVideos };
  }),
  updateVideoProgress: (videoId, progress) => set((state) => {
    const updatedVideos = state.videos.map(v => {
      if (v.id === videoId) {
        return { ...v, progress };
      }
      return v;
    });
    syncVideosToStorage(updatedVideos);
    return { videos: updatedVideos };
  }),
  updateVideoMetadata: (videoId, title, description, tags) => set((state) => {
    const updatedVideos = state.videos.map(v => {
      if (v.id === videoId) {
        return { 
          ...v, 
          title, 
          description: description !== undefined ? description : v.description,
          tags: tags !== undefined ? tags : v.tags
        };
      }
      return v;
    });
    const updatedCurrentVideo = state.currentVideo && state.currentVideo.id === videoId
      ? { 
          ...state.currentVideo, 
          title, 
          description: description !== undefined ? description : state.currentVideo.description,
          tags: tags !== undefined ? tags : state.currentVideo.tags
        }
      : state.currentVideo;
    syncVideosToStorage(updatedVideos);
    return { 
      videos: updatedVideos,
      currentVideo: updatedCurrentVideo
    };
  }),
  clearWatchedHistory: () => {
    syncHistoryToStorage([]);
    syncHistoryDatesToStorage({});
    set({ watchedHistory: [], watchedHistoryDates: {} });
  },
  removeFromHistory: (videoId) => set((state) => {
    const updatedHistory = state.watchedHistory.filter((id) => id !== videoId);
    syncHistoryToStorage(updatedHistory);
    const updatedDates = { ...state.watchedHistoryDates };
    delete updatedDates[videoId];
    syncHistoryDatesToStorage(updatedDates);
    return { watchedHistory: updatedHistory, watchedHistoryDates: updatedDates };
  }),
  setAutoPurgeHistory30Days: (enabled) => {
    syncAutoPurgeToStorage(enabled);
    set({ autoPurgeHistory30Days: enabled });
    if (enabled) {
      get().purgeHistoryOlderThan30Days();
    }
  },
  purgeHistoryOlderThan30Days: () => {
    const now = Date.now();
    const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
    const { watchedHistory, watchedHistoryDates } = get();
    let purgedCount = 0;
    const updatedHistory = watchedHistory.filter((id) => {
      const watchDateStr = watchedHistoryDates[id];
      if (!watchDateStr) return true; // Keep if no date exists
      const watchTime = new Date(watchDateStr).getTime();
      const isExpired = (now - watchTime) > thirtyDaysMs;
      if (isExpired) purgedCount++;
      return !isExpired;
    });

    if (purgedCount > 0) {
      const updatedDates = { ...watchedHistoryDates };
      watchedHistory.forEach((id) => {
        if (!updatedHistory.includes(id)) {
          delete updatedDates[id];
        }
      });
      syncHistoryToStorage(updatedHistory);
      syncHistoryDatesToStorage(updatedDates);
      set({ watchedHistory: updatedHistory, watchedHistoryDates: updatedDates });
      get().addToast(`Purged ${purgedCount} history items older than 30 days.`, 'success');
    } else {
      get().addToast('No watch history records older than 30 days were found.', 'info');
    }
  },
  setGlobalAutoplay: (enabled) => {
    syncGlobalAutoplayToStorage(enabled);
    set({ globalAutoplay: enabled });
  },
  addVideoNote: (videoId, noteText, timeSeconds) => {
    const currentNotes = get().videoNotes;
    const notesForVideo = currentNotes[videoId] || [];
    const newNote: VideoNote = {
      id: `note_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`,
      videoId,
      text: noteText,
      time: timeSeconds,
      createdAt: new Date().toISOString()
    };
    const updatedNotesForVideo = [...notesForVideo, newNote].sort((a, b) => a.time - b.time);
    const updatedNotes = {
      ...currentNotes,
      [videoId]: updatedNotesForVideo
    };
    syncVideoNotesToStorage(updatedNotes);
    set({ videoNotes: updatedNotes });
    get().addToast('Time-stamped note added', 'success');
  },
  deleteVideoNote: (videoId, noteId) => {
    const currentNotes = get().videoNotes;
    const notesForVideo = currentNotes[videoId] || [];
    const updatedNotesForVideo = notesForVideo.filter(n => n.id !== noteId);
    const updatedNotes = {
      ...currentNotes,
      [videoId]: updatedNotesForVideo
    };
    syncVideoNotesToStorage(updatedNotes);
    set({ videoNotes: updatedNotes });
    get().addToast('Note deleted', 'info');
  },
  logVideoShare: (videoId, platform) => {
    const newLog: ShareLog = {
      id: `share_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      videoId,
      timestamp: new Date().toISOString(),
      platform
    };
    const updatedLogs = [newLog, ...get().shareLogs];
    syncShareLogsToStorage(updatedLogs);
    set({ shareLogs: updatedLogs });
  },
  bulkWatchLater: (videoIds, add) => {
    const { watchLater } = get();
    let updatedWatchLater = [...watchLater];
    if (add) {
      videoIds.forEach((id) => {
        if (!updatedWatchLater.includes(id)) {
          updatedWatchLater.push(id);
        }
      });
    } else {
      updatedWatchLater = updatedWatchLater.filter((id) => !videoIds.includes(id));
    }
    syncWatchLater(updatedWatchLater);
    set({ watchLater: updatedWatchLater });
    get().addToast(`Batch update watch later: ${videoIds.length} video(s)`, 'success');
  },
  bulkAddCategory: (videoIds, category) => {
    const { videos, currentVideo } = get();
    const updatedVideos = videos.map((v) => {
      if (videoIds.includes(v.id)) {
        return { ...v, category };
      }
      return v;
    });
    
    const updatedCurrentVideo = currentVideo && videoIds.includes(currentVideo.id)
      ? { ...currentVideo, category }
      : currentVideo;

    syncVideosToStorage(updatedVideos);
    set({ videos: updatedVideos, currentVideo: updatedCurrentVideo });
    get().addToast(`Batch assigned ${videoIds.length} video(s) to "${category}"`, 'success');
  },
  resetOfflineCache: () => {
    localStorage.removeItem('utube_offline_videos');
    localStorage.removeItem('utube_offline_history');
    localStorage.removeItem('utube_offline_history_dates');
    localStorage.removeItem('utube_offline_history_auto_purge');
    localStorage.removeItem('utube_liked_videos');
    localStorage.removeItem('utube_watch_later');
    localStorage.removeItem('utube_subscribed_channels');
    localStorage.removeItem('utube_theme_color');
    localStorage.removeItem('utube_user_name');
    localStorage.removeItem('utube_user_avatar');
    localStorage.removeItem('utube_categories');
    localStorage.removeItem('utube_voice_history');
    localStorage.removeItem('utube_global_autoplay');
    localStorage.removeItem('utube_video_notes');
    localStorage.removeItem('utube_share_logs');
    
    set({
      videos: initialVideos,
      watchedHistory: ['v1', 'v2', 'v3', 'v5'],
      watchedHistoryDates: defaultHistoryDates,
      autoPurgeHistory30Days: false,
      likedVideos: [],
      watchLater: [],
      subscribedChannels: ["VaporRetrowaves"],
      themeColor: '#f43f5e',
      userName: "UtubeUser (You)",
      userAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150",
      categories: ['Tech', 'Space', 'Music', 'Aesthetic', 'Cyberpunk', 'Docu', 'Live Shows', 'Gaming', 'Creative'],
      voiceHistory: [],
      globalAutoplay: true,
      videoNotes: {},
      shareLogs: initialShareLogs
    });
  },
  addVoiceHistory: (text, isCommand, commandAction) => set((state) => {
    const newItem: VoiceHistoryItem = {
      id: `vh-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      isCommand,
      commandAction
    };
    const updatedHistory = [newItem, ...state.voiceHistory].slice(0, 50);
    syncVoiceHistoryToStorage(updatedHistory);
    return { voiceHistory: updatedHistory };
  }),
  clearVoiceHistory: () => set(() => {
    syncVoiceHistoryToStorage([]);
    return { voiceHistory: [] };
  })
}));
