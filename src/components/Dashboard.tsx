import React, { useState, useEffect } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { useStore } from '../store';
import { 
  Users, 
  TrendingUp, 
  Award, 
  Sparkles, 
  Coins, 
  FileVideo, 
  Plus, 
  Check, 
  ChevronRight, 
  ChevronDown,
  Gift,
  HandCoins,
  ShieldAlert,
  CreditCard,
  Wallet,
  DollarSign,
  Megaphone,
  Percent,
  Settings,
  Tv,
  Play,
  Database,
  Trash2,
  Type,
  Maximize2,
  RefreshCw,
  Sliders,
  User,
  CheckCircle2,
  Zap,
  Lock,
  Crown,
  ArrowRightLeft,
  TrendingDown,
  Clock,
  ListVideo,
  Globe,
  Activity,
  CloudLightning,
  Key,
  Eye,
  EyeOff,
  Copy,
  Download,
  Palette,
  FlaskConical
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AffiliateNode, Video } from '../types';
import CurrencyConverter from './CurrencyConverter';

export default function Dashboard() {
  const { 
    coinsBalance, 
    addCoins, 
    spendCoins,
    themeColor, 
    setThemeColor,
    addToast,
    videos,
    watchedHistory,
    clearWatchedHistory,
    removeFromHistory,
    playVideo,
    setActiveTab,
    userName,
    userAvatar,
    setUserName,
    setUserAvatar,
    resetOfflineCache,
    autoPurgeHistory30Days,
    setAutoPurgeHistory30Days,
    purgeHistoryOlderThan30Days,
    globalAutoplay,
    setGlobalAutoplay
  } = useStore();

  const [selectedMetric, setSelectedMetric] = useState<'daily' | 'cumulative'>('daily');

  // Real-time Video View Rate Spike Alert state & simulator
  const [spikeAlerts, setSpikeAlerts] = useState<Array<{
    id: string;
    videoTitle: string;
    videoCategory: string;
    previousViewsRate: number;
    currentViewsRate: number;
    spikePercent: number;
    timestamp: string;
    read: boolean;
  }>>([
    {
      id: 'spike-1',
      videoTitle: 'Lofi Cyberpunk Night Loop',
      videoCategory: 'Aesthetic',
      previousViewsRate: 1450,
      currentViewsRate: 1820,
      spikePercent: 25.5,
      timestamp: new Date(Date.now() - 15 * 60 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false
    },
    {
      id: 'spike-2',
      videoTitle: 'Quantum Mechanics for Beginners',
      videoCategory: 'Docu',
      previousViewsRate: 850,
      currentViewsRate: 1120,
      spikePercent: 31.7,
      timestamp: new Date(Date.now() - 45 * 60 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: true
    }
  ]);

  const [realtimeSpikesActive, setRealtimeSpikesActive] = useState<boolean>(true);

  // LocalStorage Space Consumption calculations for Video Metadata & Watch History Cache
  const getLocalStorageItemSize = (key: string): number => {
    try {
      const value = localStorage.getItem(key);
      return value ? value.length : 0; // standard estimation of ~1 byte per character
    } catch (e) {
      return 0;
    }
  };

  const metadataBytes = getLocalStorageItemSize('utube_offline_videos');
  const historyBytes = getLocalStorageItemSize('utube_offline_history');
  const otherStateBytes = getLocalStorageItemSize('utube_liked_videos') + 
                          getLocalStorageItemSize('utube_watch_later') + 
                          getLocalStorageItemSize('utube_subscribed_channels') + 
                          getLocalStorageItemSize('utube_categories') +
                          getLocalStorageItemSize('utube_theme_color') +
                          getLocalStorageItemSize('utube_user_name') +
                          getLocalStorageItemSize('utube_user_avatar');

  const totalMetadataHistoryBytes = metadataBytes + historyBytes;
  const totalAllLocalStorageBytes = totalMetadataHistoryBytes + otherStateBytes;

  const formatByteSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    if (bytes < 1024) return `${bytes} Bytes`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(2)} KB`;
    return `${(bytes / 1048576).toFixed(2)} MB`;
  };

  // 5MB is standard quota for modern localStorage (5,242,880 Bytes)
  const quotaBytes = 5242880; 
  const cacheQuotaPercentage = Math.min((totalAllLocalStorageBytes / quotaBytes) * 100, 100);

  // Dynamic Views Growth Trend Data based on Video Views
  const viewsGrowthData = React.useMemo(() => {
    const parseViewsStr = (viewsStr: string): number => {
      const cleanStr = viewsStr.toLowerCase().replace(/views| /g, '');
      if (cleanStr.endsWith('m')) {
        return parseFloat(cleanStr.slice(0, -1)) * 1000000;
      }
      if (cleanStr.endsWith('k')) {
        return parseFloat(cleanStr.slice(0, -1)) * 1000;
      }
      const parsed = parseInt(cleanStr.replace(/,/g, ''), 10);
      return isNaN(parsed) ? 25000 : parsed;
    };

    const totalViews = videos.reduce((acc, video) => acc + parseViewsStr(video.views), 0);
    const baseline = totalViews > 0 ? totalViews : 485000;

    const data = [];
    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const now = new Date();

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const dayName = weekdays[d.getDay()];
      const dateStr = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

      // Calculate daily variation growth factor
      const dailyGrowthRate = 0.03 + (Math.sin(i * 1.5) + 1) * 0.025; 
      const dailyNewViews = Math.round(baseline * dailyGrowthRate);
      
      // Cumulative views growth factor backwards from baseline
      const reductionFactor = 1 - (i * 0.045);
      const cumulativeViews = Math.round(baseline * reductionFactor);

      data.push({
        day: dayName,
        date: dateStr,
        dailyViews: dailyNewViews,
        cumulativeViews: cumulativeViews,
        streamingHours: Math.round(4.5 + (Math.sin(i * 1.3) + 1) * 1.8),
        giftConversions: Math.round(15 + (Math.cos(i * 1.7) + 1) * 10),
      });
    }
    return data;
  }, [videos]);

  // Primary Workspace Tabs
  // 'overview' | 'accounts' | 'advertising' | 'affiliates' | 'settings' | 'history'
  const [dashboardTab, setDashboardTab] = useState<'overview' | 'accounts' | 'advertising' | 'affiliates' | 'settings' | 'history'>('overview');

  // Interactive state parameters
  const [earningsClaimed, setEarningsClaimed] = useState(false);
  const [claimedValue, setClaimedValue] = useState(0);
  const [affiliateSearch, setAffiliateSearch] = useState('');
  const [historySearch, setHistorySearch] = useState('');

  // Setting customization states (stored with safe defaults or local storage)
  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg' | 'xl'>('base');
  const [layoutScale, setLayoutScale] = useState<'compact' | 'comfortable' | 'cinematic'>('comfortable');
  const [bannerPreset, setBannerPreset] = useState<'cyberpunk' | 'matrix' | 'cosmic' | 'sunset' | 'mono'>('cyberpunk');
  const [customBannerUrl, setCustomBannerUrl] = useState('');
  const [glowBlur, setGlowBlur] = useState(12);
  const [glowOpacity, setGlowOpacity] = useState(20);
  
  // Video playback preferences
  const [videoPref, setVideoPref] = useState({
    autoplay: true,
    preload3: true,
    loopShorts: true,
    defaultCC: false,
    hardwareAccel: true
  });

  // Disk space state
  const [diskCacheUsed, setDiskCacheUsed] = useState(424.2); // MB
  const [isPurgingCache, setIsPurgingCache] = useState(false);

  // Video Studio Tiers
  // 'low' | 'high' | 'professional'
  const [activeStudioTier, setActiveStudioTier] = useState<'low' | 'high' | 'professional'>('low');
  const [showUpgradeModal, setShowUpgradeModal] = useState<boolean>(false);
  const [upgradeTarget, setUpgradeTarget] = useState<'high' | 'professional' | null>(null);
  const [isProcessingBilling, setIsProcessingBilling] = useState(false);

  // New ad campaign form state
  const [adsList, setAdsList] = useState([
    { id: 'ad-1', title: 'Neon Gamer Keyboard Promo', target: 'Gaming', budget: 150, spent: 42.5, clicks: 1240, ctr: '4.2%', status: 'Active', cover: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&q=80&w=400' },
    { id: 'ad-2', title: 'SoundCloud Synthwave Loops', target: 'Music', budget: 300, spent: 189.2, clicks: 3560, ctr: '5.8%', status: 'Active', cover: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=400' }
  ]);
  const [newAdTitle, setNewAdTitle] = useState('');
  const [newAdTarget, setNewAdTarget] = useState('Gaming');
  const [newAdBudget, setNewAdBudget] = useState(100);
  const [newAdCover, setNewAdCover] = useState('https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=400');

  // Coin Purchase packages state
  const coinPackages = [
    { id: 'pkg-1', coins: 500, price: 4.99, badge: 'Starter Pack' },
    { id: 'pkg-2', coins: 1200, price: 9.99, badge: 'Popular choice', hot: true },
    { id: 'pkg-3', coins: 3000, price: 24.99, badge: 'Pro Broadcaster' },
    { id: 'pkg-4', coins: 7500, price: 59.99, badge: 'Whale Gifter VIP' }
  ];

  // Coins transfer simulator
  const [transferRecipient, setTransferRecipient] = useState('');
  const [transferAmount, setTransferAmount] = useState(100);
  const [isTransferring, setIsTransferring] = useState(false);
  const [expandedTierIndex, setExpandedTierIndex] = useState<number | null>(null);

  // Gifting leaderboard stats
  const receivedGiftsList = [
    { name: 'Crown Gift', count: 6, value: 300, icon: '👑', color: 'text-amber-400' },
    { name: 'Rocket Thruster', count: 18, value: 450, icon: '🚀', color: 'text-purple-400' },
    { name: 'Diamond Sparkle', count: 54, value: 540, icon: '💎', color: 'text-cyan-400' },
    { name: 'Cosmic Heart', count: 245, value: 245, icon: '❤️', color: 'text-rose-400' }
  ];

  // Linked cards state
  const [billingCards, setBillingCards] = useState([
    { id: 'card-1', brand: 'Visa', last4: '4242', exp: '12/28', active: true },
    { id: 'card-2', brand: 'Mastercard', last4: '9876', exp: '06/29', active: false }
  ]);
  const [newCardName, setNewCardName] = useState('');
  const [newCardNumber, setNewCardNumber] = useState('');
  const [newCardExp, setNewCardExp] = useState('');
  const [newCardCvc, setNewCardCvc] = useState('');
  const [showAddCard, setShowAddCard] = useState(false);

  // API Key Management State
  const [apiKeys, setApiKeys] = useState([
    { id: 'ak-1', name: 'Tokyo Live Chat Gating', token: 'ut_live_7a3d90f23b81180bc419f95d12', created: '2026-03-12', status: 'active', scope: 'Read Chat' },
    { id: 'ak-2', name: 'Local Obsidian Sync Webhook', token: 'ut_webhook_bc88192a9918731bdaef123c', created: '2026-05-18', status: 'active', scope: 'Webhooks' }
  ]);
  const [newKeyName, setNewKeyName] = useState('');
  const [newKeyScope, setNewKeyScope] = useState('Read Chat');
  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null);
  const [visibleKeyId, setVisibleKeyId] = useState<string | null>(null);

  // SQLite mocked transaction history
  const [transactionsList, setTransactionsList] = useState([
    { id: 'tx-104', type: 'Ad Campaign Refill', amount: '-$50.00', date: '2026-06-25 04:12', status: 'Cleared' },
    { id: 'tx-103', type: 'Received Gift: Crown from @VIP_Gamer', amount: '+1,000 Coins', date: '2026-06-24 18:45', status: 'Cleared' },
    { id: 'tx-102', type: 'Affiliate Tier 3 Payout', amount: '+210 Coins', date: '2026-06-23 11:20', status: 'Cleared' },
    { id: 'tx-101', type: 'Coin Bundle Purchase (1,200 pkg)', amount: '-$9.99', date: '2026-06-22 09:30', status: 'Cleared' }
  ]);

  // Active API & System request log state
  const [apiLogs, setApiLogs] = useState<Array<{ timestamp: string; method: string; endpoint: string; status: number; type: 'API' | 'SYS' | 'WALLET' | 'ADS' | 'CDN'; message?: string }>>([
    { timestamp: new Date(Date.now() - 600000).toISOString(), method: 'SYS', endpoint: 'Connected to isolated SQLite relational cluster securely.', status: 200, type: 'SYS', message: 'Connected to isolated SQLite relational cluster securely.' },
    { timestamp: new Date(Date.now() - 480000).toISOString(), method: 'CDN', endpoint: 'Initializing custom visual theme presets successfully.', status: 200, type: 'CDN', message: 'Initializing custom visual theme presets successfully.' },
    { timestamp: new Date(Date.now() - 360000).toISOString(), method: 'GET', endpoint: '/api/v1/channels/live', status: 200, type: 'API' },
    { timestamp: new Date(Date.now() - 300000).toISOString(), method: 'WALLET', endpoint: 'Crypto address BC1Q9... validated on Bitcoin chain ledger.', status: 200, type: 'WALLET', message: 'Crypto address BC1Q9... validated on Bitcoin chain ledger.' },
    { timestamp: new Date(Date.now() - 240000).toISOString(), method: 'GET', endpoint: '/api/v1/wallet/ledger', status: 200, type: 'WALLET' },
    { timestamp: new Date(Date.now() - 180000).toISOString(), method: 'ADS', endpoint: 'Banner campaign CTR tracking optimized for categories.', status: 200, type: 'ADS', message: 'Banner campaign CTR tracking optimized for categories.' },
    { timestamp: new Date(Date.now() - 120000).toISOString(), method: 'GET', endpoint: '/api/v1/advertising/metrics', status: 200, type: 'ADS' },
  ]);

  const logEvent = (type: 'API' | 'SYS' | 'WALLET' | 'ADS' | 'CDN', method: string, endpoint: string, status: number, message?: string) => {
    setApiLogs(prev => [
      {
        timestamp: new Date().toISOString(),
        type,
        method,
        endpoint,
        status,
        message
      },
      ...prev
    ]);
  };

  const handleDownloadLogs = () => {
    // Collect stats, session logs, and api history
    const payload = {
      download_timestamp: new Date().toISOString(),
      system_environment: {
        agent_os: "Utube Media Management OS v2.4",
        platform: "React 18 & TypeScript High Performance Sandbox",
        connection_status: "CONNECTED",
        fps: 60,
        latency_ms: 42,
        cache_metrics: {
          disk_allocated_mb: 1024,
          disk_used_mb: diskCacheUsed,
          retention_policy: "volatile_session_cache"
        }
      },
      user_profile: {
        identity: "push2playlive@gmail.com",
        current_wallet_balance_coins: coinsBalance,
        active_theme_accent: themeColor,
        studio_subscription_level: activeStudioTier
      },
      session_analytics_telemetry: {
        weekly_streaming_hours: 42.8,
        combined_channel_views_hits: "245.8K",
        payout_ready_pascals: earningsClaimed ? 0 : (450 + 210 + 95 + 40 + 290 + 110),
        crypto_wallet_holdings: cryptoWallets.map(w => ({
          asset: w.symbol,
          balance: w.balance,
          fiat_value: w.value,
          market_rate: w.rate,
          chain_verified_address: w.addr
        }))
      },
      active_api_keys: apiKeys.map(k => ({
        id: k.id,
        name: k.name,
        masked_token: k.token.substring(0, 10) + '...' + k.token.substring(k.token.length - 4),
        created_at: k.created,
        permission_scope: k.scope,
        status: k.status
      })),
      advertising_campaigns: adsList.map(a => ({
        id: a.id,
        title: a.title,
        demographics_target: a.target,
        budget_usd: a.budget,
        spent_usd: a.spent,
        clicks_registered: a.clicks,
        click_through_rate: a.ctr,
        campaign_status: a.status
      })),
      transaction_ledger: transactionsList,
      watched_videos_history_ids: watchedHistory,
      system_api_request_history: apiLogs
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(payload, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `ut_media_session_logs_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    soundChirpCode(900);
    addToast('Successfully compiled and downloaded formatted session analytics ledger!', 'success');
  };

  // Crypto balances state
  const cryptoWallets = [
    { symbol: 'BTC', name: 'Bitcoin', rate: '$62,450.00', balance: '0.142 BTC', value: '$8,867.90', change: '+2.4%', up: true, addr: 'bc1q928unp0a8w873hauehsn28shdnw9823h' },
    { symbol: 'ETH', name: 'Ethereum', rate: '$3,480.00', balance: '2.34 ETH', value: '$8,143.20', change: '-1.1%', up: false, addr: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F' },
    { symbol: 'SOL', name: 'Solana', rate: '$148.50', balance: '18.5 SOL', value: '$2,747.25', change: '+12.8%', up: true, addr: 'SoL17656EC7ab88b098defB751B7401B5f6d8976F' }
  ];

  // 5-tier high quality mock network hierarchy
  const affiliateNetworkRoot: AffiliateNode = {
    name: "You (Utube Pioneer)",
    role: "Global Hub Lead",
    tier: 1,
    earnings: 1250,
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150",
    children: [
      {
        name: "Devon Pixel",
        role: "Direct Creator (Tier 2 - 10%)",
        tier: 2,
        earnings: 450,
        avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100",
        children: [
          {
            name: "Aura Sound",
            role: "Referral (Tier 3 - 5%)",
            tier: 3,
            earnings: 210,
            avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100",
            children: [
              {
                name: "Sol Eclipse",
                role: "Micro Partner (Tier 4 - 3%)",
                tier: 4,
                earnings: 95,
                avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=100",
                children: [
                  {
                    name: "Wiz Spark",
                    role: "Affiliate Node (Tier 5 - 1% Passive)",
                    tier: 5,
                    earnings: 40,
                    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100"
                  }
                ]
              }
            ]
          }
        ]
      },
      {
        name: "Sonia Beat",
        role: "Direct Creator (Tier 2 - 10%)",
        tier: 2,
        earnings: 290,
        avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=80&w=100",
        children: [
          {
            name: "Hyper Wave",
            role: "Referral (Tier 3 - 5%)",
            tier: 3,
            earnings: 110,
            avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=100"
          }
        ]
      }
    ]
  };

  // Sound triggers
  const soundChirpCode = (freq: number) => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.25);
    } catch (e) {}
  };

  // Real-time Video View Rate Spike Alert generation
  const triggerSimulatedSpike = () => {
    if (videos.length === 0) return;
    
    // Pick random video from the active database catalog
    const randomVideo = videos[Math.floor(Math.random() * videos.length)];
    
    // Generate a spike percentage of more than 20% (e.g., 20.5% to 48.2%)
    const spikePercent = parseFloat((20.5 + Math.random() * 26).toFixed(1));
    const previousViewsRate = Math.floor(650 + Math.random() * 2200);
    const currentViewsRate = Math.round(previousViewsRate * (1 + spikePercent / 100));
    
    const newAlert = {
      id: `spike-${Date.now()}`,
      videoTitle: randomVideo.title,
      videoCategory: randomVideo.category || 'Streaming',
      previousViewsRate,
      currentViewsRate,
      spikePercent,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false
    };

    setSpikeAlerts(prev => [newAlert, ...prev].slice(0, 10)); // keep last 10 alerts
    
    // Inject alert telemetry trace into high-fidelity SQLite API Logs
    logEvent(
      'SYS', 
      'SPIKE', 
      `/api/analytics/alerts/${randomVideo.id}`, 
      200, 
      `Surge Alert: "${randomVideo.title}" view rate surged +${spikePercent}% (${previousViewsRate}/hr -> ${currentViewsRate}/hr) in 1-hr window.`
    );

    // Dynamic high-fidelity sound notification
    soundChirpCode(780);
    setTimeout(() => soundChirpCode(1050), 75);

    // Trigger visual toast notification
    addToast(`📈 View Rate Spike: "${randomVideo.title}" view rate rose by +${spikePercent}%!`, 'success');
  };

  useEffect(() => {
    if (!realtimeSpikesActive) return;

    // Simulate auto view spikes every 35 seconds to keep the telemetry alive
    const interval = setInterval(() => {
      triggerSimulatedSpike();
    }, 35000);

    return () => clearInterval(interval);
  }, [realtimeSpikesActive, videos]);

  // Real-time System Health & Simulated API Availability States
  const [systemHealth, setSystemHealth] = useState<'operational' | 'degraded' | 'maintenance'>('operational');
  const [healthLatency, setHealthLatency] = useState<number>(34);
  const [lastHealthCheck, setLastHealthCheck] = useState<string>(new Date().toLocaleTimeString());
  const [isHealthChecking, setIsHealthChecking] = useState<boolean>(false);
  const [healthCountdown, setHealthCountdown] = useState<number>(30);

  const runSystemHealthCheck = (isManual: boolean = false) => {
    setIsHealthChecking(true);
    if (isManual) {
      soundChirpCode(680);
    }

    setTimeout(() => {
      const roll = Math.random() * 100;
      let newStatus: 'operational' | 'degraded' | 'maintenance' = 'operational';
      let latency = Math.floor(18 + Math.random() * 25);
      let responseMsg = 'API status index operational (HTTP 200 OK)';
      let logStatus = 200;

      if (roll > 95) {
        newStatus = 'maintenance';
        latency = Math.floor(110 + Math.random() * 80);
        responseMsg = 'Gateway Server Under Scheduled Maintenance (HTTP 503 Service Unavailable)';
        logStatus = 503;
      } else if (roll > 85) {
        newStatus = 'degraded';
        latency = Math.floor(190 + Math.random() * 140);
        responseMsg = 'Degraded performance warning (HTTP 200 Gateway Timeout)';
        logStatus = 200;
      }

      setSystemHealth(newStatus);
      setHealthLatency(latency);
      setLastHealthCheck(new Date().toLocaleTimeString());
      setIsHealthChecking(false);
      setHealthCountdown(30);

      if (newStatus === 'operational') {
        soundChirpCode(880);
        if (isManual) {
          addToast('Manual health diagnostics passed successfully!', 'success');
        }
        logEvent('API', 'GET', '/api/v1/system/health', logStatus, `Health Check: ${responseMsg} - latency ${latency}ms.`);
      } else if (newStatus === 'degraded') {
        soundChirpCode(440);
        addToast('Warning: Degraded API latency response index detected!', 'warn');
        logEvent('API', 'GET', '/api/v1/system/health', logStatus, `Health Check: ${responseMsg} - latency ${latency}ms.`);
      } else {
        soundChirpCode(330);
        addToast('Alert: API endpoints under scheduled node maintenance!', 'warn');
        logEvent('API', 'GET', '/api/v1/system/health', logStatus, `Health Check: ${responseMsg} - latency ${latency}ms.`);
      }
    }, 1000);
  };

  useEffect(() => {
    const intervalId = setInterval(() => {
      setHealthCountdown(prev => {
        if (prev <= 1) {
          runSystemHealthCheck(false);
          return 30;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(intervalId);
  }, []);

  // Claim direct passive income commissions
  const claimCommissions = () => {
    if (earningsClaimed) return;
    const accumulated = 450 + 210 + 95 + 40 + 290 + 110; // child commissions sum
    addCoins(accumulated);
    setClaimedValue(accumulated);
    setEarningsClaimed(true);
    soundChirpCode(880);
    
    // Add transaction to log
    setTransactionsList(prev => [
      { id: `tx-${Date.now()}`, type: 'Claimed Affiliate Network Commissions', amount: `+${accumulated} Coins`, date: 'Just Now', status: 'Cleared' },
      ...prev
    ]);
    addToast(`Commissions processed: claimed ${accumulated} UTube Coins successfully!`, 'success');
    logEvent('WALLET', 'POST', '/api/v1/wallet/commission/claim', 200);
    logEvent('WALLET', 'SYS', 'Claimed passive affiliate commissions successfully.', 200, `Redeemed ${accumulated} Coins from downlines.`);
  };

  // Buy custom loyalty coin bundles
  const buyCoinBundle = (coins: number, price: number) => {
    addCoins(coins);
    soundChirpCode(980);
    
    // Add transaction log
    setTransactionsList(prev => [
      { id: `tx-${Date.now()}`, type: `Purchased Bundle (${coins.toLocaleString()} Coins)`, amount: `-$${price}`, date: 'Just Now', status: 'Cleared' },
      ...prev
    ]);
    addToast(`Successfully charged credit card for $${price}. Credited +${coins} UTube Coins!`, 'success');
    logEvent('WALLET', 'POST', '/api/v1/wallet/coins/purchase', 200);
    logEvent('WALLET', 'SYS', 'Coin bundle credit processed successfully.', 200, `Purchased +${coins} Coins for $${price}.`);
  };

  // Send Coins simulator
  const handleCoinsTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferRecipient.trim()) {
      addToast('Please enter a recipient username!', 'warn');
      return;
    }
    if (transferAmount <= 0 || transferAmount > coinsBalance) {
      addToast('Invalid transfer amount or insufficient coin balance!', 'warn');
      return;
    }

    setIsTransferring(true);
    soundChirpCode(330);
    
    setTimeout(() => {
      const success = spendCoins(transferAmount);
      setIsTransferring(false);
      if (success) {
        soundChirpCode(640);
        setTransactionsList(prev => [
          { id: `tx-${Date.now()}`, type: `Transferred Coins to @${transferRecipient}`, amount: `-${transferAmount} Coins`, date: 'Just Now', status: 'Cleared' },
          ...prev
        ]);
        addToast(`Transferred ${transferAmount} UTube Coins to @${transferRecipient} securely!`, 'success');
        setTransferRecipient('');
      } else {
        addToast('Transfer failed. Please check your points balance.', 'warn');
      }
    }, 1200);
  };

  // New Ad Campaign Creator
  const handleCreateAd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdTitle.trim()) {
      addToast('Please input an advertising campaign title!', 'warn');
      return;
    }

    const newAd = {
      id: `ad-${Date.now()}`,
      title: newAdTitle,
      target: newAdTarget,
      budget: newAdBudget,
      spent: 0,
      clicks: 0,
      ctr: '0.0%',
      status: 'Active',
      cover: newAdCover
    };

    setAdsList(prev => [newAd, ...prev]);
    setTransactionsList(prev => [
      { id: `tx-${Date.now()}`, type: `Created Ad: ${newAdTitle}`, amount: `-$${newAdBudget.toFixed(2)}`, date: 'Just Now', status: 'Cleared' },
      ...prev
    ]);

    soundChirpCode(750);
    addToast(`Campaign "${newAdTitle}" has been queued. Transcoding banners...`, 'success');
    setNewAdTitle('');
    logEvent('ADS', 'POST', '/api/v1/advertising/campaign', 201);
    logEvent('ADS', 'SYS', 'Launched and queued sponsored ad campaign.', 201, `Campaign "${newAdTitle}" active with budget $${newAdBudget}.`);
  };

  // Add Credit/Debit Card Simulation
  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCardNumber.length < 12 || !newCardName.trim()) {
      addToast('Invalid credit card format or name!', 'warn');
      return;
    }

    const last4 = newCardNumber.slice(-4);
    const brand = newCardNumber.startsWith('5') ? 'Mastercard' : 'Visa';

    setBillingCards(prev => [
      ...prev.map(c => ({ ...c, active: false })),
      { id: `card-${Date.now()}`, brand, last4, exp: newCardExp || '12/29', active: true }
    ]);

    soundChirpCode(620);
    addToast(`Securely bound card ending in *${last4} with 256-bit AES encryption!`, 'success');
    setNewCardName('');
    setNewCardNumber('');
    setNewCardExp('');
    setNewCardCvc('');
    setShowAddCard(false);
  };

  // API Key Generation, Copy, & Revocation handlers
  const handleGenerateApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName.trim()) {
      addToast('Please enter a unique name/identifier for the API key!', 'warn');
      return;
    }

    const keyPrefix = newKeyScope === 'Webhooks' ? 'ut_webhook' : newKeyScope === 'Read Chat' ? 'ut_live' : 'ut_admin';
    const randChars = Math.random().toString(36).substring(2, 10) + Math.random().toString(36).substring(2, 10);
    const generatedToken = `${keyPrefix}_${randChars}`;

    const newKey = {
      id: `ak-${Date.now()}`,
      name: newKeyName,
      token: generatedToken,
      created: new Date().toISOString().split('T')[0],
      status: 'active',
      scope: newKeyScope
    };

    setApiKeys(prev => [newKey, ...prev]);
    soundChirpCode(750);
    addToast(`Successfully generated "${newKeyName}" token under SSL channel!`, 'success');
    setNewKeyName('');
    logEvent('API', 'POST', '/api/v1/developer/keys', 201);
    logEvent('API', 'SYS', 'Provisioned new API access token securely.', 201, `Key "${newKeyName}" created with scope: ${newKeyScope}.`);
  };

  const handleRevokeApiKey = (id: string, name: string) => {
    setApiKeys(prev => prev.filter(k => k.id !== id));
    soundChirpCode(320);
    addToast(`Revoked API token "${name}" immediately. Access denied on regional edge proxies.`, 'warn');
    logEvent('API', 'DELETE', `/api/v1/developer/keys/${id}`, 200);
    logEvent('API', 'SYS', 'Access token revoked immediately.', 200, `Revoked key: "${name}".`);
  };

  const handleCopyApiKey = (id: string, token: string) => {
    navigator.clipboard.writeText(token);
    setCopiedKeyId(id);
    soundChirpCode(640);
    addToast('Copied API key to clipboard!', 'success');
    setTimeout(() => setCopiedKeyId(null), 2000);
  };

  // Clean Browser Workspace Cache Memory Simulation
  const handleClearCache = () => {
    setIsPurgingCache(true);
    soundChirpCode(220);
    
    setTimeout(() => {
      resetOfflineCache();
      setDiskCacheUsed(0);
      setIsPurgingCache(false);
      soundChirpCode(880);
      addToast('Offline Cache, video metadata, and watch history reset successfully!', 'success');
    }, 2000);
  };

  // Video Studio Tier Upgrades Simulation
  const processStudioUpgrade = (tier: 'high' | 'professional') => {
    setUpgradeTarget(tier);
    setShowUpgradeModal(true);
  };

  const confirmStudioUpgrade = () => {
    if (!upgradeTarget) return;
    setIsProcessingBilling(true);
    soundChirpCode(440);

    setTimeout(() => {
      setActiveStudioTier(upgradeTarget);
      setIsProcessingBilling(false);
      setShowUpgradeModal(false);
      soundChirpCode(990);
      
      const price = upgradeTarget === 'high' ? '$9.99' : '$29.99';
      setTransactionsList(prev => [
        { id: `tx-${Date.now()}`, type: `Upgraded to ${upgradeTarget === 'high' ? 'High Video' : 'Professional'} Studio`, amount: `-${price}/mo`, date: 'Just Now', status: 'Active' },
        ...prev
      ]);

      addToast(`Workspace elevated! Active Level: ${upgradeTarget === 'high' ? 'High Video' : 'Professional Studio'}`, 'success');
    }, 2500);
  };

  // Dynamic typography sizing based on settings
  const getFontSizeClass = () => {
    switch (fontSize) {
      case 'sm': return 'text-xs';
      case 'lg': return 'text-lg';
      case 'xl': return 'text-xl';
      default: return 'text-sm';
    }
  };

  // Dynamic padding and margin sizing based on settings
  const getLayoutClass = () => {
    switch (layoutScale) {
      case 'compact': return 'p-3 gap-3 md:gap-4';
      case 'cinematic': return 'p-8 gap-8 md:gap-10';
      default: return 'p-5 gap-6 md:gap-8';
    }
  };

  // Header Cover Banner Presets Mapping
  const getHeaderBannerBg = () => {
    if (customBannerUrl.trim()) {
      return { backgroundImage: `url(${customBannerUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' };
    }
    
    switch (bannerPreset) {
      case 'matrix':
        return { background: 'linear-gradient(135deg, #052e16 0%, #000000 100%)', borderLeft: '4px solid #10b981' };
      case 'cosmic':
        return { background: 'linear-gradient(135deg, #2e1065 0%, #030712 100%)', borderLeft: '4px solid #8b5cf6' };
      case 'sunset':
        return { background: 'linear-gradient(135deg, #7c2d12 0%, #09090b 100%)', borderLeft: '4px solid #f97316' };
      case 'mono':
        return { background: 'linear-gradient(135deg, #18181b 0%, #020617 100%)', borderLeft: '4px solid #a1a1aa' };
      default: // cyberpunk preset
        return { background: 'linear-gradient(135deg, #500725 0%, #09090b 100%)', borderLeft: '4px solid #ec4899' };
    }
  };

  // Helper for recursive downline search
  const matchesSearch = (node: AffiliateNode, term: string): boolean => {
    if (!term) return true;
    const lower = term.toLowerCase();
    if (node.name.toLowerCase().includes(lower) || node.role.toLowerCase().includes(lower)) return true;
    return !!node.children?.some(child => matchesSearch(child, term));
  };

  return (
    <div className={`w-full max-w-7xl mx-auto px-4 py-4 text-white font-sans ${getFontSizeClass()}`}>
      
      {/* PROFESSIONAL BANNER COVER HEADER WITH ACCENT PRESETS */}
      <div 
        style={getHeaderBannerBg()}
        className="p-6 md:p-8 rounded-3xl border border-white/5 shadow-2xl relative overflow-hidden mb-6 transition-all duration-500"
      >
        <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px] pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,var(--neon-color),transparent_60%)] opacity-15 pointer-events-none select-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono tracking-widest font-extrabold uppercase bg-white/10 text-white flex items-center gap-1">
                <Activity className="w-3 h-3 text-emerald-400 animate-pulse" />
                Live Cloud Sync
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-extrabold uppercase bg-emerald-500/15 text-emerald-400">
                Studio level: {activeStudioTier.toUpperCase()}
              </span>
            </div>
            <h2 className="font-heading font-black text-2xl md:text-3xl flex items-center gap-2.5 tracking-tight">
              <Sparkles className="w-7 h-7" style={{ color: themeColor }} />
              Workspace Studio Portal
            </h2>
            <p className="text-xs text-zinc-300 max-w-xl font-medium leading-relaxed">
              Utube Media content creation workspace. Access high-fidelity ad trackers, 5-tier referral commissions ledger, multicurrency crypto vaults, and system rendering configurations.
            </p>
          </div>

          {/* Quick Stats Display */}
          <div className="flex flex-wrap gap-4">
            <div className="p-3.5 bg-zinc-950/70 border border-white/5 rounded-2xl flex items-center gap-3 shadow-xl">
              <div className="w-10 h-10 rounded-xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center shrink-0">
                <Coins className="w-5 h-5 text-yellow-500" />
              </div>
              <div>
                <span className="text-[9px] text-zinc-500 font-mono block leading-none mb-1 uppercase tracking-wider">UTube Coins</span>
                <span className="text-base font-mono font-black text-yellow-400 leading-none">{coinsBalance.toLocaleString()}</span>
              </div>
            </div>

            <div className="p-3.5 bg-zinc-950/70 border border-white/5 rounded-2xl flex items-center gap-3 shadow-xl">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shrink-0">
                <Activity className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <span className="text-[9px] text-zinc-500 font-mono block leading-none mb-1 uppercase tracking-wider">System Rank</span>
                <span className="text-base font-heading font-black text-purple-300 leading-none">Pioneer #04</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* HORIZONTAL SECONDARY WORKSPACE NAV TABS */}
      <div id="dashboard-navbar-sub" className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 border-b border-white/5 scrollbar-none">
        {[
          { id: 'overview', label: 'Dashboard Overview', icon: Tv },
          { id: 'accounts', label: 'Accounts & Wallets', icon: Wallet },
          { id: 'advertising', label: 'Ads & Income Streams', icon: Megaphone },
          { id: 'affiliates', label: '5-Tier Downline Tree', icon: Users },
          { id: 'history', label: 'Watch History', icon: Clock },
          { id: 'settings', label: 'Workspace Settings', icon: Settings },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = dashboardTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setDashboardTab(tab.id as any);
                soundChirpCode(480);
              }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                isActive 
                  ? 'text-white border-white/10' 
                  : 'text-zinc-400 bg-white/[0.01] border-transparent hover:text-white hover:bg-white/[0.03]'
              }`}
              style={isActive ? { backgroundColor: `${themeColor}1F`, borderColor: themeColor } : undefined}
            >
              <Icon className="w-4 h-4 shrink-0" style={{ color: isActive ? themeColor : undefined }} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* CORE ACTIVE WORKSPACE CONTENT DISPLAY */}
      <AnimatePresence mode="wait">
        <motion.div
          key={dashboardTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className={`grid grid-cols-1 lg:grid-cols-12 ${getLayoutClass()}`}
        >
          
          {/* ======================================= */}
          {/* TAB 1: WORKSPACE STUDIO OVERVIEW         */}
          {/* ======================================= */}
          {dashboardTab === 'overview' && (
            <>
              {/* Left Column: Quick Actions & Metrics */}
              <div className="lg:col-span-4 space-y-6">
                <span className="font-heading font-extrabold text-[10px] text-zinc-500 tracking-wider uppercase block">Core Stream Telemetry</span>
                
                <div className="grid grid-cols-1 gap-4">
                  {[
                    { label: 'Weekly Streaming Time', val: '42.8 hrs', dev: '+12.5%', color: 'text-cyan-400', desc: 'Active camera feeds encoded' },
                    { label: 'Combined Channel Views', val: '245.8K hits', dev: '+62.1%', color: 'text-emerald-400', desc: 'Includes Shorts traffic index' },
                    { label: 'Claimable Node Commission', val: `${450 + 210 + 95 + 40 + 290 + 110} Coins`, dev: earningsClaimed ? 'Claimed' : 'Payout Ready', color: 'text-yellow-400', desc: '5-Tier network passive collection' }
                  ].map((st) => (
                    <div key={st.label} className="p-4 bg-zinc-900/40 border border-white/5 rounded-2xl flex justify-between items-center shadow-md relative overflow-hidden group hover:border-white/10 transition-all">
                      <div>
                        <span className="text-[10px] text-zinc-500 font-semibold block uppercase tracking-wider">{st.label}</span>
                        <span className="text-xl font-mono font-black text-white mt-1.5 block tracking-tight">{st.val}</span>
                        <span className="text-[9px] text-zinc-500 mt-1 block">{st.desc}</span>
                      </div>
                      <span className={`text-[10px] font-mono font-black px-2 py-0.5 rounded-lg bg-white/[0.02] ${st.color}`}>{st.dev}</span>
                    </div>
                  ))}
                </div>

                <div className="p-5 bg-zinc-900/60 rounded-3xl border border-white/5 space-y-4">
                  <div className="flex justify-between items-center pb-2.5 border-b border-white/5">
                    <span className="font-heading font-extrabold text-[10px] text-zinc-400 uppercase tracking-wider">Passive Downlines</span>
                    <button 
                      onClick={claimCommissions}
                      disabled={earningsClaimed}
                      className={`px-3.5 py-2 rounded-xl font-bold text-[10px] flex items-center gap-1.5 transition-all ${
                        earningsClaimed 
                          ? 'bg-zinc-850 text-zinc-500 border border-white/5' 
                          : 'bg-emerald-500 text-black hover:scale-[1.03] active:scale-95 cursor-pointer font-black'
                      }`}
                    >
                      <HandCoins className="w-3.5 h-3.5" />
                      {earningsClaimed ? 'Commissions Redeemed' : 'Claim Passive Coins'}
                    </button>
                  </div>
                  {earningsClaimed ? (
                    <div className="flex gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs">
                      <Check className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      <span>Commissions claimed successfully! credited {claimedValue} Coins directly.</span>
                    </div>
                  ) : (
                    <p className="text-zinc-400 text-[11px] leading-relaxed">
                      You have nested creators active in your 5-tier affiliate downlines. Click to execute real-time commission payout to your UTube wallet.
                    </p>
                  )}
                </div>

                {/* VIEW RATE SPIKE TELEMETRY CARD */}
                <div id="view-spike-monitor-card" className="p-5 bg-zinc-900/60 rounded-3xl border border-white/5 space-y-4 relative overflow-hidden group hover:border-white/10 transition-all duration-300">
                  <div className="flex justify-between items-center pb-2.5 border-b border-white/5">
                    <div className="flex items-center gap-2">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                      </span>
                      <span className="font-heading font-extrabold text-[10px] text-zinc-400 uppercase tracking-wider">
                        Live Spike Alerts (20% Threshold)
                      </span>
                    </div>

                    <div className="flex items-center gap-2 select-none">
                      <span className="text-[10px] text-zinc-500 font-mono">Auto-Sim</span>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={realtimeSpikesActive} 
                          onChange={(e) => {
                            setRealtimeSpikesActive(e.target.checked);
                            soundChirpCode(e.target.checked ? 600 : 400);
                          }}
                          className="sr-only peer"
                        />
                        <div className="w-8 h-4 bg-zinc-800 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-zinc-400 after:border-zinc-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-emerald-500/25 peer-checked:after:bg-emerald-400 peer-checked:after:border-transparent border border-white/10 transition-all relative"></div>
                      </label>
                    </div>
                  </div>

                  <p className="text-zinc-400 text-[11px] leading-relaxed">
                    Triggers automated alerts when video view rates spike by more than 20% within a rolling 1-hour window, matching simulated server telemetry metrics.
                  </p>

                  {/* Trigger Action */}
                  <div className="flex gap-2">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={triggerSimulatedSpike}
                      className="w-full py-2 rounded-xl bg-gradient-to-r from-emerald-500/10 to-teal-500/10 hover:from-emerald-500/25 hover:to-teal-500/25 border border-emerald-500/20 hover:border-emerald-500/40 text-emerald-400 hover:text-emerald-300 text-[10px] font-black tracking-wider uppercase transition-all cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <TrendingUp className="w-3.5 h-3.5 animate-bounce" style={{ color: themeColor }} />
                      <span>Simulate View Rate Spike</span>
                    </motion.button>
                  </div>

                  {/* Scrollable alerts panel */}
                  <div className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1 scrollbar-none">
                    {spikeAlerts.length === 0 ? (
                      <div className="text-center py-6 border border-dashed border-white/5 rounded-2xl text-zinc-500 text-[11px]">
                        No recent view spike alerts registered yet. Turn on Auto-Sim or click "Simulate View Rate Spike".
                      </div>
                    ) : (
                      spikeAlerts.map((alert) => (
                        <motion.div
                          key={alert.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          className={`p-3 bg-zinc-950/60 rounded-xl border border-white/5 hover:border-white/10 transition-all flex flex-col gap-1.5 relative overflow-hidden group`}
                        >
                          <div className="absolute right-0 top-0 bottom-0 w-1 bg-emerald-500 rounded-r opacity-60 group-hover:opacity-100 transition-opacity" />
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-zinc-900 border border-white/5 text-zinc-400 shrink-0">
                              {alert.videoCategory}
                            </span>
                            <span className="text-[10px] font-mono text-zinc-500">
                              {alert.timestamp}
                            </span>
                          </div>

                          <span className="text-xs font-bold text-zinc-100 font-heading line-clamp-1">
                            {alert.videoTitle}
                          </span>

                          <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/[0.02]">
                            <div className="flex items-baseline gap-1.5 text-[10px] text-zinc-400">
                              <span className="font-mono text-zinc-500">{alert.previousViewsRate}/hr</span>
                              <span className="text-[8px] text-zinc-600 font-bold">&gt;</span>
                              <span className="font-mono text-zinc-300 font-semibold">{alert.currentViewsRate}/hr</span>
                            </div>

                            <span className="text-[10px] font-mono font-black text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-lg flex items-center gap-0.5 shrink-0 shadow-sm">
                              +{alert.spikePercent}%
                            </span>
                          </div>
                        </motion.div>
                      ))
                    )}
                  </div>
                </div>

                {/* RECENTLY WATCHED SECTION */}
                <div className="p-5 bg-zinc-900/60 rounded-3xl border border-white/5 space-y-4 shadow-xl">
                  <div className="flex justify-between items-center pb-2.5 border-b border-white/5">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-zinc-400" style={{ color: themeColor }} />
                      <span className="font-heading font-extrabold text-[10px] text-zinc-400 uppercase tracking-wider">
                        Recently Watched
                      </span>
                    </div>
                    <span className="text-[9px] font-mono text-zinc-500 uppercase">
                      Last 5 Played
                    </span>
                  </div>

                  {watchedHistory.length === 0 ? (
                    <div className="text-center py-8 border border-dashed border-white/5 rounded-2xl">
                      <p className="text-zinc-500 text-[11px]">No videos played recently.</p>
                      <button
                        onClick={() => {
                          setActiveTab('home');
                          try { soundChirpCode(750); } catch(e) {}
                        }}
                        className="mt-2.5 px-3 py-1 bg-white/5 hover:bg-white/10 rounded-xl text-[10px] font-bold text-zinc-300 hover:text-white transition-all cursor-pointer border border-white/5 animate-pulse"
                      >
                        Discover Videos
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {watchedHistory.slice(0, 5).map((vidId) => {
                        const matchedVid = videos.find(v => v.id === vidId);
                        if (!matchedVid) return null;
                        return (
                          <motion.div
                            key={vidId}
                            whileHover={{ scale: 1.01, x: 2 }}
                            onClick={() => {
                              playVideo(matchedVid);
                              setActiveTab('home');
                              try { soundChirpCode(900); } catch(e) {}
                              addToast(`Resuming "${matchedVid.title}"`, 'success');
                            }}
                            className="p-2.5 bg-zinc-950/60 rounded-xl border border-white/5 hover:border-white/10 hover:bg-zinc-900/40 transition-all flex items-center gap-3 cursor-pointer group relative overflow-hidden"
                          >
                            {/* Thumbnail */}
                            <div className="w-16 h-10 rounded-lg overflow-hidden shrink-0 relative bg-zinc-900">
                              <img 
                                src={matchedVid.thumbnailUrl} 
                                alt={matchedVid.title} 
                                className="w-full h-full object-cover transition-transform group-hover:scale-105"
                                referrerPolicy="no-referrer"
                              />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <Play className="w-3 h-3 text-white fill-white" />
                              </div>
                            </div>

                            {/* Info */}
                            <div className="flex-1 min-w-0">
                              <h5 className="text-[11px] font-bold text-zinc-200 group-hover:text-white leading-snug line-clamp-1 truncate">
                                {matchedVid.title}
                              </h5>
                              <p className="text-[9px] text-zinc-500 mt-0.5 truncate">
                                {matchedVid.channelName} • {matchedVid.duration}
                              </p>
                              
                              {/* Progress bar overlay if previously watched */}
                              {matchedVid.progress !== undefined && matchedVid.progress > 0 && (
                                <div className="w-full h-1 bg-zinc-800 rounded-full mt-1 overflow-hidden">
                                  <div 
                                    className="h-full rounded-full transition-all duration-300" 
                                    style={{ width: `${matchedVid.progress}%`, backgroundColor: themeColor }}
                                  />
                                </div>
                              )}
                            </div>

                            {/* Resume indicator */}
                            <ChevronRight className="w-3.5 h-3.5 text-zinc-600 group-hover:text-zinc-400 shrink-0 transition-transform group-hover:translate-x-0.5" />
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Dynamic System Graphs & Studio Health Logs */}
              <div className="lg:col-span-8 space-y-6">
                
                {/* REAL-TIME SYSTEM HEALTH & SIMULATED API AVAILABILITY */}
                <div id="system-health-monitor-card" className="p-5 bg-zinc-900/40 rounded-3xl border border-white/5 space-y-4 relative overflow-hidden group hover:border-white/10 transition-all duration-300">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-[radial-gradient(circle_at_top_right,var(--neon-color),transparent_65%)] opacity-10 pointer-events-none transition-all duration-500" style={{ '--neon-color': systemHealth === 'operational' ? '#10b981' : systemHealth === 'degraded' ? '#f59e0b' : '#f43f5e' } as React.CSSProperties} />
                  
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/5 relative z-10">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 bg-zinc-950 rounded-xl border border-white/5">
                        <Activity className={`w-4 h-4 ${isHealthChecking ? 'animate-pulse text-zinc-400' : systemHealth === 'operational' ? 'text-emerald-400' : systemHealth === 'degraded' ? 'text-amber-400' : 'text-rose-400'}`} />
                      </div>
                      <div>
                        <span className="font-heading font-extrabold text-[10px] text-zinc-500 tracking-wider uppercase block">Simulated Network Telemetry</span>
                        <h3 className="text-sm font-heading font-black text-white mt-0.5 flex items-center gap-1.5">
                          System API Health Registry
                        </h3>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 self-start sm:self-auto shrink-0 relative z-10">
                      {/* Interactive Countdown Progress indicator */}
                      <div className="flex items-center gap-1.5 bg-zinc-950 px-2.5 py-1.5 rounded-xl border border-white/5 text-[10px] font-mono text-zinc-400">
                        <Clock className="w-3.5 h-3.5 text-zinc-500" />
                        <span>Auto-check:</span>
                        <span className="font-bold text-white w-4 text-center">{healthCountdown}s</span>
                      </div>

                      {/* Diagnostic trigger button */}
                      <button
                        onClick={() => runSystemHealthCheck(true)}
                        disabled={isHealthChecking}
                        className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 active:scale-95 border border-white/5 hover:border-white/10 text-zinc-300 hover:text-white transition-all cursor-pointer disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center"
                        title="Force Immediate API Diagnostics Check"
                      >
                        <RefreshCw className={`w-4 h-4 ${isHealthChecking ? 'animate-spin' : ''}`} />
                      </button>
                    </div>
                  </div>

                  {/* Operational Status Display row */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center py-1 relative z-10">
                    <div className="md:col-span-4 flex flex-col gap-1.5">
                      <span className="text-[10px] text-zinc-500 font-mono block">AVAILABILITY INDEX</span>
                      <div className={`px-3 py-1.5 rounded-xl border font-mono font-extrabold text-xs flex items-center justify-between w-full shadow-lg transition-all duration-300 ${
                        systemHealth === 'degraded'
                          ? 'text-amber-400 bg-amber-500/10 border-amber-500/25'
                          : systemHealth === 'maintenance'
                          ? 'text-rose-400 bg-rose-500/10 border-rose-500/25'
                          : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25'
                      }`}>
                        <span className="flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full animate-pulse ${
                            systemHealth === 'degraded'
                              ? 'bg-amber-400'
                              : systemHealth === 'maintenance'
                              ? 'bg-rose-400'
                              : 'bg-emerald-400'
                          }`} />
                          {systemHealth.toUpperCase()}
                        </span>
                        <span className="text-[9px] text-zinc-500 font-bold">{systemHealth === 'maintenance' ? '503 ERR' : '200 OK'}</span>
                      </div>
                    </div>

                    <div className="md:col-span-8">
                      <p className="text-[11px] text-zinc-400 leading-relaxed font-medium">
                        {isHealthChecking 
                          ? 'Executing secure RPC ping loop handshakes with remote edge proxies...' 
                          : systemHealth === 'degraded'
                          ? 'Minor simulated API latency spike detected on remote ingestion edge node. Autonomic proxy failover active.'
                          : systemHealth === 'maintenance'
                          ? 'Regional database node under scheduled cluster maintenance. Read-only replica activated dynamically.'
                          : 'All regional API gateways, core rendering engines, and HLS streaming servers are fully operational.'
                        }
                      </p>
                    </div>
                  </div>

                  {/* Micro stats indicators */}
                  <div className="grid grid-cols-3 gap-3 pt-1 relative z-10">
                    <div className="p-3 bg-zinc-950/60 border border-white/5 rounded-2xl relative overflow-hidden">
                      <span className="text-[9px] text-zinc-500 font-mono block uppercase">Latency check</span>
                      {isHealthChecking ? (
                        <div className="h-5 w-16 bg-white/5 animate-pulse rounded-md mt-1.5" />
                      ) : (
                        <div className="flex items-baseline gap-1.5 mt-1.5">
                          <span className={`text-base font-mono font-black ${systemHealth === 'operational' ? 'text-white' : systemHealth === 'degraded' ? 'text-amber-400' : 'text-rose-400'}`}>
                            {healthLatency}ms
                          </span>
                          <span className="text-[8px] text-zinc-500 font-mono">RTT</span>
                        </div>
                      )}
                    </div>

                    <div className="p-3 bg-zinc-950/60 border border-white/5 rounded-2xl relative overflow-hidden">
                      <span className="text-[9px] text-zinc-500 font-mono block uppercase">Uptime Ratio</span>
                      {isHealthChecking ? (
                        <div className="h-5 w-16 bg-white/5 animate-pulse rounded-md mt-1.5" />
                      ) : (
                        <div className="flex items-baseline gap-1.5 mt-1.5">
                          <span className={`text-base font-mono font-black ${systemHealth === 'operational' ? 'text-emerald-400' : systemHealth === 'degraded' ? 'text-amber-400' : 'text-rose-400'}`}>
                            {systemHealth === 'operational' ? '99.99%' : systemHealth === 'degraded' ? '98.15%' : '84.30%'}
                          </span>
                          <span className="text-[8px] text-zinc-500 font-mono">SLO</span>
                        </div>
                      )}
                    </div>

                    <div className="p-3 bg-zinc-950/60 border border-white/5 rounded-2xl relative overflow-hidden">
                      <span className="text-[9px] text-zinc-500 font-mono block uppercase">Last Sync Ping</span>
                      {isHealthChecking ? (
                        <div className="h-5 w-20 bg-white/5 animate-pulse rounded-md mt-1.5" />
                      ) : (
                        <div className="flex items-baseline gap-1.5 mt-2">
                          <span className="text-[10px] font-mono font-black text-zinc-300 truncate max-w-full">
                            {lastHealthCheck}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="p-5 bg-zinc-900/40 rounded-3xl border border-white/5 space-y-4">
                  <div className="flex justify-between items-center pb-3 border-b border-white/5">
                    <span className="font-heading font-extrabold text-[10px] text-zinc-400 tracking-wider uppercase">Live Encoding Core Performance</span>
                    <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-mono">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                      SYSTEM ONLINE (60 FPS)
                    </span>
                  </div>

                  {/* High Fidelity Performance Gauges */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-2">
                    {[
                      { title: 'Video Processing Latency', value: '42ms', metric: 'Real-time HLS Chunking', status: 'Optimal' },
                      { title: 'Audio Transcoding Buffer', value: '0.02s', metric: 'Dolby Digital Atmos', status: '99.9%' },
                      { title: 'CDN Frame Delivery Rates', value: '99.98%', metric: 'Edge Node Delivery', status: 'Lossless' }
                    ].map((gauge) => (
                      <div key={gauge.title} className="p-4 bg-zinc-950/60 border border-white/5 rounded-2xl relative">
                        <span className="text-[10px] text-zinc-500 block leading-tight">{gauge.title}</span>
                        <div className="flex items-baseline gap-2 mt-2">
                          <span className="text-xl font-mono font-black text-white">{gauge.value}</span>
                          <span className="text-[9px] text-emerald-400 font-mono">{gauge.status}</span>
                        </div>
                        <p className="text-[9px] text-zinc-500 mt-1">{gauge.metric}</p>
                      </div>
                    ))}
                  </div>

                  {/* Interactive Server Activity Log from SQLite mock */}
                  <div className="p-4 bg-zinc-950 rounded-2xl border border-white/5 space-y-3">
                    <div className="flex justify-between items-center border-b border-white/5 pb-2">
                      <span className="text-[10px] text-zinc-500 font-mono block">System logs & session telemetry:</span>
                      <button
                        onClick={handleDownloadLogs}
                        className="px-3 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 font-black text-[10px] transition-all cursor-pointer flex items-center gap-1.5 border border-cyan-500/20 hover:border-cyan-400/50 shadow-md shadow-cyan-500/5 hover:scale-[1.02] active:scale-[0.98]"
                        title="Extract current session analytics and mock API request history"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download Logs</span>
                      </button>
                    </div>
                    <div className="space-y-2 max-h-40 overflow-y-auto font-mono text-[10px] text-zinc-400 scrollbar-none">
                      {apiLogs.map((log, idx) => {
                        let colorClass = "text-zinc-500";
                        if (log.type === 'SYS') colorClass = "text-purple-400";
                        else if (log.type === 'API') colorClass = "text-cyan-400";
                        else if (log.type === 'WALLET') colorClass = "text-emerald-400";
                        else if (log.type === 'ADS') colorClass = "text-yellow-400";
                        else if (log.type === 'CDN') colorClass = "text-pink-400";

                        const timeString = new Date(log.timestamp).toLocaleTimeString();
                        return (
                          <p key={idx} className={colorClass}>
                            &gt; [{log.type}] [{timeString}] {log.message || `${log.method} ${log.endpoint} - status: ${log.status}`}
                          </p>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* DYNAMIC VIEWS GROWTH RECHARTS LINE GRAPH */}
                <div id="views-performance-chart-card" className="p-5 bg-zinc-900/40 rounded-3xl border border-white/5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/5">
                    <div>
                      <span className="font-heading font-extrabold text-[10px] text-zinc-500 tracking-wider uppercase block">Audience Analytics Channel Index</span>
                      <h3 className="text-sm font-black text-white mt-1 flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-emerald-400" style={{ color: themeColor }} />
                        Views Growth & Channel Performance
                      </h3>
                    </div>
                    
                    {/* Metric Selectors with sliding/haptic background */}
                    <div className="flex bg-zinc-950 p-1 rounded-xl border border-white/5 self-start sm:self-auto shrink-0">
                      <button
                        onClick={() => {
                          setSelectedMetric('daily');
                          try {
                            const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
                            const osc = audioCtx.createOscillator();
                            const gain = audioCtx.createGain();
                            osc.frequency.setValueAtTime(580, audioCtx.currentTime);
                            gain.gain.setValueAtTime(0.01, audioCtx.currentTime);
                            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
                            osc.connect(gain);
                            gain.connect(audioCtx.destination);
                            osc.start();
                            osc.stop(audioCtx.currentTime + 0.1);
                          } catch (e) {}
                        }}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                          selectedMetric === 'daily'
                            ? 'bg-white/10 text-white shadow-sm'
                            : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        Daily Performance
                      </button>
                      <button
                        onClick={() => {
                          setSelectedMetric('cumulative');
                          try {
                            const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
                            const osc = audioCtx.createOscillator();
                            const gain = audioCtx.createGain();
                            osc.frequency.setValueAtTime(640, audioCtx.currentTime);
                            gain.gain.setValueAtTime(0.01, audioCtx.currentTime);
                            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
                            osc.connect(gain);
                            gain.connect(audioCtx.destination);
                            osc.start();
                            osc.stop(audioCtx.currentTime + 0.1);
                          } catch (e) {}
                        }}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                          selectedMetric === 'cumulative'
                            ? 'bg-white/10 text-white shadow-sm'
                            : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        Cumulative Growth
                      </button>
                    </div>
                  </div>

                  {/* Dynamic description info */}
                  <div className="flex flex-col sm:flex-row justify-between text-[11px] text-zinc-400 gap-2">
                    <p className="leading-relaxed max-w-md">
                      {selectedMetric === 'daily'
                        ? 'Visualizing daily viewer spikes, encoding peaks, and stream traction indices over the rolling 7-day calendar window.'
                        : 'Tracking cumulative channel subscription retention and combined aggregate audience view progression.'}
                    </p>
                    <div className="text-right shrink-0">
                      <span className="text-[10px] text-zinc-500 font-mono block">AVERAGE GROWTH RATE</span>
                      <span className="text-xs font-mono font-black text-emerald-400 font-bold">+5.85% daily</span>
                    </div>
                  </div>

                  {/* RECHARTS COMPONENT */}
                  <div className="h-64 w-full bg-zinc-950/40 rounded-2xl border border-white/5 p-4 flex flex-col justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={viewsGrowthData}
                        margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                      >
                        <defs>
                          <linearGradient id="lineGlow" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={themeColor} stopOpacity={0.2} />
                            <stop offset="95%" stopColor={themeColor} stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid 
                          strokeDasharray="3 3" 
                          vertical={false} 
                          stroke="rgba(255, 255, 255, 0.03)" 
                        />
                        <XAxis 
                          dataKey="day" 
                          tickLine={false}
                          axisLine={false}
                          tick={{ fill: '#71717a', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
                        />
                        <YAxis 
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(value) => {
                            if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
                            if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
                            return value;
                          }}
                          tick={{ fill: '#71717a', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
                        />
                        <Tooltip
                          content={({ active, payload, label }) => {
                            if (active && payload && payload.length) {
                              const currData = payload[0].payload;
                              const val = payload[0].value as number;
                              const valString = val.toLocaleString();
                              return (
                                <div className="bg-zinc-950/90 backdrop-blur-md border border-white/10 p-3 rounded-xl shadow-2xl space-y-1.5 text-left text-[11px]">
                                  <div className="flex justify-between gap-4 border-b border-white/5 pb-1">
                                    <span className="font-mono font-bold text-zinc-400">{label} ({currData.date})</span>
                                    <span className="text-[10px] text-emerald-400 font-mono font-bold">Online</span>
                                  </div>
                                  <div className="space-y-1">
                                    <div className="flex justify-between gap-6">
                                      <span className="text-zinc-500">
                                        {selectedMetric === 'daily' ? 'Daily Views:' : 'Total Reach:'}
                                      </span>
                                      <span className="font-mono font-extrabold text-white" style={{ color: themeColor }}>
                                        {valString} views
                                      </span>
                                    </div>
                                    <div className="flex justify-between gap-6">
                                      <span className="text-zinc-500">Streaming Time:</span>
                                      <span className="font-mono text-zinc-300">{currData.streamingHours} hrs</span>
                                    </div>
                                    <div className="flex justify-between gap-6">
                                      <span className="text-zinc-500">Gifts Received:</span>
                                      <span className="font-mono text-yellow-400">🎁 {currData.giftConversions}</span>
                                    </div>
                                  </div>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Line
                          type="monotone"
                          dataKey={selectedMetric === 'daily' ? 'dailyViews' : 'cumulativeViews'}
                          name={selectedMetric === 'daily' ? 'Daily Views' : 'Cumulative Growth'}
                          stroke={themeColor}
                          strokeWidth={3}
                          dot={{ fill: '#09090b', stroke: themeColor, strokeWidth: 2, r: 4 }}
                          activeDot={{ fill: themeColor, stroke: '#ffffff', strokeWidth: 2, r: 6 }}
                          animationDuration={800}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Micro stats labels under chart */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                    {[
                      { label: 'Weekly Peak Activity', val: 'Sun Night', color: 'text-zinc-300' },
                      { label: 'Avg Streaming Daily', val: '5.2 hrs', color: 'text-zinc-300' },
                      { label: 'Gift Conversion Rate', val: '94.2%', color: 'text-zinc-300' },
                      { label: 'Total Growth Multiplier', val: '1.45x', color: 'text-emerald-400' }
                    ].map((stat, idx) => (
                      <div key={idx} className="p-2.5 bg-zinc-950/60 border border-white/5 rounded-xl">
                        <span className="text-[8px] text-zinc-500 font-mono block leading-tight">{stat.label}</span>
                        <span className={`text-[11px] font-mono font-black mt-1 block ${stat.color}`}>{stat.val}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Video Studio Tiers quick highlight */}
                <div className="p-5 bg-gradient-to-r from-zinc-900 to-black rounded-3xl border border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-[9px] text-zinc-500 font-mono block uppercase">UPGRADE LEVEL</span>
                    <h4 className="font-heading font-black text-sm text-yellow-400 flex items-center gap-1.5">
                      <Crown className="w-4 h-4 text-yellow-400" />
                      Elevate to Professional Creator Tier
                    </h4>
                    <p className="text-[11px] text-zinc-400">Unlock 4K ultra transcoding, custom channel membership emotes, and unlimited cloud database vaults.</p>
                  </div>
                  <button 
                    onClick={() => processStudioUpgrade('professional')}
                    className="px-4 py-2 rounded-xl bg-yellow-400 text-black font-black text-xs hover:scale-105 active:scale-95 transition-all cursor-pointer shrink-0"
                  >
                    Upgrade for $29.99/mo
                  </button>
                </div>
              </div>
            </>
          )}

          {/* ======================================= */}
          {/* TAB 2: ACCOUNTS, WALLETS & LEDGERS      */}
          {/* ======================================= */}
          {dashboardTab === 'accounts' && (
            <>
              {/* Left Side: Wallets & Cryptocurrency rates */}
              <div className="lg:col-span-7 space-y-6">
                
                {/* 1. Wallet overview */}
                <div className="space-y-3">
                  <span className="font-heading font-extrabold text-[10px] text-zinc-500 tracking-wider uppercase block">Your Personal Treasury Wallets</span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* USD / FiAt account */}
                    <div className="p-5 bg-zinc-900/60 border border-white/5 rounded-3xl relative overflow-hidden shadow-xl">
                      <div className="absolute top-4 right-4 text-zinc-600">
                        <CreditCard className="w-6 h-6" />
                      </div>
                      <span className="text-[9px] text-zinc-400 font-mono uppercase tracking-wider block">Fiat Cash Vault (USD)</span>
                      <span className="text-2xl font-mono font-black block mt-2 text-white">$12,450.50</span>
                      <div className="flex gap-2 mt-4">
                        <button 
                          onClick={() => addToast('USD withdrawals process securely with Stripe to bound bank cards.', 'info')}
                          className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-[10px] font-bold cursor-pointer transition-all"
                        >
                          Withdraw USD
                        </button>
                        <button 
                          onClick={() => addToast('Deposit USD securely using checking/routing link.', 'info')}
                          className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-[10px] font-bold cursor-pointer transition-all"
                        >
                          Top-Up Card
                        </button>
                      </div>
                    </div>

                    {/* UTube Coins Account */}
                    <div className="p-5 bg-zinc-900/60 border border-white/5 rounded-3xl relative overflow-hidden shadow-xl">
                      <div className="absolute top-4 right-4 text-yellow-500/25">
                        <Coins className="w-8 h-8 animate-pulse" />
                      </div>
                      <span className="text-[9px] text-zinc-400 font-mono uppercase tracking-wider block">Inhouse Currency (UTube Coins)</span>
                      <span className="text-2xl font-mono font-black block mt-2 text-yellow-400">{coinsBalance.toLocaleString()} <span className="text-xs font-normal text-zinc-500">Coins</span></span>
                      
                      <div className="flex gap-2 mt-4">
                        <span className="text-[9px] text-zinc-500 font-mono">1 Coin = $0.05 valuation. Redeemable dynamically.</span>
                      </div>
                    </div>

                  </div>
                </div>

                {/* 2. Buy Coins Packages System */}
                <div className="p-5 bg-zinc-900/40 rounded-3xl border border-white/5 space-y-4">
                  <span className="font-heading font-extrabold text-[10px] text-zinc-400 uppercase block tracking-wider">Purchase Coins packages</span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {coinPackages.map((pkg) => (
                      <div 
                        key={pkg.id} 
                        onClick={() => buyCoinBundle(pkg.coins, pkg.price)}
                        className={`p-3 bg-zinc-950/80 border rounded-2xl text-center cursor-pointer hover:scale-[1.03] transition-all relative flex flex-col justify-between ${
                          pkg.hot ? 'border-yellow-400/50' : 'border-white/5 hover:border-white/10'
                        }`}
                      >
                        {pkg.hot && <span className="absolute -top-2 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded-full text-[7px] font-black uppercase bg-yellow-400 text-black">POPULAR</span>}
                        <span className="text-[9px] text-zinc-500 block">{pkg.badge}</span>
                        <span className="text-sm font-mono font-extrabold text-yellow-400 mt-1 block">+{pkg.coins} Coins</span>
                        <button className="w-full mt-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[9px] font-black tracking-wider text-white">
                          ${pkg.price} USD
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3. Dynamic Interactive Currency Converter Hub */}
                <CurrencyConverter />

                {/* 4. Crypto Addresses & Rates */}
                <div className="p-5 bg-zinc-900/40 rounded-3xl border border-white/5 space-y-4">
                  <span className="font-heading font-extrabold text-[10px] text-zinc-400 uppercase block tracking-wider">Associated Crypto Wallets</span>
                  
                  <div className="space-y-3">
                    {cryptoWallets.map((w) => (
                      <div key={w.symbol} className="p-3 bg-zinc-950/80 rounded-2xl border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-white/10 transition-all">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-center font-black text-xs">
                            {w.symbol}
                          </div>
                          <div>
                            <span className="font-bold text-xs block text-white">{w.name} ({w.symbol})</span>
                            <span className="text-[10px] text-zinc-500 font-mono font-medium">{w.rate} <span className={w.up ? 'text-emerald-400' : 'text-rose-400'}>{w.change}</span></span>
                          </div>
                        </div>

                        <div className="text-left sm:text-right shrink-0">
                          <span className="text-xs font-mono font-black block text-zinc-300">{w.balance}</span>
                          <span className="text-[9px] text-zinc-500 font-mono block">Value: {w.value}</span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <input 
                            type="text" 
                            readOnly 
                            value={w.addr} 
                            className="bg-zinc-900 border border-white/5 rounded px-2 py-0.5 text-[8px] font-mono text-zinc-500 w-36 focus:outline-none"
                          />
                          <button 
                            onClick={() => {
                              navigator.clipboard.writeText(w.addr);
                              addToast(`${w.symbol} Address Copied!`, 'info');
                            }}
                            className="px-1.5 py-0.5 rounded bg-white/5 hover:bg-white/10 text-[8px] font-bold text-zinc-400 cursor-pointer"
                          >
                            Copy Address
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Right Side: Coin Transfers, Gifting received grid, Billing Cards & Logs */}
              <div className="lg:col-span-5 space-y-6">
                
                {/* 1. Transfer Coins Simulator */}
                <div className="p-5 bg-zinc-900/60 rounded-3xl border border-white/5 space-y-3 shadow-xl">
                  <span className="font-heading font-extrabold text-[10px] text-zinc-400 uppercase tracking-wider block">Transfer Coins to Creators</span>
                  <form onSubmit={handleCoinsTransfer} className="space-y-3">
                    <div>
                      <label className="text-[9px] text-zinc-500 font-mono block mb-1">RECIPIENT USERNAME</label>
                      <input 
                        type="text" 
                        required
                        placeholder="@username" 
                        value={transferRecipient}
                        onChange={(e) => setTransferRecipient(e.target.value)}
                        className="w-full bg-zinc-950 border border-white/5 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-white"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] text-zinc-500 font-mono block mb-1">TRANSFER COINS AMOUNT</label>
                      <input 
                        type="number" 
                        required
                        min="1"
                        placeholder="100" 
                        value={transferAmount}
                        onChange={(e) => setTransferAmount(parseInt(e.target.value) || 0)}
                        className="w-full bg-zinc-950 border border-white/5 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-white font-mono"
                      />
                    </div>
                    <button 
                      type="submit"
                      disabled={isTransferring}
                      className="w-full py-2 rounded-xl bg-white text-black font-black text-xs hover:scale-[1.02] active:scale-95 cursor-pointer disabled:bg-zinc-700 disabled:text-zinc-500 transition-all"
                    >
                      {isTransferring ? 'Validating cryptographic block...' : `Transfer ${transferAmount} Coins`}
                    </button>
                  </form>
                </div>

                {/* 2. Received Gifting Tracker */}
                <div className="p-5 bg-zinc-900/40 rounded-3xl border border-white/5 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="font-heading font-extrabold text-[10px] text-zinc-400 uppercase tracking-wider">Live Gift Vault</span>
                    <span className="text-[9px] font-mono text-emerald-400">Total: 323 received</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    {receivedGiftsList.map((g) => (
                      <div key={g.name} className="p-3 bg-zinc-950/80 border border-white/5 rounded-2xl flex items-center gap-2">
                        <span className="text-xl shrink-0">{g.icon}</span>
                        <div>
                          <span className="text-[10px] text-zinc-400 block font-bold leading-none mb-1">{g.name}</span>
                          <span className="text-xs font-mono font-black text-white">{g.count} <span className="text-[9px] text-zinc-500 font-normal">received</span></span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3. Bound billing cards / Credit Card Simulator */}
                <div className="p-5 bg-zinc-900/40 rounded-3xl border border-white/5 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="font-heading font-extrabold text-[10px] text-zinc-400 uppercase tracking-wider">Linked stripe cards</span>
                    <button 
                      onClick={() => setShowAddCard(!showAddCard)}
                      className="text-[9px] font-bold text-zinc-400 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      Add Card
                    </button>
                  </div>

                  <AnimatePresence>
                    {showAddCard && (
                      <motion.form 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        onSubmit={handleAddCard}
                        className="space-y-2.5 p-3.5 bg-zinc-950 rounded-2xl border border-white/5"
                      >
                        <span className="text-[9px] text-zinc-500 font-mono block">BIND NEW PAYMENT CARD</span>
                        <div>
                          <input 
                            type="text" 
                            required
                            placeholder="Cardholder Name" 
                            value={newCardName}
                            onChange={(e) => setNewCardName(e.target.value)}
                            className="w-full bg-zinc-900 border border-white/5 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none"
                          />
                        </div>
                        <div>
                          <input 
                            type="text" 
                            required
                            placeholder="Card Number" 
                            maxLength={16}
                            value={newCardNumber}
                            onChange={(e) => setNewCardNumber(e.target.value)}
                            className="w-full bg-zinc-900 border border-white/5 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none font-mono"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <input 
                            type="text" 
                            required
                            placeholder="MM/YY" 
                            maxLength={5}
                            value={newCardExp}
                            onChange={(e) => setNewCardExp(e.target.value)}
                            className="w-full bg-zinc-900 border border-white/5 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none font-mono"
                          />
                          <input 
                            type="password" 
                            required
                            placeholder="CVC" 
                            maxLength={3}
                            value={newCardCvc}
                            onChange={(e) => setNewCardCvc(e.target.value)}
                            className="w-full bg-zinc-900 border border-white/5 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none font-mono"
                          />
                        </div>
                        <button 
                          type="submit"
                          className="w-full py-1.5 rounded-xl bg-white text-black font-black text-[10px] cursor-pointer"
                        >
                          Bind Secure Card
                        </button>
                      </motion.form>
                    )}
                  </AnimatePresence>

                  <div className="space-y-2">
                    {billingCards.map((card) => (
                      <div key={card.id} className="p-3 bg-zinc-950/80 rounded-2xl border border-white/5 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-6 bg-zinc-900 border border-white/5 rounded flex items-center justify-center font-bold text-[10px] tracking-wider text-zinc-400">
                            {card.brand}
                          </div>
                          <div>
                            <span className="text-xs font-mono font-bold block text-white">•••• •••• •••• {card.last4}</span>
                            <span className="text-[9px] text-zinc-500 font-mono block">Expires {card.exp}</span>
                          </div>
                        </div>
                        {card.active ? (
                          <span className="px-2 py-0.5 rounded-full text-[8px] font-mono font-black bg-emerald-500/15 text-emerald-400">PRIMARY</span>
                        ) : (
                          <button 
                            onClick={() => {
                              setBillingCards(prev => prev.map(c => ({ ...c, active: c.id === card.id })));
                              addToast('Primary card swapped.', 'info');
                            }}
                            className="text-[9px] text-zinc-400 hover:text-white cursor-pointer font-bold"
                          >
                            Set Primary
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Billing Logs */}
                <div className="p-5 bg-zinc-900/40 rounded-3xl border border-white/5 space-y-3">
                  <span className="font-heading font-extrabold text-[10px] text-zinc-400 uppercase tracking-wider block">Relational SQLite Billing Logs</span>
                  <div className="space-y-2.5 max-h-48 overflow-y-auto scrollbar-none">
                    {transactionsList.map((tx) => (
                      <div key={tx.id} className="p-2.5 bg-zinc-950/80 rounded-xl border border-white/5 flex justify-between items-center text-xs">
                        <div>
                          <p className="font-bold text-zinc-300 text-[11px]">{tx.type}</p>
                          <p className="text-[9px] text-zinc-500 font-mono mt-0.5">{tx.date}</p>
                        </div>
                        <div className="text-right">
                          <span className="font-mono font-black block text-zinc-200">{tx.amount}</span>
                          <span className="text-[8px] text-emerald-400 font-mono tracking-widest uppercase">{tx.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </>
          )}

          {/* ======================================= */}
          {/* TAB 3: ADVERTISING & INCOME STREAMS     */}
          {/* ======================================= */}
          {dashboardTab === 'advertising' && (
            <>
              {/* Left Column: Create ad campaign */}
              <div className="lg:col-span-5 space-y-6">
                
                <div className="p-5 bg-zinc-900/60 rounded-3xl border border-white/5 space-y-4 shadow-xl">
                  <div className="pb-2 border-b border-white/5">
                    <span className="font-heading font-extrabold text-[10px] text-zinc-400 uppercase tracking-wider block">Deploy Sponsored Video Ad</span>
                    <p className="text-[10px] text-zinc-500 mt-1 leading-relaxed">Boost your channels or external web assets directly in Utube Media's skippable pre-roll segments.</p>
                  </div>

                  <form onSubmit={handleCreateAd} className="space-y-3">
                    <div>
                      <label className="text-[9px] text-zinc-500 font-mono block mb-1">CAMPAIGN DISPLAY TITLE</label>
                      <input 
                        type="text" 
                        required
                        placeholder="e.g. Cyberpunk Mech Keyboard 15% off" 
                        value={newAdTitle}
                        onChange={(e) => setNewAdTitle(e.target.value)}
                        className="w-full bg-zinc-950 border border-white/5 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-white"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[9px] text-zinc-500 font-mono block mb-1">TARGET AUDIENCE</label>
                        <select 
                          value={newAdTarget} 
                          onChange={(e) => setNewAdTarget(e.target.value)}
                          className="w-full bg-zinc-950 border border-white/5 rounded-xl px-2.5 py-2 text-xs focus:outline-none"
                        >
                          <option value="Gaming">Gaming</option>
                          <option value="Music">Music</option>
                          <option value="Tech">Tech</option>
                          <option value="Creative">Creative</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[9px] text-zinc-500 font-mono block mb-1">BUDGET CAPS ($)</label>
                        <input 
                          type="number" 
                          required
                          min="10"
                          value={newAdBudget}
                          onChange={(e) => setNewAdBudget(parseInt(e.target.value) || 0)}
                          className="w-full bg-zinc-950 border border-white/5 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-white font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[9px] text-zinc-500 font-mono block mb-1">SPONSORED CARD IMAGE (URL)</label>
                      <input 
                        type="text" 
                        placeholder="Unsplash thumbnail URL" 
                        value={newAdCover}
                        onChange={(e) => setNewAdCover(e.target.value)}
                        className="w-full bg-zinc-950 border border-white/5 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-white"
                      />
                    </div>

                    <button 
                      type="submit"
                      className="w-full py-2 rounded-xl bg-white text-black font-black text-xs hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
                    >
                      Deploy Ad Campaign
                    </button>
                  </form>
                </div>

                {/* Dynamic Income split statistics */}
                <div className="p-5 bg-zinc-900/40 rounded-3xl border border-white/5 space-y-3">
                  <span className="font-heading font-extrabold text-[10px] text-zinc-400 uppercase tracking-wider block">Income Split Breakdown</span>
                  <div className="space-y-2">
                    {[
                      { name: 'Sponsored Video Ads Rev', percent: '45%', val: '$5,602.72', color: 'bg-emerald-500' },
                      { name: '5-Tier Network Referral', percent: '25%', val: '$3,112.62', color: 'bg-purple-500' },
                      { name: 'UTube Loyalty Coin Sales', percent: '20%', val: '$2,490.10', color: 'bg-yellow-400' },
                      { name: 'Direct Live Stream Gifting', percent: '10%', val: '$1,245.05', color: 'bg-cyan-400' }
                    ].map((inc) => (
                      <div key={inc.name} className="space-y-1">
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-zinc-300 font-medium">{inc.name}</span>
                          <span className="font-mono font-black text-white">{inc.val} ({inc.percent})</span>
                        </div>
                        <div className="h-1.5 bg-zinc-950 rounded-full overflow-hidden">
                          <div className={`h-full ${inc.color} rounded-full`} style={{ width: inc.percent }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Right Column: Active Ads list */}
              <div className="lg:col-span-7 space-y-6">
                
                <div className="p-5 bg-zinc-900/40 rounded-3xl border border-white/5 space-y-4">
                  <div className="flex justify-between items-center pb-2 border-b border-white/5">
                    <span className="font-heading font-extrabold text-[10px] text-zinc-400 uppercase tracking-wider">Active sponsored campaigns</span>
                    <span className="text-[9px] font-mono text-zinc-500">Live CTR optimization</span>
                  </div>

                  <div className="space-y-4 max-h-[500px] overflow-y-auto scrollbar-none">
                    {adsList.map((ad) => (
                      <div key={ad.id} className="p-4 bg-zinc-950/80 rounded-2xl border border-white/5 flex flex-col md:flex-row gap-4 items-center hover:border-white/10 transition-all">
                        <img 
                          src={ad.cover} 
                          alt="" 
                          className="w-20 h-14 object-cover rounded-xl border border-white/5 shrink-0" 
                        />
                        <div className="flex-1 text-center md:text-left min-w-0">
                          <h5 className="font-bold text-xs text-white truncate">{ad.title}</h5>
                          <p className="text-[10px] text-zinc-500 mt-0.5">Target: {ad.target} • <span className="text-emerald-400 font-mono font-bold">{ad.status}</span></p>
                          
                          {/* Mini stats stack */}
                          <div className="grid grid-cols-4 gap-2 mt-2 pt-2 border-t border-white/5">
                            <div>
                              <span className="text-[8px] text-zinc-500 block font-mono">CLICKS</span>
                              <span className="text-[10px] font-mono font-black text-zinc-300">{ad.clicks.toLocaleString()}</span>
                            </div>
                            <div>
                              <span className="text-[8px] text-zinc-500 block font-mono">CTR</span>
                              <span className="text-[10px] font-mono font-black text-cyan-400">{ad.ctr}</span>
                            </div>
                            <div>
                              <span className="text-[8px] text-zinc-500 block font-mono">SPENT</span>
                              <span className="text-[10px] font-mono font-black text-zinc-300">${ad.spent}</span>
                            </div>
                            <div>
                              <span className="text-[8px] text-zinc-500 block font-mono">BUDGET</span>
                              <span className="text-[10px] font-mono font-black text-yellow-400">${ad.budget}</span>
                            </div>
                          </div>
                        </div>

                        <button 
                          onClick={() => {
                            setAdsList(prev => prev.filter(a => a.id !== ad.id));
                            addToast('Ad campaign archived.', 'info');
                          }}
                          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 hover:text-rose-400 border border-white/5 transition-all cursor-pointer shrink-0"
                          title="Archive Campaign"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </>
          )}

          {/* ======================================= */}
          {/* TAB 4: 5-TIER AFFILIATE Downline LEDGER */}
          {/* ======================================= */}
          {dashboardTab === 'affiliates' && (
            <>
              {/* Left Column: Interactive Visual downline tree structure */}
              <div className="lg:col-span-7 space-y-6">
                
                <div className="p-5 bg-zinc-900/60 rounded-3xl border border-white/5 space-y-4 shadow-xl">
                  <div className="flex justify-between items-center pb-3 border-b border-white/5">
                    <span className="font-heading font-extrabold text-[10px] text-zinc-400 tracking-wider uppercase flex items-center gap-1">
                      <Users className="w-4 h-4" style={{ color: themeColor }} />
                      Interactive 5-tier Downlines
                    </span>
                    <span className="text-[9px] font-mono text-zinc-500">Recursive validation</span>
                  </div>

                  {/* Search downline nodes */}
                  <div className="relative">
                    <input 
                      type="text" 
                      placeholder="Search active referral node..." 
                      value={affiliateSearch}
                      onChange={(e) => setAffiliateSearch(e.target.value)}
                      className="w-full bg-zinc-950 border border-white/5 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-white font-medium"
                    />
                  </div>

                  {/* CUSTOM GRAPHICS RENDERING RETRIEVABLE DIRECT NODES */}
                  <div className="p-4 bg-zinc-950 rounded-2xl border border-white/5 space-y-4 max-h-[500px] overflow-y-auto scrollbar-none">
                    
                    {/* Tier 1 Level */}
                    {matchesSearch(affiliateNetworkRoot, affiliateSearch) && (
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full border p-0.5" style={{ borderColor: themeColor }}>
                          <img src={affiliateNetworkRoot.avatar} alt="" className="w-full h-full object-cover rounded-full" />
                        </div>
                        <div className="flex-1 text-xs">
                          <span className="font-bold block text-white">{affiliateNetworkRoot.name}</span>
                          <span className="text-[10px] text-zinc-500">{affiliateNetworkRoot.role}</span>
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[8px] font-mono font-black bg-white/10 text-white">ROOT (LEVEL 1)</span>
                      </div>
                    )}

                    {/* Connecting line */}
                    {affiliateNetworkRoot.children && matchesSearch(affiliateNetworkRoot, affiliateSearch) && (
                      <div className="w-px h-5 bg-zinc-800 ml-4" />
                    )}

                    {/* Tier 2 */}
                    {affiliateNetworkRoot.children?.map((t2, idx2) => {
                      if (!matchesSearch(t2, affiliateSearch)) return null;
                      return (
                        <div key={idx2} className="space-y-4">
                          <div className="flex items-center gap-3 pl-4 border-l border-zinc-800">
                            <div className="w-8 h-8 rounded-full border border-white/10 p-0.5">
                              <img src={t2.avatar} alt="" className="w-full h-full object-cover rounded-full" />
                            </div>
                            <div className="flex-1 text-xs">
                              <span className="font-bold block text-zinc-200">{t2.name}</span>
                              <span className="text-[10px] text-zinc-500">{t2.role}</span>
                            </div>
                            <span className="px-2 py-0.5 rounded-full text-[8px] font-mono font-black bg-emerald-500/10 text-emerald-400">T2 - 10% REV</span>
                          </div>

                          {t2.children && <div className="w-px h-5 bg-zinc-800 ml-8" />}

                          {/* Tier 3 */}
                          {t2.children?.map((t3, idx3) => {
                            if (!matchesSearch(t3, affiliateSearch)) return null;
                            return (
                              <div key={idx3} className="space-y-4">
                                <div className="flex items-center gap-3 pl-8 border-l border-zinc-800">
                                  <div className="w-8 h-8 rounded-full border border-white/5 p-0.5">
                                    <img src={t3.avatar} alt="" className="w-full h-full object-cover rounded-full" />
                                  </div>
                                  <div className="flex-1 text-xs">
                                    <span className="font-bold block text-zinc-300">{t3.name}</span>
                                    <span className="text-[10px] text-zinc-500">{t3.role}</span>
                                  </div>
                                  <span className="px-2 py-0.5 rounded-full text-[8px] font-mono font-black bg-cyan-500/10 text-cyan-400">T3 - 5% REV</span>
                                </div>

                                {t3.children && <div className="w-px h-5 bg-zinc-800 ml-12" />}

                                {/* Tier 4 */}
                                {t3.children?.map((t4, idx4) => {
                                  if (!matchesSearch(t4, affiliateSearch)) return null;
                                  return (
                                    <div key={idx4} className="space-y-4">
                                      <div className="flex items-center gap-3 pl-12 border-l border-zinc-800">
                                        <div className="w-8 h-8 rounded-full border border-white/5 p-0.5">
                                          <img src={t4.avatar} alt="" className="w-full h-full object-cover rounded-full" />
                                        </div>
                                        <div className="flex-1 text-xs">
                                          <span className="font-bold block text-zinc-400">{t4.name}</span>
                                          <span className="text-[10px] text-zinc-500">{t4.role}</span>
                                        </div>
                                        <span className="px-2 py-0.5 rounded-full text-[8px] font-mono font-black bg-purple-500/10 text-purple-400">T4 - 3% REV</span>
                                      </div>

                                      {t4.children && <div className="w-px h-5 bg-zinc-800 ml-16" />}

                                      {/* Tier 5 */}
                                      {t4.children?.map((t5, idx5) => {
                                        if (!matchesSearch(t5, affiliateSearch)) return null;
                                        return (
                                          <div key={idx5} className="flex items-center gap-3 pl-16 border-l border-zinc-800">
                                            <div className="w-8 h-8 rounded-full border border-white/5 p-0.5">
                                              <img src={t5.avatar} alt="" className="w-full h-full object-cover rounded-full" />
                                            </div>
                                            <div className="flex-1 text-xs">
                                              <span className="font-bold block text-zinc-500">{t5.name}</span>
                                              <span className="text-[10px] text-zinc-500">{t5.role}</span>
                                            </div>
                                            <span className="px-2 py-0.5 rounded-full text-[8px] font-mono font-black bg-yellow-400/10 text-yellow-400 font-extrabold">T5 - 1% PASSIVE</span>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  );
                                })}
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}

                  </div>
                </div>

              </div>

              {/* Right Column: Interactive Ledger Data Visualization Table & Overrides */}
              <div className="lg:col-span-5 space-y-6">
                
                <div className="p-5 bg-zinc-900/40 rounded-3xl border border-white/5 space-y-4 shadow-xl">
                  <div className="flex flex-col gap-1 pb-3 border-b border-white/5">
                    <span className="font-heading font-extrabold text-[10px] text-zinc-400 uppercase tracking-wider block">5-Tier Affiliate Ledger</span>
                    <span className="text-[9px] text-zinc-500 font-mono">Dynamic override matrix & downline distribution</span>
                  </div>

                  {/* Summary Metric Widgets */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="p-3 bg-zinc-950/60 border border-white/5 rounded-2xl flex flex-col">
                      <span className="text-[8px] text-zinc-500 font-mono uppercase tracking-wider">Network Size</span>
                      <span className="text-sm font-black font-mono text-white mt-0.5">7 Registered Nodes</span>
                    </div>
                    <div className="p-3 bg-zinc-950/60 border border-white/5 rounded-2xl flex flex-col">
                      <span className="text-[8px] text-zinc-500 font-mono uppercase tracking-wider">Total Commission</span>
                      <span className="text-sm font-black font-mono text-emerald-400 mt-0.5">1,195 Coins</span>
                    </div>
                  </div>

                  {/* Data Visualization Table */}
                  <div className="overflow-x-auto rounded-2xl border border-white/5 bg-zinc-950/80">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-white/5 bg-white/[0.02]">
                          <th className="py-2.5 px-3 text-[9px] font-bold text-zinc-400 uppercase font-mono">Tier / Level</th>
                          <th className="py-2.5 px-3 text-[9px] font-bold text-zinc-400 uppercase font-mono text-center">Rate</th>
                          <th className="py-2.5 px-3 text-[9px] font-bold text-zinc-400 uppercase font-mono text-center">Referrals</th>
                          <th className="py-2.5 px-3 text-[9px] font-bold text-zinc-400 uppercase font-mono text-right">Earned</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          { 
                            level: 1, 
                            tierName: 'Tier 1', 
                            label: 'Root (You)',
                            commission: '100%', 
                            referrals: 1, 
                            earned: 'Primary Host', 
                            status: 'Active', 
                            color: 'text-zinc-100', 
                            bg: 'bg-zinc-500/10', 
                            borderColor: 'border-zinc-500/20', 
                            percent: 100,
                            members: [{ name: 'You (Host)', level: 'Platform Root', earned: 'Primary Channel Host', active: true }] 
                          },
                          { 
                            level: 2, 
                            tierName: 'Tier 2', 
                            label: 'Direct Override',
                            commission: '10%', 
                            referrals: 2, 
                            earned: '740 Coins', 
                            status: 'Active', 
                            color: 'text-emerald-400', 
                            bg: 'bg-emerald-500/10', 
                            borderColor: 'border-emerald-500/20', 
                            percent: 40,
                            members: [
                              { name: 'Devon Pixel', level: 'Tier 2 (Direct)', comm: '10%', earned: '450 Coins', active: true },
                              { name: 'Sonia Beat', level: 'Tier 2 (Direct)', comm: '10%', earned: '290 Coins', active: true }
                            ] 
                          },
                          { 
                            level: 3, 
                            tierName: 'Tier 3', 
                            label: 'Indirect Override',
                            commission: '5%', 
                            referrals: 2, 
                            earned: '320 Coins', 
                            status: 'Active', 
                            color: 'text-cyan-400', 
                            bg: 'bg-cyan-500/10', 
                            borderColor: 'border-cyan-500/20', 
                            percent: 40,
                            members: [
                              { name: 'Aura Sound', level: 'Tier 3 (Indirect)', comm: '5%', earned: '210 Coins', active: true },
                              { name: 'Hyper Wave', level: 'Tier 3 (Indirect)', comm: '5%', earned: '110 Coins', active: true }
                            ]
                          },
                          { 
                            level: 4, 
                            tierName: 'Tier 4', 
                            label: 'Micro Override',
                            commission: '3%', 
                            referrals: 1, 
                            earned: '95 Coins', 
                            status: 'Active', 
                            color: 'text-purple-400', 
                            bg: 'bg-purple-500/10', 
                            borderColor: 'border-purple-500/20', 
                            percent: 20,
                            members: [
                              { name: 'Sol Eclipse', level: 'Tier 4 (Micro)', comm: '3%', earned: '95 Coins', active: true }
                            ]
                          },
                          { 
                            level: 5, 
                            tierName: 'Tier 5', 
                            label: 'Passive Override',
                            commission: '1%', 
                            referrals: 1, 
                            earned: '40 Coins', 
                            status: 'Idle', 
                            color: 'text-yellow-400', 
                            bg: 'bg-yellow-500/10', 
                            borderColor: 'border-yellow-500/20', 
                            percent: 20,
                            members: [
                              { name: 'Wiz Spark', level: 'Tier 5 (Passive)', comm: '1%', earned: '40 Coins', active: false }
                            ]
                          }
                        ].map((tier, idx) => {
                          const isExpanded = expandedTierIndex === idx;
                          return (
                            <React.Fragment key={idx}>
                              {/* Clickable Main Row */}
                              <tr 
                                onClick={() => {
                                  setExpandedTierIndex(isExpanded ? null : idx);
                                  try { soundChirpCode(520 + idx * 40); } catch(e) {}
                                }}
                                className={`border-b border-white/[0.03] hover:bg-white/[0.02] cursor-pointer transition-colors ${
                                  isExpanded ? 'bg-white/[0.01]' : ''
                                }`}
                              >
                                <td className="py-2.5 px-3">
                                  <div className="flex items-center gap-1.5">
                                    <div className={`transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`}>
                                      <ChevronRight className="w-3 h-3 text-zinc-500" />
                                    </div>
                                    <div>
                                      <span className="text-[10px] font-black text-white block">{tier.tierName}</span>
                                      <span className="text-[8px] text-zinc-500 font-mono block leading-none mt-0.5">{tier.label}</span>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-2.5 px-3 text-center">
                                  <span className={`text-[10px] font-mono font-black ${tier.color}`}>
                                    {tier.commission}
                                  </span>
                                </td>
                                <td className="py-2.5 px-3">
                                  <div className="flex flex-col items-center justify-center space-y-1">
                                    <span className="text-[10px] font-mono font-black text-white">{tier.referrals}</span>
                                    {/* Inline dynamic bar chart visualization */}
                                    <div className="w-12 h-1 bg-white/5 rounded-full overflow-hidden">
                                      <div 
                                        className="h-full rounded-full transition-all duration-500" 
                                        style={{ 
                                          width: `${tier.percent}%`,
                                          backgroundColor: tier.level === 2 ? '#10b981' : tier.level === 3 ? '#06b6d4' : tier.level === 4 ? '#8b5cf6' : tier.level === 5 ? '#eab308' : '#a1a1aa'
                                        }}
                                      />
                                    </div>
                                  </div>
                                </td>
                                <td className="py-2.5 px-3 text-right">
                                  <span className="text-[10px] font-mono font-black text-emerald-400">
                                    {tier.earned}
                                  </span>
                                </td>
                              </tr>

                              {/* Interactive Expanded Detail Row (Collapsible Sub-ledger) */}
                              {isExpanded && (
                                <tr>
                                  <td colSpan={4} className="p-3 bg-zinc-950/90 border-b border-white/[0.04]">
                                    <div className="space-y-1.5">
                                      <div className="flex justify-between items-center text-[8px] font-mono text-zinc-500 uppercase tracking-wider pb-1 border-b border-white/5">
                                        <span>Registered Node Member</span>
                                        <span>Value Stream & Status</span>
                                      </div>
                                      <div className="space-y-1">
                                        {tier.members.map((member, mIdx) => (
                                          <div key={mIdx} className="flex justify-between items-center text-[10px] py-1">
                                            <div className="flex items-center gap-1.5">
                                              <div className="w-1.5 h-1.5 rounded-full bg-zinc-600" style={member.active ? { backgroundColor: '#10b981' } : undefined} />
                                              <span className="font-bold text-zinc-300">{member.name}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                              <span className="text-zinc-500 font-mono text-[9px]">{member.earned}</span>
                                              <span className={`text-[8px] font-mono px-1 rounded ${
                                                member.active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-zinc-800 text-zinc-500'
                                              }`}>
                                                {member.active ? 'Active' : 'Idle'}
                                              </span>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  </td>
                                </tr>
                              )}
                            </React.Fragment>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="p-3 rounded-xl bg-white/[0.01] border border-white/5 flex gap-2">
                    <span className="text-[9px] text-zinc-500 font-mono block">PRO TIP:</span>
                    <span className="text-[9px] text-zinc-400 font-mono leading-snug">
                      Click any row in the ledger table to expand and view active member details.
                    </span>
                  </div>
                </div>

                <div className="p-5 bg-zinc-900/40 rounded-3xl border border-white/5 space-y-3.5">
                  <h4 className="font-heading font-bold text-xs text-white">How the 5-Tier Affiliate system works</h4>
                  <p className="text-zinc-400 text-[11px] leading-relaxed">
                    Refer creators to earn robust loop overrides:
                  </p>
                  <ul className="text-[10px] text-zinc-400 space-y-1 font-mono list-disc pl-4">
                    <li>Tier 2: 10% direct override on coin bundles & gifting</li>
                    <li>Tier 3: 5% override on secondary creator sign-ups</li>
                    <li>Tier 4: 3% override on micro platform referral spend</li>
                    <li>Tier 5: 1% passive commission from baseline network nodes</li>
                  </ul>
                </div>

              </div>
            </>
          )}

          {/* ======================================= */}
          {/* TAB 5: DYNAMIC STUDIO SETTINGS & TIERS   */}
          {/* ======================================= */}
          {dashboardTab === 'settings' && (
            <>
              {/* Left Column: Visual presets, layout scale, cache manager, watch history */}
              <div className="lg:col-span-7 space-y-6">
                
                {/* 0. User Profile & Avatar Customizer */}
                <div className="p-5 bg-zinc-900/40 rounded-3xl border border-white/5 space-y-4 shadow-xl">
                  <div className="flex items-center gap-2.5 pb-2 border-b border-white/5">
                    <div className="w-10 h-10 rounded-xl overflow-hidden border border-white/10 shrink-0">
                      <img src={userAvatar} alt="Current Avatar" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <span className="font-heading font-extrabold text-[10px] text-zinc-400 uppercase tracking-wider block">Creator Identity Workspace</span>
                      <h4 className="text-sm font-black text-white leading-none mt-0.5">{userName}</h4>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {/* Input name */}
                    <div>
                      <label className="text-[9px] text-zinc-500 font-mono block mb-1.5 uppercase">Creator Handle / Name</label>
                      <input 
                        type="text" 
                        value={userName}
                        onChange={(e) => {
                          setUserName(e.target.value);
                        }}
                        placeholder="Customize your creator handle..."
                        className="w-full bg-zinc-950 border border-white/5 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-white/20 text-white font-medium transition-all"
                      />
                    </div>

                    {/* Pre-configured aesthetic avatar selectors */}
                    <div>
                      <label className="text-[9px] text-zinc-500 font-mono block mb-2 uppercase">Cyber-Aesthetic Profile Presets</label>
                      <div className="flex flex-wrap gap-2.5">
                        {[
                          { name: 'Default Rose', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150' },
                          { name: 'Matrix Hacker', url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150' },
                          { name: 'Retro Sunset', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150' },
                          { name: 'Galaxy Pilot', url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150' },
                          { name: 'Neon Runner', url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150' },
                          { name: 'Agent Cyber', url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150' }
                        ].map((avatarItem) => {
                          const isSelected = userAvatar === avatarItem.url;
                          return (
                            <button
                              key={avatarItem.url}
                              onClick={() => {
                                setUserAvatar(avatarItem.url);
                                try { soundChirpCode(440); } catch(e) {}
                              }}
                              className={`w-10 h-10 rounded-xl overflow-hidden border-2 transition-all hover:scale-105 active:scale-95 cursor-pointer relative group`}
                              style={{ borderColor: isSelected ? themeColor : 'rgba(255,255,255,0.08)' }}
                              title={avatarItem.name}
                            >
                              <img src={avatarItem.url} alt={avatarItem.name} className="w-full h-full object-cover" />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <span className="text-[8px] font-black text-white text-center leading-none">Pick</span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Custom URL or Direct File Upload */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1.5 font-sans">
                      <div>
                        <label className="text-[9px] text-zinc-500 font-mono block mb-1 uppercase font-semibold">Custom Image URL</label>
                        <input 
                          type="text" 
                          placeholder="Unsplash / web URL..." 
                          value={userAvatar.startsWith('blob:') ? '' : userAvatar}
                          onChange={(e) => {
                            if (e.target.value.trim()) {
                              setUserAvatar(e.target.value);
                            }
                          }}
                          className="w-full bg-zinc-950 border border-white/5 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-white/20 font-medium text-zinc-300"
                        />
                      </div>

                      <div>
                        <label className="text-[9px] text-zinc-500 font-mono block mb-1 uppercase font-semibold">Upload Local Photo</label>
                        <label className="w-full h-8 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 rounded-xl flex items-center justify-center cursor-pointer text-xs font-bold text-zinc-300 hover:text-white transition-all font-sans">
                          <Plus className="w-3.5 h-3.5 mr-1 text-zinc-400" />
                          Browse Local PC
                          <input 
                            type="file" 
                            accept="image/*" 
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const url = URL.createObjectURL(file);
                                setUserAvatar(url);
                                addToast('Successfully updated profile avatar with local file!', 'success');
                                try { soundChirpCode(750); } catch(err) {}
                              }
                            }}
                            className="hidden" 
                          />
                        </label>
                      </div>
                    </div>

                  </div>
                </div>

                {/* 1. Theme Laboratory (Advanced Theme Color Picker & Previewer) */}
                <div className="p-5 bg-zinc-900/40 rounded-3xl border border-white/5 space-y-4 shadow-xl relative overflow-hidden">
                  {/* Subtle decorative glow */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[radial-gradient(circle_at_top_right,var(--neon-color),transparent_70%)] opacity-20 pointer-events-none" />
                  
                  <div className="flex items-center justify-between pb-2 border-b border-white/5">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-xl bg-zinc-950 border border-white/10" style={{ color: themeColor }}>
                        <FlaskConical className="w-4 h-4 animate-pulse" />
                      </div>
                      <div>
                        <span className="font-heading font-extrabold text-[9px] text-zinc-500 uppercase tracking-widest block">System Synthesis Engine</span>
                        <h4 className="text-sm font-black text-white leading-none mt-0.5">Theme Laboratory</h4>
                      </div>
                    </div>
                    <span className="text-[8px] font-mono px-2 py-0.5 rounded bg-zinc-950 border border-white/5" style={{ color: themeColor }}>
                      --neon-color: {themeColor}
                    </span>
                  </div>

                  <p className="text-zinc-400 text-[11px] leading-relaxed">
                    Formulate custom interface color matrices. Select preset accelerators, fine-tune physical glow parameters, and view real-time UI components responding to your parameters.
                  </p>

                  {/* Manual Color Injector & Hex input */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {/* Native Picker */}
                    <div className="flex items-center gap-3 bg-zinc-950/60 p-3 rounded-2xl border border-white/5">
                      <div className="relative w-10 h-10 rounded-xl overflow-hidden cursor-pointer border border-white/10 shrink-0 transition-transform hover:scale-105 active:scale-95 animate-pulse" style={{ backgroundColor: themeColor }}>
                        <input 
                          type="color" 
                          value={themeColor} 
                          onChange={(e) => {
                            setThemeColor(e.target.value);
                            try { soundChirpCode(640); } catch(err) {}
                          }}
                          className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                        />
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none bg-black/10 hover:bg-black/20">
                          <Palette className="w-4 h-4 text-white drop-shadow" />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-[8px] text-zinc-500 font-mono block uppercase">Interactive Palette</span>
                        <span className="text-xs font-bold text-zinc-300 block font-mono truncate">Tap block to pick</span>
                      </div>
                    </div>

                    {/* Hex Text Field */}
                    <div className="flex items-center gap-3 bg-zinc-950/60 p-3 rounded-2xl border border-white/5">
                      <div className="flex-1">
                        <span className="text-[8px] text-zinc-500 font-mono block uppercase">Custom Hex Injector</span>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-zinc-500 font-mono text-sm font-bold">#</span>
                          <input 
                            type="text" 
                            value={themeColor.startsWith('#') ? themeColor.slice(1).toUpperCase() : themeColor.toUpperCase()} 
                            maxLength={6}
                            onChange={(e) => {
                              const val = e.target.value.replace(/[^0-9A-Fa-f]/g, '').trim();
                              if (val.length <= 6) {
                                const newCol = `#${val}`;
                                if (val.length === 6) {
                                  setThemeColor(newCol);
                                  try { soundChirpCode(720); } catch(err) {}
                                } else {
                                  // Live-feed previewing shorter inputs but only setting themeColor on actual valid 6-char hexes
                                  const padded = val.padEnd(6, 'F');
                                  setThemeColor(`#${padded}`);
                                }
                              }
                            }}
                            className="bg-transparent border-0 text-sm font-mono font-black uppercase text-white outline-none focus:ring-0 w-full p-0 leading-tight"
                            placeholder="EC4899"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Preset Accelerators */}
                  <div className="space-y-2">
                    <span className="text-[9px] text-zinc-500 font-mono block uppercase">Preset Synth Injectors</span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        { name: 'Cyber Pink', hex: '#ec4899' },
                        { name: 'Vapor Blue', hex: '#3b82f6' },
                        { name: 'Nuclear Green', hex: '#10b981' },
                        { name: 'Sol Orange', hex: '#f59e0b' },
                        { name: 'Neutron Silver', hex: '#a1a1aa' },
                        { name: 'Cosmic Violet', hex: '#8b5cf6' },
                        { name: 'Laser Cyan', hex: '#06b6d4' },
                        { name: 'Acid Lime', hex: '#84cc16' }
                      ].map((col) => {
                        const isActive = themeColor.toLowerCase() === col.hex.toLowerCase();
                        return (
                          <button 
                            key={col.hex} 
                            onClick={() => {
                              setThemeColor(col.hex);
                              soundChirpCode(640);
                            }}
                            className={`flex items-center gap-2 px-2.5 py-2 rounded-xl text-[10px] font-bold border transition-all cursor-pointer ${
                              isActive 
                                ? 'text-white bg-zinc-950 border-white/20' 
                                : 'text-zinc-400 bg-white/[0.01] border-transparent hover:text-white hover:bg-white/[0.03]'
                            }`}
                            style={isActive ? { borderColor: col.hex, boxShadow: `0 0 10px ${col.hex}30` } : undefined}
                          >
                            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: col.hex }} />
                            <span className="truncate">{col.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Laboratory Modifiers */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1 bg-zinc-950/30 p-3 rounded-2xl border border-white/[0.03]">
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-[9px] font-mono">
                        <span className="text-zinc-400">NEON GLOW BLUR</span>
                        <span className="text-white font-bold">{glowBlur}px</span>
                      </div>
                      <input 
                        type="range" 
                        min="0" 
                        max="30" 
                        value={glowBlur} 
                        onChange={(e) => {
                          setGlowBlur(parseInt(e.target.value));
                        }}
                        className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-white"
                        style={{ accentColor: themeColor }}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-[9px] font-mono">
                        <span className="text-zinc-400">BORDER ALPHA OPACITY</span>
                        <span className="text-white font-bold">{glowOpacity}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="5" 
                        max="50" 
                        value={glowOpacity} 
                        onChange={(e) => {
                          setGlowOpacity(parseInt(e.target.value));
                        }}
                        className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-white"
                        style={{ accentColor: themeColor }}
                      />
                    </div>
                  </div>

                  {/* Simulated Element Live Previews */}
                  <div className="space-y-2">
                    <span className="text-[9px] text-zinc-500 font-mono block uppercase">Resonance Feedback (Live Preview Panel)</span>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {/* Preview 1: Interactive Glow Button */}
                      <div className="p-3 bg-zinc-950/60 rounded-2xl border border-white/5 flex flex-col justify-between space-y-2.5">
                        <span className="text-[8px] text-zinc-500 font-mono uppercase block">Active Button Class</span>
                        <div className="flex items-center justify-center py-2">
                          <button 
                            style={{ 
                              backgroundColor: themeColor, 
                              boxShadow: `0 0 ${glowBlur}px ${themeColor}${(Math.round(glowOpacity * 2.5)).toString(16).padStart(2, '0')}` 
                            }}
                            className="w-full py-2.5 rounded-xl text-black font-black text-xs hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer text-center select-none"
                            onClick={() => {
                              try { soundChirpCode(880); } catch(err) {}
                              addToast("Theme resonance button clicked!", "success");
                            }}
                          >
                            Interactive Glow Button
                          </button>
                        </div>
                        <span className="text-[7.5px] text-zinc-500 font-mono leading-none">Click to test instant audio/toast feedback</span>
                      </div>

                      {/* Preview 2: Live Stream Card */}
                      <div 
                        className="p-3 rounded-2xl bg-zinc-950/60 border transition-all space-y-2 relative overflow-hidden flex flex-col justify-between"
                        style={{ 
                          borderColor: `${themeColor}${(Math.round(glowOpacity * 2.5)).toString(16).padStart(2, '0')}`,
                          boxShadow: `inset 0 0 ${glowBlur}px ${themeColor}${(Math.round(glowOpacity * 0.5)).toString(16).padStart(2, '0')}`
                        }}
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-[8px] font-mono text-zinc-500 uppercase">Interactive Feed</span>
                          <div className="flex items-center gap-1 bg-zinc-950/80 px-1.5 py-0.5 rounded-md border border-white/5">
                            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: themeColor }} />
                            <span className="text-[7.5px] font-mono font-bold tracking-tight" style={{ color: themeColor }}>LIVE</span>
                          </div>
                        </div>

                        {/* Video mockup spacer */}
                        <div className="h-14 rounded-lg bg-zinc-900/80 relative flex items-center justify-center border border-white/5 overflow-hidden">
                          <div className="absolute inset-0 bg-gradient-to-tr opacity-10" style={{ backgroundImage: `linear-gradient(to top right, ${themeColor}, transparent)` }} />
                          <Play className="w-4 h-4 opacity-70" style={{ color: themeColor }} />
                          {/* Progress bar */}
                          <div className="absolute bottom-0 left-0 right-0 h-1 bg-zinc-850">
                            <div className="h-full w-2/3" style={{ backgroundColor: themeColor, boxShadow: `0 0 6px ${themeColor}` }} />
                          </div>
                        </div>

                        <div className="flex justify-between items-center text-[8px] font-mono text-zinc-400">
                          <span className="font-bold text-white truncate max-w-[100px]">Lab Resonance</span>
                          <span>14K viewers</span>
                        </div>
                      </div>

                      {/* Preview 3: Live Chat Stream message bubble */}
                      <div className="p-3 bg-zinc-950/60 rounded-2xl border border-white/5 space-y-2">
                        <span className="text-[8px] text-zinc-500 font-mono uppercase block">Chat Stream Bubble</span>
                        <div className="space-y-1.5">
                          <div className="flex items-start gap-1.5 text-[10px]">
                            <span className="font-extrabold shrink-0" style={{ color: themeColor }}>LabUser:</span>
                            <span className="text-zinc-300 leading-tight">This color scheme is incredible! 🔥</span>
                          </div>
                          <div className="flex items-start gap-1.5 text-[10px]">
                            <span className="font-extrabold shrink-0" style={{ color: themeColor }}>System:</span>
                            <span className="text-zinc-400 leading-tight">`--neon-color` parameter re-calibrated.</span>
                          </div>
                        </div>
                      </div>

                      {/* Preview 4: Active Category Indicator & Pulsing Beacon */}
                      <div className="p-3 bg-zinc-950/60 rounded-2xl border border-white/5 flex flex-col justify-between space-y-2">
                        <span className="text-[8px] text-zinc-500 font-mono uppercase block">Pill Badges & Beacons</span>
                        <div className="flex flex-wrap items-center gap-2 py-1">
                          <div 
                            className="px-2.5 py-1 rounded-xl text-[10px] font-bold font-heading flex items-center gap-1 border"
                            style={{ 
                              backgroundColor: `${themeColor}12`, 
                              color: themeColor, 
                              borderColor: `${themeColor}33` 
                            }}
                          >
                            <Zap className="w-3 h-3 fill-current" />
                            Active Category
                          </div>
                          <div className="relative w-2.5 h-2.5 shrink-0 ml-1.5">
                            <span className="w-full h-full rounded-full block animate-ping absolute inset-0 opacity-40" style={{ backgroundColor: themeColor }} />
                            <span className="w-full h-full rounded-full block" style={{ backgroundColor: themeColor }} />
                          </div>
                        </div>
                        <span className="text-[7.5px] text-zinc-500 font-mono leading-none">Simulating dynamic indicator elements</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Banner preset custom cover & Fonts/Scale */}
                <div className="p-5 bg-zinc-900/40 rounded-3xl border border-white/5 space-y-4">
                  <span className="font-heading font-extrabold text-[10px] text-zinc-400 uppercase tracking-wider block">Workspace UI Presets</span>
                  
                  {/* Banner selects */}
                  <div className="space-y-2">
                    <label className="text-[9px] text-zinc-500 font-mono block">COVER BANNER PRESET</label>
                    <div className="grid grid-cols-5 gap-2">
                      {[
                        { id: 'cyberpunk', label: 'Cyber' },
                        { id: 'matrix', label: 'Matrix' },
                        { id: 'cosmic', label: 'Cosmic' },
                        { id: 'sunset', label: 'Sunset' },
                        { id: 'mono', label: 'Mono' }
                      ].map((preset) => (
                        <button 
                          key={preset.id} 
                          onClick={() => {
                            setBannerPreset(preset.id as any);
                            setCustomBannerUrl('');
                            soundChirpCode(540);
                          }}
                          className={`py-1.5 rounded-lg text-[10px] font-bold transition-all border ${
                            bannerPreset === preset.id && !customBannerUrl
                              ? 'bg-white/10 text-white' 
                              : 'bg-white/[0.02] text-zinc-400 border-white/5 hover:text-white hover:bg-white/[0.05]'
                          }`}
                          style={bannerPreset === preset.id && !customBannerUrl ? { borderColor: themeColor } : undefined}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Custom URL Cover */}
                  <div>
                    <label className="text-[9px] text-zinc-500 font-mono block mb-1">CUSTOM COVER BANNER IMAGE URL</label>
                    <input 
                      type="text" 
                      placeholder="Input unsplash image URL..." 
                      value={customBannerUrl}
                      onChange={(e) => {
                        setCustomBannerUrl(e.target.value);
                        setBannerPreset('cyberpunk');
                      }}
                      className="w-full bg-zinc-950 border border-white/5 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-white font-medium text-zinc-300"
                    />
                  </div>

                  {/* Font Size & Layout scaling */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[9px] text-zinc-500 font-mono block mb-1.5">GLOBAL WORKSPACE FONT SIZE</label>
                      <div className="grid grid-cols-4 gap-1.5">
                        {['sm', 'base', 'lg', 'xl'].map((sz) => (
                          <button 
                            key={sz} 
                            onClick={() => {
                              setFontSize(sz as any);
                              soundChirpCode(520);
                            }}
                            className={`py-1 rounded-lg text-[10px] font-bold border transition-all ${
                              fontSize === sz 
                                ? 'bg-white/10 text-white' 
                                : 'bg-white/[0.01] text-zinc-400 border-white/5 hover:text-white'
                            }`}
                            style={fontSize === sz ? { borderColor: themeColor } : undefined}
                          >
                            {sz.toUpperCase()}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-[9px] text-zinc-500 font-mono block mb-1.5">GRID LAYOUT SCALING (SCREEN SIZE)</label>
                      <div className="grid grid-cols-3 gap-1.5">
                        {['compact', 'comfortable', 'cinematic'].map((sc) => (
                          <button 
                            key={sc} 
                            onClick={() => {
                              setLayoutScale(sc as any);
                              soundChirpCode(520);
                            }}
                            className={`py-1 rounded-lg text-[10px] font-bold border transition-all truncate ${
                              layoutScale === sc 
                                ? 'bg-white/10 text-white' 
                                : 'bg-white/[0.01] text-zinc-400 border-white/5 hover:text-white'
                            }`}
                            style={layoutScale === sc ? { borderColor: themeColor } : undefined}
                          >
                            {sc.toUpperCase()}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. Disk space cache gauge */}
                <div className="p-5 bg-zinc-900/40 rounded-3xl border border-white/5 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="font-heading font-extrabold text-[10px] text-zinc-400 uppercase tracking-wider">Browser Media & LocalStorage Storage Gauge</span>
                    <span className="text-[9px] text-zinc-500 font-mono">Status: Active (Real-Time Gauge)</span>
                  </div>

                  {/* Real offline cache info panel */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="bg-zinc-950/60 p-3 rounded-2xl border border-white/5 flex flex-col justify-between">
                      <div>
                        <span className="text-[9px] text-zinc-500 font-mono uppercase tracking-wider block">Video Metadata Size</span>
                        <span className="text-base font-black text-white mt-1 block font-mono">{formatByteSize(metadataBytes)}</span>
                      </div>
                      <span className="text-[9px] text-zinc-400 mt-2 block">{videos.length} items cached</span>
                    </div>
                    <div className="bg-zinc-950/60 p-3 rounded-2xl border border-white/5 flex flex-col justify-between">
                      <div>
                        <span className="text-[9px] text-zinc-500 font-mono uppercase tracking-wider block">Watch History Cache</span>
                        <span className="text-base font-black text-white mt-1 block font-mono">{formatByteSize(historyBytes)}</span>
                      </div>
                      <span className="text-[9px] text-zinc-400 mt-2 block">{watchedHistory.length} records logged</span>
                    </div>
                  </div>

                  {/* Quota Space allocation bar */}
                  <div className="space-y-2 bg-zinc-950/40 p-3 rounded-2xl border border-white/5">
                    <div className="flex justify-between text-[11px] font-mono">
                      <span className="text-zinc-400">Total LocalStorage Footprint</span>
                      <span className="text-white font-extrabold">{formatByteSize(totalAllLocalStorageBytes)}</span>
                    </div>
                    
                    {/* Visual bar allocation */}
                    <div className="relative h-2.5 bg-zinc-950 rounded-full overflow-hidden flex">
                      {/* Video Metadata part */}
                      <div 
                        className="h-full transition-all duration-500 ease-out"
                        style={{ 
                          width: `${Math.max(1, (metadataBytes / Math.max(1, totalAllLocalStorageBytes)) * cacheQuotaPercentage)}%`, 
                          backgroundColor: themeColor,
                          boxShadow: `0 0 8px ${themeColor}` 
                        }}
                        title={`Metadata: ${formatByteSize(metadataBytes)}`}
                      />
                      {/* Watch History part */}
                      <div 
                        className="h-full transition-all duration-500 ease-out bg-amber-500"
                        style={{ 
                          width: `${Math.max(1, (historyBytes / Math.max(1, totalAllLocalStorageBytes)) * cacheQuotaPercentage)}%`,
                          boxShadow: '0 0 8px #f59e0b'
                        }}
                        title={`Watch History: ${formatByteSize(historyBytes)}`}
                      />
                      {/* Other cached parameters part */}
                      <div 
                        className="h-full transition-all duration-500 ease-out bg-indigo-500"
                        style={{ 
                          width: `${Math.max(1, (otherStateBytes / Math.max(1, totalAllLocalStorageBytes)) * cacheQuotaPercentage)}%`,
                          boxShadow: '0 0 8px #6366f1'
                        }}
                        title={`Other state sync: ${formatByteSize(otherStateBytes)}`}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500">
                      <span>Quota Used: {cacheQuotaPercentage.toFixed(3)}%</span>
                      <span>Total Quota Limit: 5.00 MB</span>
                    </div>
                  </div>

                  {/* Playback & Autoplay Configuration */}
                  <div className="p-3.5 bg-zinc-950/40 rounded-2xl border border-white/5 space-y-3 mb-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-zinc-300 font-extrabold block">Global Video Auto-Play</span>
                        <span className="text-[9px] text-zinc-500 block">Controls whether selected videos start playing immediately when opened</span>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={globalAutoplay} 
                          onChange={(e) => {
                            setGlobalAutoplay(e.target.checked);
                            try { soundChirpCode(e.target.checked ? 600 : 400); } catch(err) {}
                            addToast(e.target.checked ? 'Global Video Auto-Play is enabled' : 'Global Video Auto-Play is disabled', 'info');
                          }}
                          className="sr-only peer"
                        />
                        <div className="w-9 h-5 bg-zinc-800 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-zinc-400 after:border-zinc-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500/25 peer-checked:after:bg-emerald-400 peer-checked:after:border-transparent border border-white/10 transition-all"></div>
                      </label>
                    </div>
                  </div>

                  {/* Clear Cache Policy Section */}
                  <div className="p-3.5 bg-zinc-950/40 rounded-2xl border border-white/5 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-zinc-300 font-extrabold block">Auto-Purge Expired History</span>
                        <span className="text-[9px] text-zinc-500 block">Deletes watch records older than 30 days</span>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={autoPurgeHistory30Days} 
                          onChange={(e) => {
                            setAutoPurgeHistory30Days(e.target.checked);
                            soundChirpCode(e.target.checked ? 600 : 400);
                          }}
                          className="sr-only peer"
                        />
                        <div className="w-9 h-5 bg-zinc-800 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-zinc-400 after:border-zinc-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500/25 peer-checked:after:bg-emerald-400 peer-checked:after:border-transparent border border-white/10 transition-all"></div>
                      </label>
                    </div>

                    <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                      <span className="text-[9px] text-zinc-500 font-mono">Immediate Cleanup Policy</span>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          purgeHistoryOlderThan30Days();
                          soundChirpCode(500);
                        }}
                        className="px-3 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500 hover:text-black border border-amber-500/25 hover:border-transparent text-amber-500 text-[10px] font-black tracking-wide transition-all cursor-pointer flex items-center gap-1"
                      >
                        <span>Purge &gt;30 Days Now</span>
                      </motion.button>
                    </div>
                  </div>

                  <button 
                    onClick={handleClearCache}
                    disabled={isPurgingCache}
                    className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 text-zinc-300 hover:text-white font-black text-xs cursor-pointer flex items-center justify-center gap-2 transition-all"
                  >
                    <Trash2 className="w-4 h-4 text-zinc-400 animate-pulse" />
                    {isPurgingCache ? 'Purging offline storage & resetting values...' : 'Clear Offline Cache & Reset State'}
                  </button>
                </div>

                {/* 4. Watch history log links */}
                <div className="p-5 bg-zinc-900/40 rounded-3xl border border-white/5 space-y-3.5">
                  <div className="flex justify-between items-center pb-2 border-b border-white/5">
                    <span className="font-heading font-extrabold text-[10px] text-zinc-400 uppercase tracking-wider">Recent Viewed History</span>
                    <span className="text-[9px] font-mono text-zinc-500">Cache links</span>
                  </div>

                  {watchedHistory.length === 0 ? (
                    <p className="text-[11px] text-zinc-500 py-4 text-center">No watched history detected.</p>
                  ) : (
                    <div className="space-y-2.5 max-h-32 overflow-y-auto scrollbar-none">
                      {watchedHistory.map((vidId) => {
                        const matchedVid = videos.find(v => v.id === vidId);
                        if (!matchedVid) return null;
                        return (
                          <div key={vidId} className="flex justify-between items-center text-xs">
                            <span className="text-zinc-300 truncate max-w-[280px] font-medium">{matchedVid.title}</span>
                            <span className="text-[9px] text-zinc-500 font-mono shrink-0">{matchedVid.duration}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

              </div>

              {/* Right Column: Custom play preferences & Video Studio Tiers */}
              <div className="lg:col-span-5 space-y-6">
                
                {/* 1. Custom video player playback options */}
                <div className="p-5 bg-zinc-900/60 rounded-3xl border border-white/5 space-y-4 shadow-xl">
                  <span className="font-heading font-extrabold text-[10px] text-zinc-400 uppercase tracking-wider block">Playback preferences</span>
                  
                  <div className="space-y-3">
                    {[
                      { key: 'autoplay', label: 'Auto-Advance long video streams' },
                      { key: 'preload3', label: 'Preload next 3 clips silently' },
                      { key: 'loopShorts', label: 'Infinite looping on Shorts feeds' },
                      { key: 'defaultCC', label: 'Display subtitles by default' },
                      { key: 'hardwareAccel', label: 'Force hardware-accelerated 60fps' }
                    ].map((pref) => (
                      <div key={pref.key} className="flex items-center justify-between">
                        <span className="text-xs text-zinc-300 font-medium">{pref.label}</span>
                        <div 
                          onClick={() => {
                            setVideoPref(prev => ({ ...prev, [pref.key]: !prev[pref.key as keyof typeof videoPref] }));
                            soundChirpCode(520);
                          }}
                          className={`w-9 h-5 rounded-full p-0.5 cursor-pointer flex transition-all ${
                            videoPref[pref.key as keyof typeof videoPref] 
                              ? 'bg-emerald-500 justify-end' 
                              : 'bg-zinc-850 border border-white/5 justify-start'
                          }`}
                        >
                          <div className={`w-3.5 h-3.5 rounded-full ${videoPref[pref.key as keyof typeof videoPref] ? 'bg-white' : 'bg-zinc-500'}`} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. VIDEO STUDIO TIERS (Low end, high video, professional studio) */}
                <div className="p-5 bg-zinc-900/40 rounded-3xl border border-white/5 space-y-4">
                  <span className="font-heading font-extrabold text-[10px] text-zinc-400 uppercase tracking-wider block">Video Encoding Studio Tiers</span>
                  
                  <div className="space-y-3">
                    
                    {/* Tier 1: Low End Studio */}
                    <div className={`p-4 rounded-2xl border flex flex-col justify-between transition-all ${
                      activeStudioTier === 'low' 
                        ? 'bg-zinc-950 border-white/10' 
                        : 'bg-white/[0.01] border-transparent hover:border-white/5'
                    }`}>
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="font-bold text-xs block text-white">Low End Standard Studio</span>
                          <span className="text-[10px] text-zinc-500 block mt-0.5">Basic upload queue, standard 720p codec rendering.</span>
                        </div>
                        {activeStudioTier === 'low' ? (
                          <span className="px-2 py-0.5 rounded-full text-[8px] font-mono font-black bg-emerald-500/15 text-emerald-400 uppercase">ACTIVE TIER</span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[8px] font-mono font-semibold bg-zinc-800 text-zinc-500 uppercase">INCLUDED</span>
                        )}
                      </div>
                      <span className="text-[11px] font-mono font-black text-zinc-300 mt-3 block">$0 Free Forever</span>
                    </div>

                    {/* Tier 2: High Video Studio */}
                    <div className={`p-4 rounded-2xl border flex flex-col justify-between transition-all ${
                      activeStudioTier === 'high' 
                        ? 'bg-zinc-950 border-white/10' 
                        : 'bg-white/[0.01] border-transparent hover:border-white/5'
                    }`}>
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="font-bold text-xs block text-white flex items-center gap-1">
                            <Zap className="w-3.5 h-3.5 text-cyan-400" />
                            High Video Studio
                          </span>
                          <span className="text-[10px] text-zinc-500 block mt-0.5">AV1 advanced high-bitrate encoding, crisp 1080p outputs, direct multicurrency wallet link.</span>
                        </div>
                        {activeStudioTier === 'high' ? (
                          <span className="px-2 py-0.5 rounded-full text-[8px] font-mono font-black bg-emerald-500/15 text-emerald-400 uppercase">ACTIVE TIER</span>
                        ) : (
                          <button 
                            onClick={() => processStudioUpgrade('high')}
                            className="px-2.5 py-1 rounded-lg text-[9px] font-black uppercase bg-cyan-400 text-black hover:scale-105 active:scale-95 transition-all cursor-pointer"
                          >
                            UPGRADE
                          </button>
                        )}
                      </div>
                      <span className="text-[11px] font-mono font-black text-cyan-400 mt-3 block">$9.99 / Month</span>
                    </div>

                    {/* Tier 3: Professional Studio */}
                    <div className={`p-4 rounded-2xl border flex flex-col justify-between transition-all relative overflow-hidden ${
                      activeStudioTier === 'professional' 
                        ? 'bg-zinc-950 border-yellow-400/50' 
                        : 'bg-white/[0.01] border-transparent hover:border-white/5'
                    }`}>
                      {activeStudioTier === 'professional' && <div className="absolute top-0 right-0 w-16 h-16 bg-yellow-400/5 rotate-45 translate-x-8 -translate-y-8" />}
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="font-bold text-xs block text-yellow-400 flex items-center gap-1 font-heading font-black">
                            <Crown className="w-3.5 h-3.5 text-yellow-400" />
                            Professional Studio
                          </span>
                          <span className="text-[10px] text-zinc-500 block mt-0.5">Frame-perfect 4K multi-rendering pipelines, interactive customized emojis, direct passive 5-tier affiliate booster.</span>
                        </div>
                        {activeStudioTier === 'professional' ? (
                          <span className="px-2 py-0.5 rounded-full text-[8px] font-mono font-black bg-emerald-500/15 text-emerald-400 uppercase">ACTIVE TIER</span>
                        ) : (
                          <button 
                            onClick={() => processStudioUpgrade('professional')}
                            className="px-2.5 py-1 rounded-lg text-[9px] font-black uppercase bg-yellow-400 text-black hover:scale-105 active:scale-95 transition-all cursor-pointer"
                          >
                            UPGRADE
                          </button>
                        )}
                      </div>
                      <span className="text-[11px] font-mono font-black text-yellow-400 mt-3 block">$29.99 / Month</span>
                    </div>

                  </div>
                </div>

                {/* API Key Management */}
                <div className="p-5 bg-zinc-900/60 rounded-3xl border border-white/5 space-y-4 shadow-xl">
                  <div className="flex flex-col gap-1 pb-3 border-b border-white/5">
                    <span className="font-heading font-extrabold text-[10px] text-zinc-400 uppercase tracking-wider block flex items-center gap-1.5">
                      <Key className="w-3.5 h-3.5" style={{ color: themeColor }} />
                      Developer API Key Management
                    </span>
                    <span className="text-[9px] text-zinc-500 font-mono">Secure TLS endpoints & stream integrations</span>
                  </div>

                  {/* Create New Key form */}
                  <form onSubmit={handleGenerateApiKey} className="space-y-3 p-3 bg-zinc-950/60 rounded-2xl border border-white/5">
                    <span className="text-[9px] text-zinc-500 font-mono block uppercase">Generate Platform Access Token</span>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-[8px] text-zinc-500 font-mono block mb-1">KEY IDENTIFIER / NAME</label>
                        <input 
                          type="text" 
                          placeholder="e.g. Mobile App Chat feed" 
                          value={newKeyName}
                          onChange={(e) => setNewKeyName(e.target.value)}
                          className="w-full bg-zinc-900 border border-white/5 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-white font-medium text-zinc-300 font-sans"
                        />
                      </div>
                      
                      <div>
                        <label className="text-[8px] text-zinc-500 font-mono block mb-1">INTEGRATION SCOPE</label>
                        <select 
                          value={newKeyScope}
                          onChange={(e) => setNewKeyScope(e.target.value)}
                          className="w-full bg-zinc-900 border border-white/5 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none focus:border-white font-medium text-zinc-300 font-sans"
                        >
                          <option value="Read Chat">Read Chat (Gating)</option>
                          <option value="Webhooks">Webhooks (Event streams)</option>
                          <option value="Admin Access">Admin Access (Gifts/Payouts)</option>
                        </select>
                      </div>
                    </div>

                    <button 
                      type="submit"
                      className="w-full py-2 rounded-xl text-black font-black text-xs hover:scale-105 active:scale-95 transition-all cursor-pointer text-center"
                      style={{ backgroundColor: themeColor }}
                    >
                      Generate Integration Key
                    </button>
                  </form>

                  {/* API Keys Table/List */}
                  <div className="space-y-2">
                    <span className="text-[9px] text-zinc-500 font-mono block uppercase">Your Active Tokens</span>

                    {apiKeys.length === 0 ? (
                      <div className="p-6 bg-zinc-950/40 rounded-2xl border border-white/5 text-center text-[10px] text-zinc-500">
                        No active API integration keys. Generate one above to connect.
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-56 overflow-y-auto scrollbar-none">
                        {apiKeys.map((key) => {
                          const isCopied = copiedKeyId === key.id;
                          const isVisible = visibleKeyId === key.id;
                          return (
                            <div key={key.id} className="p-3 bg-zinc-950/80 rounded-2xl border border-white/5 space-y-2 transition-all hover:bg-zinc-950">
                              <div className="flex justify-between items-start">
                                <div>
                                  <span className="font-bold text-xs text-white block">{key.name}</span>
                                  <div className="flex items-center gap-1.5 mt-1">
                                    <span className="text-[8px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 font-mono">
                                      {key.scope}
                                    </span>
                                    <span className="text-[8px] text-zinc-500 font-mono">Created {key.created}</span>
                                  </div>
                                </div>
                                
                                <button 
                                  onClick={() => handleRevokeApiKey(key.id, key.name)}
                                  className="text-[9px] font-mono text-rose-500 hover:text-rose-400 transition-colors font-bold px-1.5 py-0.5 rounded hover:bg-rose-500/10 cursor-pointer"
                                  title="Revoke access instantly"
                                >
                                  Revoke
                                </button>
                              </div>

                              <div className="flex items-center justify-between gap-2 p-2 bg-zinc-900/60 rounded-xl border border-white/[0.03]">
                                <span className="font-mono text-[10px] text-zinc-400 tracking-wider truncate max-w-[180px]">
                                  {isVisible ? key.token : `${key.token.substring(0, 10)}••••••••••••••••`}
                                </span>

                                <div className="flex items-center gap-1 shrink-0">
                                  {/* Toggle Visibility */}
                                  <button 
                                    onClick={() => {
                                      setVisibleKeyId(isVisible ? null : key.id);
                                      soundChirpCode(520);
                                    }}
                                    className="p-1 rounded hover:bg-white/5 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                                    title={isVisible ? "Hide Token" : "Show Token"}
                                  >
                                    {isVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                                  </button>

                                  {/* Copy button */}
                                  <button 
                                    onClick={() => handleCopyApiKey(key.id, key.token)}
                                    className="p-1 rounded hover:bg-white/5 transition-colors cursor-pointer"
                                    style={{ color: isCopied ? '#10b981' : '#a1a1aa' }}
                                    title="Copy key"
                                  >
                                    {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </>
          )}

          {/* ======================================= */}
          {/* TAB 6: WATCH HISTORY LEDGER             */}
          {/* ======================================= */}
          {dashboardTab === 'history' && (
            <div className="lg:col-span-12 space-y-6">
              
              {/* Header Section */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono tracking-widest font-extrabold uppercase bg-white/10 text-white flex items-center gap-1">
                      <Clock className="w-3 h-3 text-cyan-400" />
                      Chronos Logs
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-extrabold uppercase bg-cyan-500/15 text-cyan-400">
                      MRU Buffer: Active
                    </span>
                  </div>
                  <h3 className="font-heading font-black text-xl md:text-2xl flex items-center gap-2 tracking-tight text-white">
                    Watch History Ledger
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Revisit and manage your recently played streaming feeds. Click any simulation card to resume playback instantly.
                  </p>
                </div>

                {/* Quick actions: Search + Clear */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <div className="relative">
                    <input 
                      type="text"
                      placeholder="Search watch logs..."
                      value={historySearch}
                      onChange={(e) => setHistorySearch(e.target.value)}
                      className="bg-zinc-950 border border-white/5 rounded-xl px-3 py-2 pl-8 text-xs focus:outline-none focus:border-cyan-400/50 font-medium text-zinc-300 w-full sm:w-56 transition-all"
                    />
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500 text-xs">🔍</span>
                  </div>

                  {watchedHistory.length > 0 && (
                    <button
                      onClick={() => {
                        clearWatchedHistory();
                        soundChirpCode(330);
                        addToast('Successfully cleared watch history.', 'success');
                      }}
                      className="px-4 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-black font-black text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 border border-rose-500/25 hover:border-transparent"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Clear All History</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Stats overview banner */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 bg-zinc-900/40 border border-white/5 rounded-2xl relative overflow-hidden">
                  <span className="text-[10px] text-zinc-500 font-semibold block uppercase tracking-wider">Total Streams Logged</span>
                  <span className="text-2xl font-mono font-black text-cyan-400 mt-1 block">{watchedHistory.length} files</span>
                </div>
                <div className="p-4 bg-zinc-900/40 border border-white/5 rounded-2xl relative overflow-hidden">
                  <span className="text-[10px] text-zinc-500 font-semibold block uppercase tracking-wider">Unique Creators Replayed</span>
                  <span className="text-2xl font-mono font-black text-purple-400 mt-1 block">
                    {new Set(
                      watchedHistory
                        .map((id: any) => videos.find((v: any) => v.id === id)?.channelName)
                        .filter(Boolean)
                    ).size} channels
                  </span>
                </div>
                <div className="p-4 bg-zinc-900/40 border border-white/5 rounded-2xl relative overflow-hidden">
                  <span className="text-[10px] text-zinc-500 font-semibold block uppercase tracking-wider">MRU Stream Status</span>
                  <span className="text-2xl font-mono font-black text-emerald-400 mt-1 block">Indexed & Synced</span>
                </div>
              </div>

              {/* History Grid content */}
              {watchedHistory.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 px-4 text-center border border-white/5 rounded-3xl bg-zinc-950/20">
                  <div className="w-16 h-16 rounded-2xl bg-zinc-900/50 flex items-center justify-center border border-white/10 text-zinc-400 mb-4 animate-pulse">
                    <Clock className="w-8 h-8 text-zinc-500" />
                  </div>
                  <h4 className="font-heading font-bold text-base text-zinc-300">Watch History is Empty</h4>
                  <p className="text-xs text-zinc-500 mt-1.5 max-w-sm leading-relaxed">
                    You haven't watched any videos yet! Start exploring Neon Highway cyberpunk simulations and tech broadcasts.
                  </p>
                  <button
                    onClick={() => {
                      setActiveTab('home');
                      soundChirpCode(750);
                    }}
                    className="mt-5 px-5 py-2 rounded-xl text-black font-black text-xs transition-all cursor-pointer flex items-center gap-1.5"
                    style={{ backgroundColor: themeColor }}
                  >
                    <span>Discover Videos</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <>
                  {/* Cards Grid wrapper with layout animations */}
                  <AnimatePresence mode="popLayout">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {watchedHistory
                        .map((vidId: any) => videos.find((v: any) => v.id === vidId))
                        .filter((v: any) => !!v)
                        .filter((v: any) => 
                          v.title.toLowerCase().includes(historySearch.toLowerCase()) || 
                          v.channelName.toLowerCase().includes(historySearch.toLowerCase())
                        )
                        .map((video: any) => (
                          <motion.div
                            key={video.id}
                            layout
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.2 }}
                            className="glass-panel bg-zinc-900/40 hover:bg-zinc-900/60 border border-white/5 hover:border-white/10 rounded-2xl overflow-hidden transition-all duration-300 relative group flex flex-col justify-between"
                          >
                            <div>
                              {/* Thumbnail with overlay & hover zoom */}
                              <div 
                                className="relative aspect-video w-full overflow-hidden cursor-pointer"
                                onClick={() => {
                                  playVideo(video);
                                  setActiveTab('home');
                                  soundChirpCode(900);
                                  addToast(`Resuming "${video.title}"`, 'success');
                                }}
                              >
                                <img 
                                  src={video.thumbnailUrl} 
                                  alt={video.title}
                                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                  referrerPolicy="no-referrer"
                                />
                                
                                {/* Hover Play overlay */}
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                  <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30 text-white scale-90 group-hover:scale-100 transition-transform">
                                    ▶
                                  </div>
                                </div>

                                {/* Top-right hover remove button */}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    removeFromHistory(video.id);
                                    soundChirpCode(320);
                                    addToast(`Removed video from watch history`, 'info');
                                  }}
                                  className="absolute top-2 right-2 p-2 rounded-lg bg-black/60 hover:bg-rose-600/90 hover:text-white border border-white/10 hover:border-transparent text-zinc-400 transition-all cursor-pointer opacity-100 sm:opacity-0 sm:group-hover:opacity-100 z-10 shadow-lg"
                                  title="Remove from history"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>

                                {/* Duration Badge */}
                                <div className="absolute bottom-2.5 right-2.5 bg-black/75 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold tracking-wider border border-white/5 text-zinc-300">
                                  {video.duration}
                                </div>

                                {/* Live Badge */}
                                {video.isLive && (
                                  <div className="absolute top-2.5 left-2.5 bg-rose-600 px-1.5 py-0.5 rounded text-[8px] font-mono font-black uppercase tracking-widest flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                                    LIVE
                                  </div>
                                )}
                              </div>

                              {/* Info Content Area */}
                              <div className="p-4 space-y-3">
                                <h4 
                                  onClick={() => {
                                    playVideo(video);
                                    setActiveTab('home');
                                    soundChirpCode(900);
                                    addToast(`Resuming "${video.title}"`, 'success');
                                  }}
                                  className="font-heading font-bold text-xs md:text-sm text-zinc-100 hover:text-white transition-colors cursor-pointer leading-snug line-clamp-2"
                                  title={video.title}
                                >
                                  {video.title}
                                </h4>

                                <div className="flex items-center gap-2">
                                  <img 
                                    src={video.channelAvatar} 
                                    alt={video.channelName} 
                                    className="w-5 h-5 rounded-full object-cover border border-white/5 shrink-0"
                                    referrerPolicy="no-referrer"
                                  />
                                  <div className="flex flex-col min-w-0">
                                    <span className="text-[11px] text-zinc-400 font-medium truncate flex items-center gap-1">
                                      {video.channelName}
                                      {video.verified && <span className="text-blue-400 font-black text-[9px]">✓</span>}
                                    </span>
                                    <span className="text-[9px] text-zinc-500 font-mono">
                                      {video.views} views • {video.uploadDate}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Progress bar overlay if previously watched */}
                            {video.progress !== undefined && (
                              <div className="w-full h-1 bg-zinc-800">
                                <div 
                                  className="h-full bg-rose-500" 
                                  style={{ width: `${video.progress}%`, backgroundColor: themeColor }}
                                />
                              </div>
                            )}
                          </motion.div>
                        ))}
                    </div>
                  </AnimatePresence>

                  {/* Empty search results fallback */}
                  {watchedHistory
                    .map((vidId: any) => videos.find((v: any) => v.id === vidId))
                    .filter((v: any) => !!v)
                    .filter((v: any) => 
                      v.title.toLowerCase().includes(historySearch.toLowerCase()) || 
                      v.channelName.toLowerCase().includes(historySearch.toLowerCase())
                    ).length === 0 && (
                      <div className="p-12 text-center text-zinc-500 text-xs font-medium bg-zinc-950/20 border border-white/5 rounded-2xl">
                        No watch records match "{historySearch}". Try another keyword.
                      </div>
                    )}
                </>
              )}
            </div>
          )}

        </motion.div>
      </AnimatePresence>

      {/* STRIPE PAYMENT GATEWAY UPGRADE MODAL */}
      <AnimatePresence>
        {showUpgradeModal && upgradeTarget && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md bg-zinc-950 border border-white/10 rounded-3xl p-6 relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1" style={{ backgroundColor: themeColor }} />
              
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-zinc-400" />
                  <span className="font-heading font-black text-sm uppercase tracking-wider text-white">Stripe Integrated Billing</span>
                </div>

                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2">
                  <span className="text-[9px] text-zinc-500 block font-mono">SELECTED STUDIO TIER</span>
                  <p className="font-heading font-black text-base text-white">
                    {upgradeTarget === 'high' ? 'High Video Studio' : 'Professional Creator Studio'}
                  </p>
                  <p className="text-xs font-mono text-yellow-400 font-extrabold">
                    {upgradeTarget === 'high' ? '$9.99' : '$29.99'} USD / billed monthly
                  </p>
                </div>

                {/* Simulated payment detail */}
                <div className="space-y-3">
                  <label className="text-[9px] text-zinc-500 font-mono block">SELECT ACTIVE CHARGE CARD</label>
                  {billingCards.map((card) => (
                    <div 
                      key={card.id} 
                      onClick={() => {
                        setBillingCards(prev => prev.map(c => ({ ...c, active: c.id === card.id })));
                      }}
                      className={`p-3 rounded-xl border cursor-pointer flex justify-between items-center ${
                        card.active ? 'border-white/20 bg-white/5' : 'border-white/5 hover:border-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-[10px] font-mono text-zinc-400">{card.brand.toUpperCase()}</span>
                        <span className="text-xs font-mono text-white">•••• {card.last4}</span>
                      </div>
                      {card.active && <Check className="w-4 h-4 text-emerald-400" />}
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-2 text-[10px] text-zinc-500 leading-normal bg-white/[0.01] p-3 rounded-xl border border-white/5">
                  <ShieldAlert className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Secure TLS handshake will be executed through relational Stripe proxy routers. Recipient push2playlive@gmail.com bound.</span>
                </div>

                <div className="flex gap-3 pt-2">
                  <button 
                    onClick={() => {
                      setShowUpgradeModal(false);
                      setUpgradeTarget(null);
                    }}
                    className="flex-1 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-xs font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={confirmStudioUpgrade}
                    disabled={isProcessingBilling}
                    className="flex-1 py-2 rounded-xl text-black font-black text-xs hover:scale-105 active:scale-95 transition-all cursor-pointer"
                    style={{ backgroundColor: themeColor }}
                  >
                    {isProcessingBilling ? 'Processing charge...' : 'Authorize Payment'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
