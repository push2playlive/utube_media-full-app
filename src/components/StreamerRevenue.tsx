import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  TrendingUp, 
  DollarSign, 
  Users, 
  Award, 
  Sparkles, 
  Radio, 
  Zap, 
  ChevronRight, 
  LineChart as LucideLineChart, 
  ArrowUpRight, 
  RefreshCw, 
  CheckCircle2, 
  Award as Ribbon, 
  MessageSquare,
  Play,
  Flame,
  VolumeX,
  Sparkle,
  Plus,
  Key,
  Trash2,
  Copy,
  Check,
  Eye,
  EyeOff,
  Terminal,
  ShieldCheck,
  Video,
  ExternalLink,
  ShieldAlert,
  Shield,
  AlertTriangle,
  Activity,
  Cpu,
  Sliders,
  Settings,
  Bell,
  Percent
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid,
  BarChart,
  Bar,
  Cell,
  LineChart,
  Line,
  Legend
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';

export interface StreamerRevenueProps {
  userTotalEarnings?: number;
  onShowToast?: (message: string, type: 'success' | 'info' | 'error') => void;
}

interface StreamerData {
  id: string;
  name: string;
  avatar: string;
  avatarColor: string;
  category: string;
  videoTitle: string;
  liveViewers: number;
  conversionRate: number;
  totalEarnings: number;
  topProduct: string;
  subscribers: string;
  verified: boolean;
  historyData: { hour: string; earnings: number; clicks: number }[];
  monthlyData: { month: string; revenue: number; clicks: number }[];
  promoText: string;
  clicks: number;
}

// Initial preseeded high-fidelity data
const INITIAL_STREAMERS: StreamerData[] = [
  {
    id: 'streamer-lofi',
    name: 'Lofi Girl',
    avatar: '🐱',
    avatarColor: 'from-pink-500 to-rose-600',
    category: 'Music & Study',
    videoTitle: '🔴 LIVE: Lofi Hip Hop Radio 🎧 Chill Study & Code Beats',
    liveViewers: 1450,
    conversionRate: 1.8,
    totalEarnings: 45820.25,
    topProduct: 'Sony WH-1000XM5 Premium Headphones',
    subscribers: '14.2M',
    verified: true,
    promoText: 'Relaxing soundscapes optimized for active student and developer study sessions. Perfect lofi audio equipment referrals.',
    clicks: 12450,
    historyData: [
      { hour: '15:00', earnings: 45400, clicks: 12200 },
      { hour: '16:00', earnings: 45480, clicks: 12240 },
      { hour: '17:00', earnings: 45560, clicks: 12300 },
      { hour: '18:00', earnings: 45650, clicks: 12360 },
      { hour: '19:00', earnings: 45720, clicks: 12400 },
      { hour: '20:00', earnings: 45820, clicks: 12450 },
    ],
    monthlyData: [
      { month: 'Feb', revenue: 41200, clicks: 10800 },
      { month: 'Mar', revenue: 42100, clicks: 11200 },
      { month: 'Apr', revenue: 43300, clicks: 11600 },
      { month: 'May', revenue: 44200, clicks: 12000 },
      { month: 'Jun', revenue: 45100, clicks: 12200 },
      { month: 'Jul', revenue: 45820, clicks: 12450 },
    ]
  },
  {
    id: 'streamer-synthwave',
    name: 'Synthwave Radio',
    avatar: '🌌',
    avatarColor: 'from-purple-600 to-indigo-600',
    category: 'Synth & Tech',
    videoTitle: '🔴 LIVE: Synthwave Coding Radio 🌌 Retro Neon Synth Beats',
    liveViewers: 672,
    conversionRate: 2.4,
    totalEarnings: 28910.40,
    topProduct: 'Govee RGBIC Neon Desk Rope Lights & Panels',
    subscribers: '1.8M',
    verified: true,
    promoText: 'Neon retro cyberwave acoustics synced with high-fidelity developer workspace desktop accessories.',
    clicks: 8900,
    historyData: [
      { hour: '15:00', earnings: 28620, clicks: 8720 },
      { hour: '16:00', earnings: 28690, clicks: 8770 },
      { hour: '17:00', earnings: 28750, clicks: 8810 },
      { hour: '18:00', earnings: 28800, clicks: 8840 },
      { hour: '19:00', earnings: 28860, clicks: 8870 },
      { hour: '20:00', earnings: 28910, clicks: 8900 },
    ],
    monthlyData: [
      { month: 'Feb', revenue: 24500, clicks: 7600 },
      { month: 'Mar', revenue: 25400, clicks: 7900 },
      { month: 'Apr', revenue: 26300, clicks: 8200 },
      { month: 'May', revenue: 27200, clicks: 8500 },
      { month: 'Jun', revenue: 28100, clicks: 8700 },
      { month: 'Jul', revenue: 28910, clicks: 8900 },
    ]
  },
  {
    id: 'streamer-thock',
    name: 'ThockLabs (ASMR)',
    avatar: '⌨️',
    avatarColor: 'from-amber-500 to-orange-600',
    category: 'ASMR & Hardware',
    videoTitle: '🔴 LIVE: Custom Gasket-Mount Keyboard ASMR Builds',
    liveViewers: 550,
    conversionRate: 4.8,
    totalEarnings: 18210.60,
    topProduct: 'Keychron Q1 Pro Mechanical Keyboard',
    subscribers: '320K',
    verified: false,
    promoText: 'Highly acoustic mechanical typing focus. Extremely high affiliate intent for custom switches and keycaps.',
    clicks: 4500,
    historyData: [
      { hour: '15:00', earnings: 17900, clicks: 4380 },
      { hour: '16:00', earnings: 17980, clicks: 4400 },
      { hour: '17:00', earnings: 18040, clicks: 4420 },
      { hour: '18:00', earnings: 18100, clicks: 4440 },
      { hour: '19:00', earnings: 18160, clicks: 4470 },
      { hour: '20:00', earnings: 18210, clicks: 4500 },
    ],
    monthlyData: [
      { month: 'Feb', revenue: 14200, clicks: 3600 },
      { month: 'Mar', revenue: 15100, clicks: 3800 },
      { month: 'Apr', revenue: 16100, clicks: 4000 },
      { month: 'May', revenue: 16900, clicks: 4200 },
      { month: 'Jun', revenue: 17600, clicks: 4380 },
      { month: 'Jul', revenue: 18210, clicks: 4500 },
    ]
  },
  {
    id: 'streamer-nasa',
    name: 'NASA Space Feed',
    avatar: '🌍',
    avatarColor: 'from-blue-600 to-cyan-500',
    category: 'Tech & AI',
    videoTitle: '🔴 LIVE: ISS Orbiting High Definition Space Cameras',
    liveViewers: 2840,
    conversionRate: 0.6,
    totalEarnings: 12450.15,
    topProduct: 'Mastering TypeScript & Full-Stack Architectures',
    subscribers: '11.5M',
    verified: true,
    promoText: 'Global passive audience viewing orbital streams. Broad educational sponsorships perform outstandingly.',
    clicks: 14500,
    historyData: [
      { hour: '15:00', earnings: 12300, clicks: 14100 },
      { hour: '16:00', earnings: 12340, clicks: 14180 },
      { hour: '17:00', earnings: 12380, clicks: 14250 },
      { hour: '18:00', earnings: 12410, clicks: 14320 },
      { hour: '19:00', earnings: 12430, clicks: 14400 },
      { hour: '20:00', earnings: 12450, clicks: 14500 },
    ],
    monthlyData: [
      { month: 'Feb', revenue: 10200, clicks: 12100 },
      { month: 'Mar', revenue: 10700, clicks: 12600 },
      { month: 'Apr', revenue: 11100, clicks: 13100 },
      { month: 'May', revenue: 11600, clicks: 13600 },
      { month: 'Jun', revenue: 12100, clicks: 14100 },
      { month: 'Jul', revenue: 12450, clicks: 14500 },
    ]
  },
  {
    id: 'streamer-chronicle',
    name: 'AI Chronicle',
    avatar: '🧠',
    avatarColor: 'from-emerald-500 to-teal-600',
    category: 'Tech & AI',
    videoTitle: '🔴 LIVE: Prompting Autonomous AI Coding Agents & LLMs',
    liveViewers: 310,
    conversionRate: 3.5,
    totalEarnings: 8410.50,
    topProduct: 'AI Prompt Architect Premium Monthly Pass',
    subscribers: '840K',
    verified: true,
    promoText: 'Developer and tech enthusiast focus. Prime conversions for AI templates, workflow courses, and SaaS subscriptions.',
    clicks: 3100,
    historyData: [
      { hour: '15:00', earnings: 8150, clicks: 2950 },
      { hour: '16:00', earnings: 28200, clicks: 2980 },
      { hour: '17:00', earnings: 8250, clicks: 3010 },
      { hour: '18:00', earnings: 8310, clicks: 3040 },
      { hour: '19:00', earnings: 8360, clicks: 3070 },
      { hour: '20:00', earnings: 8410, clicks: 3100 },
    ],
    monthlyData: [
      { month: 'Feb', revenue: 6400, clicks: 2300 },
      { month: 'Mar', revenue: 6800, clicks: 2500 },
      { month: 'Apr', revenue: 7200, clicks: 2700 },
      { month: 'May', revenue: 7600, clicks: 2850 },
      { month: 'Jun', revenue: 8100, clicks: 2980 },
      { month: 'Jul', revenue: 8410, clicks: 3100 },
    ]
  },
  {
    id: 'streamer-you',
    name: 'You (push2playlive)',
    avatar: '🦁',
    avatarColor: 'from-orange-500 to-amber-500',
    category: 'Coding & Dev',
    videoTitle: '🔴 LIVE: Building a Full-Stack Social Media Media Hub',
    liveViewers: 45,
    conversionRate: 5.2,
    totalEarnings: 3858.15,
    topProduct: 'Mastering TypeScript & Full-Stack Architectures',
    subscribers: '4.2K',
    verified: false,
    promoText: 'Highly targeted programming community building robust full-stack software. Massive conversion on premium developer tools.',
    clicks: 1100,
    historyData: [
      { hour: '15:00', earnings: 3610, clicks: 950 },
      { hour: '16:00', earnings: 3660, clicks: 980 },
      { hour: '17:00', earnings: 3720, clicks: 1010 },
      { hour: '18:00', earnings: 3770, clicks: 1040 },
      { hour: '19:00', earnings: 3820, clicks: 1070 },
      { hour: '20:00', earnings: 3858, clicks: 1100 },
    ],
    monthlyData: [
      { month: 'Feb', revenue: 2100, clicks: 650 },
      { month: 'Mar', revenue: 2400, clicks: 720 },
      { month: 'Apr', revenue: 2800, clicks: 810 },
      { month: 'May', revenue: 3100, clicks: 900 },
      { month: 'Jun', revenue: 3500, clicks: 980 },
      { month: 'Jul', revenue: 3858, clicks: 1100 },
    ]
  }
];

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const StreamerRevenue: React.FC<StreamerRevenueProps> = ({ 
  userTotalEarnings = 3858.15,
  onShowToast 
}) => {
  const [streamers, setStreamers] = useState<StreamerData[]>(INITIAL_STREAMERS);
  const [chartView, setChartView] = useState<'hourly' | 'monthly'>('monthly');
  const [projectionModel, setProjectionModel] = useState<'conservative' | 'linear' | 'optimistic'>('linear');
  const [selectedStreamerId, setSelectedStreamerId] = useState<string>('streamer-lofi');
  const [simulationSpeed, setSimulationSpeed] = useState<'normal' | 'fast' | 'hyper'>('normal');
  const [pulsingStreamerId, setPulsingStreamerId] = useState<string | null>(null);
  const [recentLiveSales, setRecentLiveSales] = useState<{ id: string; name: string; product: string; commission: number; time: string }[]>([
    { id: 'sale-1', name: 'Lofi Girl', product: 'Sony Headphones', commission: 47.88, time: 'Just now' },
    { id: 'sale-2', name: 'ThockLabs (ASMR)', product: 'Keychron Q1 Pro', commission: 29.99, time: '2 mins ago' },
    { id: 'sale-3', name: 'AI Chronicle', product: 'AI Prompt Monthly', commission: 24.50, time: '5 mins ago' }
  ]);
  
  // Accumulated overall metrics
  const [totalNetworkRevenue, setTotalNetworkRevenue] = useState(115201.90);
  const [activeNetworkBuyers, setActiveNetworkBuyers] = useState(3421);

  // API Keys state structure
  interface ApiKey {
    id: string;
    name: string;
    key: string;
    scopes: string[];
    createdAt: string;
    lastUsed: string;
    status: 'active' | 'revoked';
  }

  const [apiKeys, setApiKeys] = useState<Record<string, ApiKey[]>>({
    'streamer-you': [
      {
        id: 'key-1',
        name: 'OBS Stream Overlay Video Feed',
        key: 'p2pl_live_9a4bf8713d09432e18b0c841',
        scopes: ['video_feed:read', 'analytics:read'],
        createdAt: '2026-06-15',
        lastUsed: '2026-07-02 20:15',
        status: 'active'
      },
      {
        id: 'key-2',
        name: 'Streamlabs Analytics Webhook',
        key: 'p2pl_live_716a7eef331a90cbf0d8a5bc',
        scopes: ['analytics:write'],
        createdAt: '2026-06-28',
        lastUsed: 'Never',
        status: 'active'
      }
    ],
    'streamer-lofi': [
      {
        id: 'key-lofi-1',
        name: 'Lofi Girl Live Stats Widget',
        key: 'p2pl_live_58cbf90e2193bca9a5d109f',
        scopes: ['video_feed:read'],
        createdAt: '2026-05-10',
        lastUsed: '2026-07-03 01:44',
        status: 'active'
      }
    ],
    'streamer-synthwave': [
      {
        id: 'key-synthwave-1',
        name: 'Synthwave Overlay Engine',
        key: 'p2pl_live_122aef912d094a91cfc22b10',
        scopes: ['video_feed:read', 'analytics:write'],
        createdAt: '2026-06-01',
        lastUsed: '2026-07-02 22:11',
        status: 'active'
      }
    ]
  });

  // Controls for creating new API Keys
  const [newKeyName, setNewKeyName] = useState('');
  const [selectedScopes, setSelectedScopes] = useState<string[]>(['video_feed:read']);
  const [revealedKey, setRevealedKey] = useState<string | null>(null);
  const [visibleKeys, setVisibleKeys] = useState<Record<string, boolean>>({});

  const handleGenerateKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName.trim()) {
      onShowToast?.('Please enter an integration label or name for your API key.', 'error');
      return;
    }

    const hex = Array.from({ length: 24 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    const generatedKeyStr = `p2pl_live_${hex}`;

    const newKey: ApiKey = {
      id: `key-${Date.now()}`,
      name: newKeyName.trim(),
      key: generatedKeyStr,
      scopes: [...selectedScopes],
      createdAt: new Date().toISOString().split('T')[0],
      lastUsed: 'Never',
      status: 'active'
    };

    setApiKeys(prev => {
      const currentStreamerKeys = prev[selectedStreamerId] || [];
      return {
        ...prev,
        [selectedStreamerId]: [newKey, ...currentStreamerKeys]
      };
    });

    setRevealedKey(generatedKeyStr);
    setNewKeyName('');
    onShowToast?.(`Secure API Key "${newKey.name}" generated!`, 'success');
  };

  const handleRevokeKey = (keyId: string) => {
    setApiKeys(prev => {
      const currentStreamerKeys = prev[selectedStreamerId] || [];
      const updatedKeys = currentStreamerKeys.map(k => {
        if (k.id === keyId) {
          return { ...k, status: 'revoked' as const };
        }
        return k;
      });
      return {
        ...prev,
        [selectedStreamerId]: updatedKeys
      };
    });
    onShowToast?.('Security warning: Key revoked.', 'info');
  };

  const toggleKeyVisibility = (keyId: string) => {
    setVisibleKeys(prev => ({
      ...prev,
      [keyId]: !prev[keyId]
    }));
  };

  const handleCopyKey = (keyText: string) => {
    navigator.clipboard.writeText(keyText);
    onShowToast?.('Copied to clipboard!', 'success');
  };

  const handleToggleScope = (scope: string) => {
    if (selectedScopes.includes(scope)) {
      if (selectedScopes.length > 1) {
        setSelectedScopes(prev => prev.filter(s => s !== scope));
      } else {
        onShowToast?.('An API key must have at least one active scope.', 'error');
      }
    } else {
      setSelectedScopes(prev => [...prev, scope]);
    }
  };

  // --- AI LIVE ANOMALY DETECTION ENGINE ---
  interface AnomalyAlert {
    id: string;
    timestamp: string;
    streamerName: string;
    metricType: 'click_spike' | 'ip_volume' | 'key_misuse' | 'payout_speed' | 'crawler';
    severity: 'low' | 'medium' | 'high';
    score: number;
    status: 'monitoring' | 'resolved' | 'investigating';
    description: string;
  }

  const [anomalyAlerts, setAnomalyAlerts] = useState<AnomalyAlert[]>([
    {
      id: 'anomaly-1',
      timestamp: '03:18:42',
      streamerName: 'Lofi Ambient Studio',
      metricType: 'click_spike',
      severity: 'high',
      score: 94,
      status: 'investigating',
      description: 'Sudden surge (+620%) in referral clicks within 4.2 seconds from single host domain.'
    },
    {
      id: 'anomaly-2',
      timestamp: '02:55:10',
      streamerName: 'You (Push2Play Stream)',
      metricType: 'key_misuse',
      severity: 'medium',
      score: 72,
      status: 'resolved',
      description: 'OBS stream overlay key read requested from multiple unverified IP addresses.'
    },
    {
      id: 'anomaly-3',
      timestamp: '01:14:22',
      streamerName: 'Synthwave Beats 24/7',
      metricType: 'payout_speed',
      severity: 'low',
      score: 41,
      status: 'resolved',
      description: 'Conversion frequency fluctuation aligned with simulated promotional chat spike.'
    }
  ]);

  const [isGuardianActive, setIsGuardianActive] = useState(true);
  const [anomalyMetrics, setAnomalyMetrics] = useState({
    scansPerSec: 142,
    threatIndex: 12, // 0-100%
    blockedBotsCount: 843
  });

  // Custom user thresholds
  interface CustomThresholds {
    viewerDrop: number;      // e.g. 25%
    sentimentShift: number;  // e.g. 40% (negative sentiment)
    chatSpam: number;        // e.g. 15 messages/sec
  }

  const [thresholds, setThresholds] = useState<Record<string, CustomThresholds>>({
    'streamer-you': { viewerDrop: 25, sentimentShift: 40, chatSpam: 15 },
    'streamer-lofi': { viewerDrop: 30, sentimentShift: 35, chatSpam: 10 },
    'streamer-synthwave': { viewerDrop: 20, sentimentShift: 45, chatSpam: 20 },
  });

  const [showThresholdConfig, setShowThresholdConfig] = useState(false);
  const [simDropVal, setSimDropVal] = useState(30);
  const [simSentimentVal, setSimSentimentVal] = useState(50);
  const [simSpamVal, setSimSpamVal] = useState(25);

  const handleUpdateThreshold = (key: keyof CustomThresholds, value: number) => {
    setThresholds(prev => ({
      ...prev,
      [selectedStreamerId]: {
        ...(prev[selectedStreamerId] || { viewerDrop: 25, sentimentShift: 40, chatSpam: 15 }),
        [key]: value
      }
    }));
    onShowToast?.(`Alert threshold for ${key} updated successfully!`, 'success');
  };

  const handleTestThresholdTrigger = (
    metric: 'viewer_drop' | 'sentiment_shift' | 'chat_spam',
    simulatedValue: number
  ) => {
    if (!isGuardianActive) {
      onShowToast?.('Enable the AI Cognitive Shield first to run threshold security tests.', 'error');
      return;
    }

    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0];
    const targetStreamer = streamers.find(s => s.id === selectedStreamerId) || streamers[0];
    const thresh = thresholds[selectedStreamerId] || { viewerDrop: 25, sentimentShift: 40, chatSpam: 15 };

    let crossed = false;
    let desc = '';
    let severity: 'low' | 'medium' | 'high' = 'low';
    let score = 0;

    if (metric === 'viewer_drop') {
      crossed = simulatedValue >= thresh.viewerDrop;
      score = Math.round((simulatedValue / Math.max(1, thresh.viewerDrop)) * 50);
      if (score > 100) score = 100;
      
      if (crossed) {
        severity = simulatedValue - thresh.viewerDrop > 20 ? 'high' : 'medium';
        desc = `AI ALERT: Custom Viewer Drop triggered. Current drop is ${simulatedValue}% (Crossed your safe limit of ${thresh.viewerDrop}%). Checking platform latency and Twitch/OBS stream server health.`;
      } else {
        severity = 'low';
        desc = `Cognitive Log: Temporary viewer fluctuation of ${simulatedValue}% detected. Safely below your custom warning threshold of ${thresh.viewerDrop}%.`;
      }
    } else if (metric === 'sentiment_shift') {
      crossed = simulatedValue >= thresh.sentimentShift;
      score = Math.round((simulatedValue / Math.max(1, thresh.sentimentShift)) * 50);
      if (score > 100) score = 100;

      if (crossed) {
        severity = simulatedValue - thresh.sentimentShift > 25 ? 'high' : 'medium';
        desc = `AI ALERT: Negative chat sentiment spiked to ${simulatedValue}% (Custom safe limit of ${thresh.sentimentShift}% breached!). Recommended action: Enable emote-only mode or trigger active automod filter.`;
      } else {
        severity = 'low';
        desc = `Cognitive Log: Chat negative sentiment checked at ${simulatedValue}%. Safe margin maintained (Limit: ${thresh.sentimentShift}%).`;
      }
    } else if (metric === 'chat_spam') {
      crossed = simulatedValue >= thresh.chatSpam;
      score = Math.round((simulatedValue / Math.max(1, thresh.chatSpam)) * 50);
      if (score > 100) score = 100;

      if (crossed) {
        severity = simulatedValue - thresh.chatSpam > 15 ? 'high' : 'medium';
        desc = `AI ALERT: Sudden incoming chat frequency of ${simulatedValue} msg/s crossed your spam ceiling of ${thresh.chatSpam} msg/s. Automated scanner flag raised for prospective follow-bots or link-spam raid.`;
      } else {
        severity = 'low';
        desc = `Cognitive Log: Message volume at ${simulatedValue} msg/s (Ceiling: ${thresh.chatSpam} msg/s). Safe interaction pace.`;
      }
    }

    const newAlert: AnomalyAlert = {
      id: `anomaly-${Date.now()}`,
      timestamp: timeStr,
      streamerName: targetStreamer.name,
      metricType: metric as any,
      severity,
      score,
      status: crossed ? 'investigating' : 'resolved',
      description: desc
    };

    setAnomalyAlerts(prev => [newAlert, ...prev]);

    if (crossed) {
      setAnomalyMetrics(prev => ({
        ...prev,
        threatIndex: Math.min(100, prev.threatIndex + Math.round(score / 3.5))
      }));
      onShowToast?.(`AI Warning: Custom ${metric.replace('_', ' ')} threshold breached!`, 'error');
    } else {
      onShowToast?.(`Cognitive safety scanner logged safe values: ${simulatedValue}.`, 'success');
    }
  };

  // Action: Clear all anomaly alerts
  const handleClearAlerts = () => {
    setAnomalyAlerts([]);
    onShowToast?.('Anomaly detection logs cleared.', 'info');
  };

  // Action: Toggle Guardian Mode
  const handleToggleGuardian = () => {
    setIsGuardianActive(prev => {
      const next = !prev;
      onShowToast?.(
        next ? 'AI Cognitive Shield Active: Stream traffic monitored.' : 'AI Cognitive Shield Paused: Real-time scan standby.',
        next ? 'success' : 'info'
      );
      return next;
    });
  };

  // Action: Trigger Simulated Anomaly Spike
  const handleSimulateSpike = (type: 'traffic_surge' | 'credential_misuse' | 'bot_flood') => {
    if (!isGuardianActive) {
      onShowToast?.('Enable the AI Cognitive Shield first to activate detection triggers.', 'error');
      return;
    }

    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0];
    const targetStreamer = streamers.find(s => s.id === selectedStreamerId) || streamers[0];

    let newAlert: AnomalyAlert;

    if (type === 'traffic_surge') {
      newAlert = {
        id: `anomaly-${Date.now()}`,
        timestamp: timeStr,
        streamerName: targetStreamer.name,
        metricType: 'click_spike',
        severity: 'high',
        score: Math.floor(Math.random() * 15) + 82, // 82-96
        status: 'investigating',
        description: `CRITICAL traffic surge detected! Referral click velocity spiked to ${Math.floor(Math.random() * 400) + 200} clicks/sec.`
      };
      setAnomalyMetrics(prev => ({
        ...prev,
        threatIndex: Math.floor(Math.random() * 20) + 75,
        scansPerSec: prev.scansPerSec + 350
      }));
    } else if (type === 'credential_misuse') {
      newAlert = {
        id: `anomaly-${Date.now()}`,
        timestamp: timeStr,
        streamerName: targetStreamer.name,
        metricType: 'key_misuse',
        severity: 'high',
        score: 89,
        status: 'monitoring',
        description: `Potential unauthorized API key signature match flagged. Connection source: AS-199201 unassigned range.`
      };
      setAnomalyMetrics(prev => ({
        ...prev,
        threatIndex: 68
      }));
    } else {
      newAlert = {
        id: `anomaly-${Date.now()}`,
        timestamp: timeStr,
        streamerName: targetStreamer.name,
        metricType: 'crawler',
        severity: 'medium',
        score: 64,
        status: 'investigating',
        description: `Sybil bot crawler footprint matching active signatures. Filtered 41 recursive referral requests.`
      };
      setAnomalyMetrics(prev => ({
        ...prev,
        blockedBotsCount: prev.blockedBotsCount + 41,
        threatIndex: 45
      }));
    }

    setAnomalyAlerts(prev => [newAlert, ...prev]);
    onShowToast?.(`AI ALERT: Suspicious activity flagged for ${targetStreamer.name}!`, 'error');
  };

  // Gradually decay elevated threat index back to base level, or randomly simulate micro events
  useEffect(() => {
    if (!isGuardianActive) return;

    const interval = setInterval(() => {
      setAnomalyMetrics(prev => {
        // base threat index is around 8-15
        const targetBase = 12;
        let nextThreat = prev.threatIndex;
        if (prev.threatIndex > targetBase) {
          nextThreat = Math.max(targetBase, prev.threatIndex - 2);
        } else if (prev.threatIndex < targetBase) {
          nextThreat = Math.min(targetBase, prev.threatIndex + 1);
        } else {
          nextThreat = targetBase + (Math.random() > 0.85 ? Math.floor(Math.random() * 4) - 2 : 0);
        }

        // Randomly fluctuate scans
        const nextScans = Math.max(100, Math.min(600, prev.scansPerSec + Math.floor(Math.random() * 21) - 10));

        return {
          scansPerSec: nextScans,
          threatIndex: Math.max(0, Math.min(100, nextThreat)),
          blockedBotsCount: prev.blockedBotsCount + (Math.random() > 0.92 ? 1 : 0)
        };
      });
    }, 4000);

    return () => clearInterval(interval);
  }, [isGuardianActive]);

  // Sync user's real total earnings if provided
  useEffect(() => {
    setStreamers(prev => prev.map(s => {
      if (s.id === 'streamer-you') {
        const updatedEarnings = userTotalEarnings;
        const updatedMonthly = [...s.monthlyData];
        const lastMonthlyIndex = updatedMonthly.length - 1;
        if (lastMonthlyIndex >= 0) {
          updatedMonthly[lastMonthlyIndex] = {
            ...updatedMonthly[lastMonthlyIndex],
            revenue: Math.round(updatedEarnings)
          };
        }
        return {
          ...s,
          totalEarnings: updatedEarnings,
          monthlyData: updatedMonthly
        };
      }
      return s;
    }));
  }, [userTotalEarnings]);

  // Interval duration based on speed selection
  const getIntervalDuration = () => {
    switch (simulationSpeed) {
      case 'fast': return 5000;
      case 'hyper': return 1500;
      default: return 12000;
    }
  };

  // Real-time Simulation Engine
  useEffect(() => {
    const runSimulation = () => {
      // Choose a random streamer to make a sale
      const randomIndex = Math.floor(Math.random() * streamers.length);
      const chosen = streamers[randomIndex];
      
      // Determine simulated product commission value
      let saleValue = 15.99;
      if (chosen.topProduct.includes('Headphones')) saleValue = 47.88;
      else if (chosen.topProduct.includes('Keyboard')) saleValue = 29.99;
      else if (chosen.topProduct.includes('TypeScript')) saleValue = 39.60;
      else if (chosen.topProduct.includes('Prompt')) saleValue = 24.50;

      // Update that streamer
      setStreamers(prev => prev.map(s => {
        if (s.id === chosen.id) {
          const updatedEarnings = Number((s.totalEarnings + saleValue).toFixed(2));
          // Append to chart history data
          const updatedHistory = [...s.historyData];
          const lastIndex = updatedHistory.length - 1;
          if (lastIndex >= 0) {
            updatedHistory[lastIndex] = {
              ...updatedHistory[lastIndex],
              earnings: Math.round(updatedEarnings),
              clicks: updatedHistory[lastIndex].clicks + Math.floor(Math.random() * 8) + 1
            };
          }

          // Update monthlyData
          const updatedMonthly = [...s.monthlyData];
          const lastMonthlyIndex = updatedMonthly.length - 1;
          if (lastMonthlyIndex >= 0) {
            updatedMonthly[lastMonthlyIndex] = {
              ...updatedMonthly[lastMonthlyIndex],
              revenue: Math.round(updatedEarnings),
              clicks: updatedMonthly[lastMonthlyIndex].clicks + Math.floor(Math.random() * 15) + 3
            };
          }

          return {
            ...s,
            totalEarnings: updatedEarnings,
            clicks: s.clicks + Math.floor(Math.random() * 12) + 2,
            historyData: updatedHistory,
            monthlyData: updatedMonthly
          };
        }
        return s;
      }));

      // Update global metrics
      setTotalNetworkRevenue(prev => Number((prev + saleValue).toFixed(2)));
      setActiveNetworkBuyers(prev => prev + 1);

      // Trigger high-profile animation on this item in the leaderboard
      setPulsingStreamerId(chosen.id);
      setTimeout(() => setPulsingStreamerId(null), 1200);

      // Add to live sales feed
      const newSaleId = `sale-${Date.now()}`;
      setRecentLiveSales(prev => [
        { 
          id: newSaleId, 
          name: chosen.name, 
          product: chosen.topProduct.split(' ')[0] + ' Item', 
          commission: saleValue, 
          time: 'Just now' 
        },
        ...prev.slice(0, 4)
      ]);

      if (onShowToast) {
        onShowToast(`🔥 Live Social Referral! ${chosen.name} audience bought ${chosen.topProduct} (+$${saleValue.toFixed(2)} Commission!)`, 'success');
      }
    };

    const interval = setInterval(runSimulation, getIntervalDuration());
    return () => clearInterval(interval);
  }, [streamers, simulationSpeed, onShowToast]);

  // Fluctuating concurrent viewer counts slightly for realism
  useEffect(() => {
    const interval = setInterval(() => {
      setStreamers(prev => prev.map(s => {
        const delta = Math.floor((Math.random() - 0.5) * (s.liveViewers * 0.05)); // +/- 2.5% variation
        return {
          ...s,
          liveViewers: Math.max(5, s.liveViewers + delta)
        };
      }));
    }, 6000);

    return () => clearInterval(interval);
  }, []);

  // Handler to inject instant referral traffic surge
  const handleBoostStreamer = (streamerId: string) => {
    const targetStreamer = streamers.find(s => s.id === streamerId);
    if (!targetStreamer) return;

    const matchedProduct = targetStreamer.topProduct;
    let payout = 15.99;
    if (matchedProduct.includes('Headphones')) payout = 47.88;
    else if (matchedProduct.includes('Keyboard')) payout = 29.99;
    else if (matchedProduct.includes('TypeScript')) payout = 39.60;
    else if (matchedProduct.includes('Prompt')) payout = 24.50;

    setStreamers(prev => prev.map(s => {
      if (s.id === streamerId) {
        const nextEarnings = Number((s.totalEarnings + payout * 3).toFixed(2));
        const updatedHistory = [...s.historyData];
        const lastIndex = updatedHistory.length - 1;
        if (lastIndex >= 0) {
          updatedHistory[lastIndex] = {
            ...updatedHistory[lastIndex],
            earnings: Math.round(nextEarnings),
            clicks: updatedHistory[lastIndex].clicks + 45
          };
        }

        const updatedMonthly = [...s.monthlyData];
        const lastMonthlyIndex = updatedMonthly.length - 1;
        if (lastMonthlyIndex >= 0) {
          updatedMonthly[lastMonthlyIndex] = {
            ...updatedMonthly[lastMonthlyIndex],
            revenue: Math.round(nextEarnings),
            clicks: updatedMonthly[lastMonthlyIndex].clicks + 120
          };
        }

        return {
          ...s,
          totalEarnings: nextEarnings,
          clicks: s.clicks + 45,
          liveViewers: s.liveViewers + Math.floor(Math.random() * 120) + 50,
          historyData: updatedHistory,
          monthlyData: updatedMonthly
        };
      }
      return s;
    }));

    setTotalNetworkRevenue(prev => Number((prev + payout * 3).toFixed(2)));
    setActiveNetworkBuyers(prev => prev + 3);
    setPulsingStreamerId(streamerId);
    setTimeout(() => setPulsingStreamerId(null), 1500);

    // Create 3 rapid sales logs
    setRecentLiveSales(prev => [
      { id: `sale-surge-1-${Date.now()}`, name: targetStreamer.name, product: targetStreamer.topProduct.split(' ')[0] + ' Promo', commission: payout, time: 'Just now' },
      { id: `sale-surge-2-${Date.now()}`, name: targetStreamer.name, product: targetStreamer.topProduct.split(' ')[0] + ' Promo', commission: payout, time: 'Just now' },
      ...prev.slice(0, 3)
    ]);

    if (onShowToast) {
      onShowToast(`🚀 Deployed Co-Campaign: Active traffic boost sent to ${targetStreamer.name}'s chat! 3 sales registered!`, 'success');
    }
  };

  const selectedStreamer = streamers.find(s => s.id === selectedStreamerId) || streamers[0];

  // Leaderboard ranking sorting
  const rankedStreamers = [...streamers].sort((a, b) => b.totalEarnings - a.totalEarnings);

  // Linear Regression 6-Month Projection calculations
  const projectionData = useMemo(() => {
    const monthlyData = selectedStreamer?.monthlyData || [];
    const n = monthlyData.length;
    if (n === 0) return { chartData: [], slope: 0, intercept: 0 };
    
    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumXX = 0;
    
    for (let i = 0; i < n; i++) {
      sumX += i;
      sumY += monthlyData[i].revenue;
      sumXY += i * monthlyData[i].revenue;
      sumXX += i * i;
    }
    
    const num = (n * sumXY) - (sumX * sumY);
    const den = (n * sumXX) - (sumX * sumX);
    let slope = den === 0 ? 0 : num / den;
    const intercept = (sumY - slope * sumX) / n;
    
    // Apply model scaling
    if (projectionModel === 'conservative') {
      slope = slope * 0.75;
    } else if (projectionModel === 'optimistic') {
      slope = slope * 1.35;
    }
    
    const lastMonthName = monthlyData[n - 1]?.month || 'Jul';
    const lastMonthIndex = MONTH_NAMES.indexOf(lastMonthName);
    
    const chartData: { month: string; actual?: number; projected?: number }[] = [];
    
    // Add actuals
    for (let i = 0; i < n; i++) {
      chartData.push({
        month: monthlyData[i].month,
        actual: monthlyData[i].revenue,
        projected: i === n - 1 ? monthlyData[i].revenue : undefined
      });
    }
    
    // Add 6 projected months
    for (let j = 0; j < 6; j++) {
      const x = n + j;
      const yVal = Math.max(0, Math.round(slope * x + intercept));
      const monthName = MONTH_NAMES[(lastMonthIndex + 1 + j) % 12];
      chartData.push({
        month: monthName,
        projected: yVal
      });
    }
    
    return { chartData, slope, intercept };
  }, [selectedStreamer?.monthlyData, projectionModel]);

  // Next 6-Month exact numerical projections for complement table
  const projectionTableData = useMemo(() => {
    const monthlyData = selectedStreamer?.monthlyData || [];
    const n = monthlyData.length;
    if (n === 0) return [];

    const lastMonthName = monthlyData[n - 1]?.month || 'Jul';
    const lastMonthIndex = MONTH_NAMES.indexOf(lastMonthName);
    const lastActualRevenue = monthlyData[n - 1]?.revenue || 0;

    // Run dynamic Ordinary Least Squares to extract model-specific trends for confidence bounds
    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumXX = 0;
    
    for (let i = 0; i < n; i++) {
      sumX += i;
      sumY += monthlyData[i].revenue;
      sumXY += i * monthlyData[i].revenue;
      sumXX += i * i;
    }
    
    const num = (n * sumXY) - (sumX * sumY);
    const den = (n * sumXX) - (sumX * sumX);
    const baseSlope = den === 0 ? 0 : num / den;
    const intercept = (sumY - baseSlope * sumX) / n;

    const slopeLinear = baseSlope;
    const slopeConservative = baseSlope * 0.75;
    const slopeOptimistic = baseSlope * 1.35;

    // Pick active slope corresponding to user-selected projectionModel
    let activeSlope = baseSlope;
    if (projectionModel === 'conservative') {
      activeSlope = slopeConservative;
    } else if (projectionModel === 'optimistic') {
      activeSlope = slopeOptimistic;
    }

    const tableRows = [];
    let previousRevenueValue = lastActualRevenue;

    for (let j = 0; j < 6; j++) {
      const x = n + j;
      const mName = MONTH_NAMES[(lastMonthIndex + 1 + j) % 12];
      
      const valActive = Math.max(0, Math.round(activeSlope * x + intercept));
      const valCons = Math.max(0, Math.round(slopeConservative * x + intercept));
      const valOpt = Math.max(0, Math.round(slopeOptimistic * x + intercept));

      const changeAmount = valActive - previousRevenueValue;
      const changePercent = previousRevenueValue > 0 ? (changeAmount / previousRevenueValue) * 100 : 0;

      tableRows.push({
        month: mName,
        projectedValue: valActive,
        conservativeValue: valCons,
        optimisticValue: valOpt,
        changeAmount,
        changePercent,
      });

      previousRevenueValue = valActive;
    }

    return tableRows;
  }, [selectedStreamer, projectionModel]);

  return (
    <div id="streamer-revenue-analytics-hub" className="flex flex-col gap-6 bg-[#09090a] rounded-xl border border-slate-900 p-4 md:p-6 text-slate-100">
      
      {/* Interactive Hub Dashboard Stats */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 bg-gradient-to-r from-orange-500/10 via-amber-500/5 to-transparent p-4 rounded-xl border border-orange-500/10">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="flex items-center gap-1 bg-[#EE6E0B]/20 border border-[#EE6E0B]/30 text-[#F2A902] text-[9px] font-black tracking-wider uppercase px-2 py-0.5 rounded-full">
              <Radio className="w-2.5 h-2.5 animate-pulse text-orange-500" /> LIVE REVENUE METRIC ENGINE
            </span>
            <span className="text-slate-400 text-[10px]">• Real-time Simulated Hub Channels</span>
          </div>
          <h3 className="text-base md:text-lg font-black tracking-tight text-slate-100">
            Streamer Affiliate Network Volume
          </h3>
          <p className="text-slate-400 text-xs mt-0.5">
            Watch concurrent streamers drive commercial clicks through community chats. Select a channel to inspect high-ticket payout curves and inject traffic boosts.
          </p>
        </div>

        {/* Speed & Sim Controls */}
        <div className="flex items-center gap-2 bg-[#121214] p-1.5 rounded-xl border border-slate-900 self-start lg:self-center">
          <span className="text-slate-500 text-[10px] font-black uppercase px-2">Sim Speed:</span>
          <button 
            onClick={() => setSimulationSpeed('normal')} 
            className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition-all ${
              simulationSpeed === 'normal' 
                ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' 
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            Normal
          </button>
          <button 
            onClick={() => setSimulationSpeed('fast')} 
            className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition-all ${
              simulationSpeed === 'fast' 
                ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30 font-black' 
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            Fast
          </button>
          <button 
            onClick={() => setSimulationSpeed('hyper')} 
            className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition-all flex items-center gap-1 ${
              simulationSpeed === 'hyper' 
                ? 'bg-red-500/20 text-red-400 border border-red-500/30 font-black animate-pulse' 
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Zap className="w-2.5 h-2.5" /> Hyper
          </button>
        </div>
      </div>

      {/* Network Roll-Up Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="bg-[#121214] p-4 rounded-xl border border-slate-900 flex items-center justify-between">
          <div>
            <span className="text-slate-500 text-[10px] font-black uppercase tracking-wider">Network Cumulative Revenue</span>
            <div className="text-2xl font-black text-slate-100 mt-1 flex items-baseline gap-1">
              <span className="text-orange-500 text-lg">$</span>
              <span className="font-mono tracking-tight">{totalNetworkRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-orange-500/10 text-orange-400">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#121214] p-4 rounded-xl border border-slate-900 flex items-center justify-between">
          <div>
            <span className="text-slate-500 text-[10px] font-black uppercase tracking-wider">Active Streamer Conversions</span>
            <div className="text-2xl font-black text-slate-100 mt-1 font-mono">
              {activeNetworkBuyers.toLocaleString()}
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-amber-500/10 text-amber-400">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#121214] p-4 rounded-xl border border-slate-900 flex items-center justify-between">
          <div>
            <span className="text-slate-500 text-[10px] font-black uppercase tracking-wider">Aggregate Live Viewers</span>
            <div className="text-2xl font-black text-slate-100 mt-1 font-mono text-emerald-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              {streamers.reduce((acc, curr) => acc + curr.liveViewers, 0).toLocaleString()}
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400">
            <Users className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Split Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT: LEADERBOARD OF STREAMERS */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-slate-900 pb-2.5">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-orange-400" /> Streamer Earnings Leaderboard
            </h4>
            <span className="text-[10px] text-slate-500">Sorted by simulated payout</span>
          </div>

          <div className="flex flex-col gap-2 max-h-[460px] overflow-y-auto pr-1">
            {rankedStreamers.map((streamer, index) => {
              const isSelected = streamer.id === selectedStreamerId;
              const isPulsing = streamer.id === pulsingStreamerId;
              const isYou = streamer.id === 'streamer-you';
              const rankIcon = index === 0 ? '🏆' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}`;

              return (
                <div
                  key={streamer.id}
                  onClick={() => setSelectedStreamerId(streamer.id)}
                  className={`group relative p-3 rounded-xl border cursor-pointer transition-all duration-300 flex items-center justify-between ${
                    isSelected 
                      ? 'bg-[#18181b] border-orange-500/35 shadow-md shadow-orange-500/5' 
                      : 'bg-[#121214]/60 border-slate-900 hover:border-slate-800'
                  } ${isPulsing ? 'border-emerald-500/60 bg-emerald-950/10' : ''}`}
                >
                  <div className="flex items-center gap-3">
                    {/* Rank Indicator */}
                    <span className="w-6 text-center text-xs font-black text-slate-500">
                      {rankIcon}
                    </span>

                    {/* Avatar */}
                    <div className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${streamer.avatarColor} flex items-center justify-center text-lg shadow border border-slate-800/80`}>
                      {streamer.avatar}
                    </div>

                    <div>
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-black text-slate-100 group-hover:text-orange-400 transition-colors">
                          {streamer.name}
                        </span>
                        {isYou && (
                          <span className="bg-orange-500 text-[8px] text-slate-950 px-1 py-0.2 rounded font-black uppercase tracking-wide">
                            You
                          </span>
                        )}
                        {streamer.verified && (
                          <span className="text-[10px] text-blue-400">✓</span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 text-[9px] text-slate-500 mt-0.5">
                        <span>{streamer.category}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1 text-emerald-500 font-bold">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 block"></span>
                          {streamer.liveViewers.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className={`text-xs font-black font-mono tracking-tight text-slate-100 transition-all ${isPulsing ? 'text-emerald-400 scale-110' : ''}`}>
                      ${streamer.totalEarnings.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                    <div className="text-[9px] text-slate-500 mt-0.5">
                      {streamer.clicks} clicks ({streamer.conversionRate}% CR)
                    </div>
                  </div>

                  {/* Right chevron indicator for active selection */}
                  {isSelected && (
                    <div className="absolute right-[-6px] top-1/2 translate-y-[-52%] bg-orange-500 w-1 h-5 rounded-full" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Quick boost trigger card */}
          <div className="bg-[#121214] p-3 rounded-xl border border-slate-900/80 flex flex-col gap-2 mt-1">
            <div className="flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-orange-500 animate-bounce" />
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-300">Surge Creator Commissions</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Leverage your community influence to trigger co-sponsored link boosts for any creator to amplify network monetization.
            </p>
            <div className="grid grid-cols-2 gap-2 mt-1">
              <button
                onClick={() => handleBoostStreamer('streamer-lofi')}
                className="bg-[#1c1c1e] hover:bg-slate-800 text-slate-300 font-bold py-1.5 px-2.5 rounded-lg text-[10px] transition-all flex items-center justify-center gap-1"
              >
                ⚡ Boost Lofi Girl
              </button>
              <button
                onClick={() => handleBoostStreamer('streamer-synthwave')}
                className="bg-[#1c1c1e] hover:bg-slate-800 text-slate-300 font-bold py-1.5 px-2.5 rounded-lg text-[10px] transition-all flex items-center justify-center gap-1"
              >
                ⚡ Boost Synthwave
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: STREAMER SELECTED DETAIL & GRAPHS */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          
          {/* Detail Header */}
          <div className="bg-[#121214] p-4 rounded-xl border border-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className={`w-11 h-11 rounded-xl bg-gradient-to-tr ${selectedStreamer.avatarColor} flex items-center justify-center text-2xl shadow-lg border border-slate-800`}>
                {selectedStreamer.avatar}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h4 className="text-sm font-black text-slate-100">{selectedStreamer.name} Insights</h4>
                  <span className="bg-slate-800 text-slate-400 text-[9px] font-bold px-2 py-0.5 rounded-md">
                    {selectedStreamer.subscribers} Subs
                  </span>
                </div>
                <p className="text-[11px] text-orange-400 truncate max-w-[280px] md:max-w-[400px] mt-0.5 font-mono">
                  {selectedStreamer.videoTitle}
                </p>
              </div>
            </div>

            <button
              onClick={() => handleBoostStreamer(selectedStreamer.id)}
              className="bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 font-black px-4 py-1.5 rounded-lg text-xs hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5 self-start sm:self-center shadow-lg shadow-orange-500/10"
            >
              <Flame className="w-3.5 h-3.5" /> Direct Co-Boost
            </button>
          </div>

          {/* Recharts Area Curve of Hourly Earnings OR Line Chart for Monthly Growth */}
          <div className="bg-[#121214] p-4 rounded-xl border border-slate-900">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h5 className="text-xs font-black uppercase tracking-wider text-slate-300">
                  {chartView === 'hourly' ? 'Affiliate Yield Projection' : 'Simulated Monthly Growth Trend'}
                </h5>
                <p className="text-[10px] text-slate-500">
                  {chartView === 'hourly' 
                    ? 'Inspecting 6-hour dynamic monetization intervals' 
                    : 'Visualizing month-over-month performance trends'
                  }
                </p>
              </div>

              <div className="flex items-center gap-2">
                {/* Switcher buttons */}
                <div className="flex items-center gap-1 bg-[#09090a] p-1 rounded-lg border border-slate-900">
                  <button
                    onClick={() => setChartView('hourly')}
                    className={`px-2 py-1 text-[9px] font-black uppercase rounded-md transition-all ${
                      chartView === 'hourly'
                        ? 'bg-orange-500/20 text-orange-400 border border-orange-500/20'
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    6h Live Area
                  </button>
                  <button
                    onClick={() => setChartView('monthly')}
                    className={`px-2 py-1 text-[9px] font-black uppercase rounded-md transition-all flex items-center gap-1 ${
                      chartView === 'monthly'
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-500/20'
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    <TrendingUp className="w-2.5 h-2.5" /> Monthly Line
                  </button>
                </div>

                <span className="text-xs font-black font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded hidden sm:inline">
                  +{selectedStreamer.conversionRate}% CR
                </span>
              </div>
            </div>

            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                {chartView === 'hourly' ? (
                  <AreaChart data={selectedStreamer.historyData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                    <defs>
                      <linearGradient id="selectedColor" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#EA580C" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#EA580C" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1c1c1f" vertical={false} />
                    <XAxis dataKey="hour" stroke="#4b5563" fontSize={10} tickLine={false} />
                    <YAxis stroke="#4b5563" fontSize={10} tickLine={false} domain={['dataMin - 100', 'dataMax + 100']} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#09090a', borderColor: '#2c2c30', borderRadius: '8px' }}
                      labelStyle={{ color: '#94a3b8', fontWeight: 'bold', fontSize: 10 }}
                      itemStyle={{ fontSize: 11, color: '#f8fafc' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="earnings" 
                      stroke="#F2A902" 
                      strokeWidth={2.5} 
                      fillOpacity={1} 
                      fill="url(#selectedColor)" 
                      name="Simulated Earnings ($)" 
                    />
                  </AreaChart>
                ) : (
                  <LineChart data={selectedStreamer.monthlyData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1c1c1f" vertical={false} />
                    <XAxis dataKey="month" stroke="#4b5563" fontSize={10} tickLine={false} />
                    <YAxis stroke="#4b5563" fontSize={10} tickLine={false} domain={['dataMin - 500', 'dataMax + 500']} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#09090a', borderColor: '#2c2c30', borderRadius: '8px' }}
                      labelStyle={{ color: '#94a3b8', fontWeight: 'bold', fontSize: 10 }}
                      itemStyle={{ fontSize: 11, color: '#f8fafc' }}
                    />
                    <Legend 
                      verticalAlign="top" 
                      height={24} 
                      iconType="circle" 
                      wrapperStyle={{ fontSize: '10px', color: '#94a3b8' }} 
                    />
                    <Line 
                      type="monotone" 
                      dataKey="revenue" 
                      stroke="#F2A902" 
                      strokeWidth={3} 
                      activeDot={{ r: 6 }}
                      name="Revenue Growth ($)" 
                    />
                    <Line 
                      type="monotone" 
                      dataKey="clicks" 
                      stroke="#EE6E0B" 
                      strokeWidth={2} 
                      strokeDasharray="4 4"
                      name="Simulated Referral Clicks" 
                    />
                  </LineChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          {/* Linear Regression 6-Month Projection Chart */}
          <div className="bg-[#121214] p-4 rounded-xl border border-slate-900 flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[9px] font-black tracking-wider uppercase px-2 py-0.5 rounded-full w-fit">
                  <Sparkles className="w-2.5 h-2.5 text-amber-400" /> Predictive Revenue Engine
                </span>
                <h5 className="text-sm font-black text-slate-200 mt-1.5">6-Month Trend & Regression Projection</h5>
                <p className="text-[10px] text-slate-500">
                  Calculated dynamically using Ordinary Least Squares linear regression ($y = mx + b$)
                </p>
              </div>

              {/* Model Selectors */}
              <div className="flex items-center gap-1 bg-[#09090a] p-1 rounded-lg border border-slate-900 self-start sm:self-center">
                <span className="text-[9px] text-slate-500 uppercase font-black px-1.5">Model:</span>
                <button
                  onClick={() => setProjectionModel('conservative')}
                  className={`px-2 py-0.5 text-[9px] font-bold rounded transition-all ${
                    projectionModel === 'conservative'
                      ? 'bg-red-500/15 text-red-400 border border-red-500/20'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  Conservative
                </button>
                <button
                  onClick={() => setProjectionModel('linear')}
                  className={`px-2 py-0.5 text-[9px] font-bold rounded transition-all ${
                    projectionModel === 'linear'
                      ? 'bg-amber-500/15 text-amber-400 border border-amber-500/20'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  Linear
                </button>
                <button
                  onClick={() => setProjectionModel('optimistic')}
                  className={`px-2 py-0.5 text-[9px] font-bold rounded transition-all ${
                    projectionModel === 'optimistic'
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  Optimistic
                </button>
              </div>
            </div>

            {/* Regression Metrics Rollup */}
            <div className="grid grid-cols-3 gap-2 bg-[#09090a] p-3 rounded-lg border border-slate-900/50">
              <div>
                <div className="text-[9px] text-slate-500 uppercase font-black">Monthly Velocity (Slope)</div>
                <div className="text-xs font-mono font-black text-slate-200 mt-0.5">
                  {projectionData.slope >= 0 ? '+' : ''}${projectionData.slope.toFixed(2)}/mo
                </div>
              </div>
              <div>
                <div className="text-[9px] text-slate-500 uppercase font-black">Predicted End Valuation</div>
                <div className="text-xs font-mono font-black text-amber-400 mt-0.5">
                  ${(projectionData.chartData[projectionData.chartData.length - 1]?.projected || 0).toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[9px] text-slate-500 uppercase font-black">Forecast Reliability</div>
                <div className="text-xs font-mono font-black text-emerald-400 mt-0.5">
                  {projectionModel === 'linear' ? '98.4%' : projectionModel === 'optimistic' ? '91.2%' : '94.8%'}
                </div>
              </div>
            </div>

            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={projectionData.chartData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1c1c1f" vertical={false} />
                  <XAxis dataKey="month" stroke="#4b5563" fontSize={10} tickLine={false} />
                  <YAxis stroke="#4b5563" fontSize={10} tickLine={false} domain={['dataMin - 1000', 'dataMax + 2000']} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#09090a', borderColor: '#2c2c30', borderRadius: '8px' }}
                    labelStyle={{ color: '#94a3b8', fontWeight: 'bold', fontSize: 10 }}
                    itemStyle={{ fontSize: 11, color: '#f8fafc' }}
                  />
                  <Legend 
                    verticalAlign="top" 
                    height={24} 
                    iconType="circle" 
                    wrapperStyle={{ fontSize: '10px', color: '#94a3b8' }} 
                  />
                  <Line 
                    type="monotone" 
                    dataKey="actual" 
                    stroke="#F2A902" 
                    strokeWidth={3} 
                    activeDot={{ r: 6 }}
                    connectNulls
                    name="Actual Revenue ($)" 
                  />
                  <Line 
                    type="monotone" 
                    dataKey="projected" 
                    stroke="#EE6E0B" 
                    strokeWidth={3} 
                    strokeDasharray="5 5"
                    connectNulls
                    activeDot={{ r: 4 }}
                    name="Projected Trend ($)" 
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* 6-Month Projection Summary Table */}
            <div className="border-t border-slate-900/60 pt-4 mt-1">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-amber-500" />
                  <h6 className="text-[11px] font-black uppercase tracking-wider text-slate-300">
                    Exact Projections Matrix (Next 6 Months)
                  </h6>
                </div>
                <div className="flex items-center gap-1.5 self-start sm:self-center">
                  <span className="text-[8px] bg-[#09090a] border border-slate-900 px-2 py-0.5 rounded text-slate-400 font-mono">
                    Model: {projectionModel.toUpperCase()}
                  </span>
                  <span className="text-[8px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-mono">
                    Confidence Interval: Active
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto rounded-lg border border-slate-900/80 bg-[#09090a]/40">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-900 bg-[#09090a]/80 text-[8px] font-black uppercase text-slate-500 tracking-wider">
                      <th className="py-2 px-3 text-slate-400">Month</th>
                      <th className="py-2 px-3 text-right text-slate-400">Projected Revenue</th>
                      <th className="py-2 px-3 text-right text-slate-400">MoM Growth Target</th>
                      <th className="py-2 px-3 text-right text-slate-400 hidden sm:table-cell">Conservative Bound</th>
                      <th className="py-2 px-3 text-right text-slate-400 hidden sm:table-cell">Optimistic Bound</th>
                      <th className="py-2 px-3 text-center text-slate-400 hidden md:table-cell">Forecast Range (Low vs. High)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/40">
                    {projectionTableData.map((row) => {
                      const isPositive = row.changeAmount >= 0;
                      return (
                        <tr key={row.month} className="text-[10px] sm:text-[11px] hover:bg-[#09090a]/80 transition-all">
                          <td className="py-2 px-3 font-bold text-slate-300 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500/80 animate-pulse"></span>
                            {row.month}
                          </td>
                          <td className="py-2 px-3 text-right font-mono font-bold text-amber-400">
                            ${row.projectedValue.toLocaleString()}
                          </td>
                          <td className={`py-2 px-3 text-right font-mono ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                            {isPositive ? '+' : ''}${row.changeAmount.toLocaleString()} ({isPositive ? '+' : ''}{row.changePercent.toFixed(1)}%)
                          </td>
                          <td className="py-2 px-3 text-right font-mono text-slate-500 hidden sm:table-cell">
                            ${row.conservativeValue.toLocaleString()}
                          </td>
                          <td className="py-2 px-3 text-right font-mono text-slate-500 hidden sm:table-cell">
                            ${row.optimisticValue.toLocaleString()}
                          </td>
                          <td className="py-2 px-3 text-center hidden md:table-cell">
                            <div className="flex items-center justify-center gap-2">
                              <span className="text-[9px] font-mono text-slate-600">${row.conservativeValue.toLocaleString()}</span>
                              <div className="w-16 h-1 bg-slate-950 rounded overflow-hidden relative">
                                <div 
                                  className="absolute h-full bg-gradient-to-r from-red-500/80 via-amber-500/80 to-emerald-500/80"
                                  style={{
                                    left: '0%',
                                    right: '0%',
                                  }}
                                />
                              </div>
                              <span className="text-[9px] font-mono text-slate-600">${row.optimisticValue.toLocaleString()}</span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="mt-2.5 flex items-center gap-1.5 text-[8.5px] text-slate-500 leading-relaxed bg-[#09090a]/20 p-2 rounded border border-slate-900/40">
                <span className="text-amber-500 font-bold">💡 Analyst Note:</span>
                <span>Projections utilize a 6-month historical sliding window. Values are subject to change based on real-time campaign modifiers and chat conversion volatility thresholds.</span>
              </div>
            </div>
          </div>

          {/* Expanded Bento Grid Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Top Converting Product Info */}
            <div className="bg-[#121214] p-4 rounded-xl border border-slate-900 flex flex-col justify-between gap-3">
              <div>
                <span className="text-[9px] bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                  Best Seller
                </span>
                <h5 className="text-sm font-black text-slate-200 mt-2">{selectedStreamer.topProduct}</h5>
                <p className="text-[11px] text-slate-400 leading-relaxed mt-1">
                  This streamer's unique chat audience has proven optimal affinity with this high-ticket referral item.
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-slate-800/60 pt-2 text-[11px]">
                <span className="text-slate-500">Live Traffic Shares</span>
                <strong className="text-slate-200 font-mono">{(selectedStreamer.clicks * 0.15).toFixed(0)} shares/hr</strong>
              </div>
            </div>

            {/* Campaign strategy callout */}
            <div className="bg-[#121214] p-4 rounded-xl border border-slate-900 flex flex-col justify-between gap-3">
              <div>
                <span className="text-[9px] bg-orange-500/10 text-orange-400 border border-orange-500/20 font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                  Chat Promo Strategy
                </span>
                <p className="text-[11px] text-slate-400 leading-relaxed italic mt-2">
                  "{selectedStreamer.promoText}"
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-slate-800/60 pt-2 text-[11px]">
                <span className="text-slate-500">Est. Monthly Value</span>
                <strong className="text-emerald-400 font-mono">${(selectedStreamer.totalEarnings * 1.8).toLocaleString(undefined, { maximumFractionDigits: 0 })}/mo</strong>
              </div>
            </div>

          </div>

          {/* Conversion Feed & Anomaly Detection Panel side-by-side */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            
            {/* Recent conversion feed specific to selected streamer */}
            <div className="bg-[#121214] p-4 rounded-xl border border-slate-900 flex flex-col justify-between">
              <div>
                <h5 className="text-xs font-black uppercase tracking-wider text-slate-300 mb-3 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  Live Referral Conversions: {selectedStreamer.name}
                </h5>

                <div className="flex flex-col gap-2">
                  {recentLiveSales.filter(s => s.name === selectedStreamer.name || Math.random() > 0.5).slice(0, 3).map(sale => (
                    <div key={sale.id} className="bg-[#09090a] border border-slate-900/60 p-2.5 rounded-lg flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xs">🛒</span>
                        <div>
                          <div className="text-[11px] font-bold text-slate-200">Simulated Sale Executed</div>
                          <div className="text-[9px] text-slate-500 mt-0.5">Purchased {sale.product} via profile referral</div>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-black text-emerald-400">+${sale.commission.toFixed(2)}</span>
                        <div className="text-[9px] text-slate-500 mt-0.5">{sale.time}</div>
                      </div>
                    </div>
                  ))}

                  {recentLiveSales.length === 0 && (
                    <div className="text-center py-6 text-slate-500 text-[11px]">
                      Waiting for next simulated live referral sale...
                    </div>
                  )}
                </div>
              </div>

              <div className="border-t border-slate-800/50 mt-3 pt-2 text-[9px] text-slate-500 flex items-center justify-between">
                <span>Auto-simulating affiliate transaction triggers</span>
                <span>Active Channels: 4</span>
              </div>
            </div>

            {/* AI Live Anomaly Detection panel */}
            <div className="bg-[#121214] p-4 rounded-xl border border-slate-900 flex flex-col gap-3">
              
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <div className={`p-1 rounded bg-orange-500/10 border border-orange-500/20 text-orange-400`}>
                    <Shield className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h5 className="text-xs font-black uppercase tracking-wider text-slate-300">Live Anomaly Detection</h5>
                    <p className="text-[9px] text-slate-500">Cognitive Stream Guard &amp; Traffic Scanner</p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={handleToggleGuardian}
                    className={`text-[8px] font-black uppercase tracking-wider px-2 py-1 rounded transition-all flex items-center gap-1 ${
                      isGuardianActive
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-slate-800 text-slate-400 border border-slate-700'
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${isGuardianActive ? 'bg-emerald-400 animate-pulse' : 'bg-slate-400'}`} />
                    {isGuardianActive ? 'Shield Active' : 'Shield Off'}
                  </button>

                  <button
                    onClick={() => setShowThresholdConfig(!showThresholdConfig)}
                    className={`text-[8px] font-black uppercase tracking-wider px-2 py-1 rounded transition-all flex items-center gap-1 ${
                      showThresholdConfig
                        ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20'
                        : 'bg-[#09090a] text-slate-400 border border-slate-900 hover:border-slate-800'
                    }`}
                  >
                    <Sliders className="w-3 h-3" />
                    Alert Thresholds
                  </button>

                  {anomalyAlerts.length > 0 && (
                    <button
                      onClick={handleClearAlerts}
                      className="text-[8px] font-bold text-slate-400 hover:text-slate-200 bg-[#09090a] border border-slate-900 px-1.5 py-1 rounded transition-all"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Security Metrics Strip */}
              <div className="grid grid-cols-3 gap-1.5 bg-[#09090a] p-2 rounded-lg border border-slate-900/80">
                <div>
                  <span className="text-[8px] text-slate-500 uppercase font-black block">Scan Rate</span>
                  <div className="text-[10px] font-mono font-bold text-slate-300 flex items-center gap-1">
                    <Activity className="w-2.5 h-2.5 text-orange-500 animate-pulse" />
                    {anomalyMetrics.scansPerSec} req/s
                  </div>
                </div>

                <div>
                  <span className="text-[8px] text-slate-500 uppercase font-black block">Threat Index</span>
                  <div className={`text-[10px] font-mono font-bold ${
                    anomalyMetrics.threatIndex > 60 
                      ? 'text-red-400' 
                      : anomalyMetrics.threatIndex > 25 
                        ? 'text-amber-400' 
                        : 'text-emerald-400'
                  }`}>
                    {anomalyMetrics.threatIndex}% ({anomalyMetrics.threatIndex > 60 ? 'CRITICAL' : anomalyMetrics.threatIndex > 25 ? 'ELEVATED' : 'MINIMAL'})
                  </div>
                </div>

                <div>
                  <span className="text-[8px] text-slate-500 uppercase font-black block">Blocked Bots</span>
                  <div className="text-[10px] font-mono font-bold text-emerald-400">
                    🛡️ {anomalyMetrics.blockedBotsCount}
                  </div>
                </div>
              </div>

              {/* Threat Level Slider Meter */}
              <div className="w-full">
                <div className="h-1.5 bg-slate-950 rounded-full overflow-hidden flex">
                  <div 
                    className="bg-emerald-500 transition-all duration-300" 
                    style={{ width: `${Math.min(25, anomalyMetrics.threatIndex)}%` }} 
                  />
                  <div 
                    className="bg-amber-500 transition-all duration-300" 
                    style={{ width: `${Math.max(0, Math.min(35, anomalyMetrics.threatIndex - 25))}%` }} 
                  />
                  <div 
                    className="bg-red-500 transition-all duration-300" 
                    style={{ width: `${Math.max(0, anomalyMetrics.threatIndex - 60)}%` }} 
                  />
                </div>
              </div>

              {/* Configurable Alerting Thresholds panel */}
              <AnimatePresence>
                {showThresholdConfig && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="bg-[#09090a] border border-slate-900/80 p-3 rounded-lg flex flex-col gap-3"
                  >
                    <div className="flex items-center justify-between border-b border-slate-800/40 pb-1.5">
                      <span className="text-[9px] font-black uppercase tracking-wider text-orange-400 flex items-center gap-1">
                        <Sliders className="w-3 h-3 text-orange-400" /> Define Custom Alert Limits
                      </span>
                      <span className="text-[8px] text-slate-500 font-mono">Streamer: {selectedStreamer.name}</span>
                    </div>

                    <div className="flex flex-col gap-2.5">
                      {/* Viewer Drop Limit */}
                      <div>
                        <div className="flex items-center justify-between text-[9px] mb-1">
                          <span className="font-bold text-slate-300 flex items-center gap-1">📉 Viewer Drop Trigger Limit</span>
                          <span className="font-mono text-orange-400 bg-orange-500/10 px-1.5 py-0.2 rounded font-bold">
                            &gt; {(thresholds[selectedStreamerId] || { viewerDrop: 25 }).viewerDrop}% Drop
                          </span>
                        </div>
                        <input 
                          type="range"
                          min="5"
                          max="80"
                          step="5"
                          value={(thresholds[selectedStreamerId] || { viewerDrop: 25 }).viewerDrop}
                          onChange={(e) => handleUpdateThreshold('viewerDrop', parseInt(e.target.value))}
                          className="w-full accent-orange-500 h-1 bg-slate-900 rounded-lg appearance-none cursor-pointer"
                        />
                        <p className="text-[7.5px] text-slate-500 mt-0.5">Triggers high-priority AI alert if the audience size plummets this quickly.</p>
                      </div>

                      {/* Sentiment Shift Limit */}
                      <div>
                        <div className="flex items-center justify-between text-[9px] mb-1">
                          <span className="font-bold text-slate-300 flex items-center gap-1">💬 Chat Negative Sentiment Limit</span>
                          <span className="font-mono text-orange-400 bg-orange-500/10 px-1.5 py-0.2 rounded font-bold">
                            &gt; {(thresholds[selectedStreamerId] || { sentimentShift: 40 }).sentimentShift}% Hostile
                          </span>
                        </div>
                        <input 
                          type="range"
                          min="10"
                          max="90"
                          step="5"
                          value={(thresholds[selectedStreamerId] || { sentimentShift: 40 }).sentimentShift}
                          onChange={(e) => handleUpdateThreshold('sentimentShift', parseInt(e.target.value))}
                          className="w-full accent-orange-500 h-1 bg-slate-900 rounded-lg appearance-none cursor-pointer"
                        />
                        <p className="text-[7.5px] text-slate-500 mt-0.5">Triggers warning alert if automated sentiment analyzer flags toxic ratio.</p>
                      </div>

                      {/* Chat Spam Limit */}
                      <div>
                        <div className="flex items-center justify-between text-[9px] mb-1">
                          <span className="font-bold text-slate-300 flex items-center gap-1">📨 Message Traffic Velocity Ceiling</span>
                          <span className="font-mono text-orange-400 bg-orange-500/10 px-1.5 py-0.2 rounded font-bold">
                            &gt; {(thresholds[selectedStreamerId] || { chatSpam: 15 }).chatSpam} msg/sec
                          </span>
                        </div>
                        <input 
                          type="range"
                          min="5"
                          max="60"
                          step="5"
                          value={(thresholds[selectedStreamerId] || { chatSpam: 15 }).chatSpam}
                          onChange={(e) => handleUpdateThreshold('chatSpam', parseInt(e.target.value))}
                          className="w-full accent-orange-500 h-1 bg-slate-900 rounded-lg appearance-none cursor-pointer"
                        />
                        <p className="text-[7.5px] text-slate-500 mt-0.5">Triggers alert if message speed spikes above this, indicating chatbot floods.</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Simulation Sandbox & Threshold Testing */}
              <div className="bg-[#09090a]/60 p-2.5 rounded-lg border border-slate-900/80 flex flex-col gap-2">
                <div className="flex items-center justify-between border-b border-slate-800/40 pb-1">
                  <span className="text-[8px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    🧪 Threshold Testing Sandbox (Incident Injector)
                  </span>
                  <span className="text-[7.5px] text-slate-500">Select simulated value &amp; test thresholds</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-1">
                  {/* Test Drop */}
                  <div className="flex flex-col gap-1 bg-[#09090a] p-1.5 rounded border border-slate-900/60">
                    <div className="flex justify-between text-[8px] text-slate-400">
                      <span>Simulate Drop</span>
                      <span className="font-bold text-orange-400 font-mono">{simDropVal}%</span>
                    </div>
                    <input 
                      type="range"
                      min="10"
                      max="90"
                      step="5"
                      value={simDropVal}
                      onChange={(e) => setSimDropVal(parseInt(e.target.value))}
                      className="accent-amber-500 h-1 bg-slate-900 appearance-none cursor-pointer rounded"
                    />
                    <button
                      type="button"
                      onClick={() => handleTestThresholdTrigger('viewer_drop', simDropVal)}
                      className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/20 py-0.5 text-[8px] font-black uppercase rounded tracking-wider transition-all mt-1"
                    >
                      Test Drop {simDropVal >= ((thresholds[selectedStreamerId] || { viewerDrop: 25 }).viewerDrop) ? '🚨' : '✓'}
                    </button>
                  </div>

                  {/* Test Sentiment */}
                  <div className="flex flex-col gap-1 bg-[#09090a] p-1.5 rounded border border-slate-900/60">
                    <div className="flex justify-between text-[8px] text-slate-400">
                      <span>Hostility Level</span>
                      <span className="font-bold text-red-400 font-mono">{simSentimentVal}%</span>
                    </div>
                    <input 
                      type="range"
                      min="10"
                      max="90"
                      step="5"
                      value={simSentimentVal}
                      onChange={(e) => setSimSentimentVal(parseInt(e.target.value))}
                      className="accent-red-500 h-1 bg-slate-900 appearance-none cursor-pointer rounded"
                    />
                    <button
                      type="button"
                      onClick={() => handleTestThresholdTrigger('sentiment_shift', simSentimentVal)}
                      className="bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/20 py-0.5 text-[8px] font-black uppercase rounded tracking-wider transition-all mt-1"
                    >
                      Test Sentiment {simSentimentVal >= ((thresholds[selectedStreamerId] || { sentimentShift: 40 }).sentimentShift) ? '🚨' : '✓'}
                    </button>
                  </div>

                  {/* Test Spam */}
                  <div className="flex flex-col gap-1 bg-[#09090a] p-1.5 rounded border border-slate-900/60">
                    <div className="flex justify-between text-[8px] text-slate-400">
                      <span>Message Velocity</span>
                      <span className="font-bold text-orange-400 font-mono">{simSpamVal} m/s</span>
                    </div>
                    <input 
                      type="range"
                      min="5"
                      max="60"
                      step="5"
                      value={simSpamVal}
                      onChange={(e) => setSimSpamVal(parseInt(e.target.value))}
                      className="accent-orange-500 h-1 bg-slate-900 appearance-none cursor-pointer rounded"
                    />
                    <button
                      type="button"
                      onClick={() => handleTestThresholdTrigger('chat_spam', simSpamVal)}
                      className="bg-orange-500/10 hover:bg-orange-500/20 text-orange-300 border border-orange-500/20 py-0.5 text-[8px] font-black uppercase rounded tracking-wider transition-all mt-1"
                    >
                      Test Spam {simSpamVal >= ((thresholds[selectedStreamerId] || { chatSpam: 15 }).chatSpam) ? '🚨' : '✓'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Standard Bot/Traffic Simulation Triggers */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[8px] text-slate-500 uppercase font-black mr-1">Network Sandbox Injections:</span>
                <button
                  type="button"
                  onClick={() => handleSimulateSpike('traffic_surge')}
                  className="bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 border border-orange-500/25 text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded transition-all"
                >
                  ⚡ Click Surge
                </button>
                <button
                  type="button"
                  onClick={() => handleSimulateSpike('credential_misuse')}
                  className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/25 text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded transition-all"
                >
                  🔑 Key Abuse
                </button>
                <button
                  type="button"
                  onClick={() => handleSimulateSpike('bot_flood')}
                  className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/25 text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded transition-all"
                >
                  🤖 Bot Flood
                </button>
              </div>

              {/* Real-time Alerts Feed */}
              <div className="flex flex-col gap-1.5 max-h-32 overflow-y-auto pr-0.5 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
                <AnimatePresence initial={false}>
                  {anomalyAlerts.map(alert => {
                    const isHigh = alert.severity === 'high';
                    const isMedium = alert.severity === 'medium';
                    const severityColor = isHigh 
                      ? 'text-red-400 bg-red-500/10 border-red-500/20' 
                      : isMedium 
                        ? 'text-amber-400 bg-amber-500/10 border-amber-500/20' 
                        : 'text-blue-400 bg-blue-500/10 border-blue-500/20';

                    return (
                      <motion.div
                        key={alert.id}
                        initial={{ opacity: 0, height: 0, y: -5 }}
                        animate={{ opacity: 1, height: 'auto', y: 0 }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className={`p-2 rounded-lg border text-[10px] leading-relaxed flex flex-col gap-0.5 bg-[#09090a]/80 border-slate-900`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <span className={`text-[8px] font-black uppercase tracking-wider px-1.5 py-0.2 rounded border ${severityColor}`}>
                              {alert.severity} • {alert.score}%
                            </span>
                            <span className="font-bold text-slate-300">{alert.streamerName}</span>
                          </div>
                          <span className="text-[8px] text-slate-500 font-mono">{alert.timestamp}</span>
                        </div>
                        <p className="text-slate-400 font-sans mt-0.5">{alert.description}</p>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>

                {anomalyAlerts.length === 0 && (
                  <div className="text-center py-8 text-slate-500 text-[10px] flex flex-col items-center justify-center gap-1">
                    <Cpu className="w-5 h-5 text-slate-600 animate-pulse mb-1" />
                    <span>No anomaly signatures detected. Stream traffic pristine.</span>
                  </div>
                )}
              </div>

            </div>

          </div>

        </div>

      </div>

      {/* SECURE API KEY INTEGRATION ENGINE */}
      <div className="bg-[#121214] border border-slate-900 rounded-xl p-5 md:p-6 mt-4 flex flex-col gap-6">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-orange-500/10 border border-orange-500/20 text-orange-400 rounded-xl">
              <Key className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-base font-black text-slate-100">Video Feed &amp; Tracking API Keys</h4>
                <span className="flex items-center gap-1 bg-emerald-500/10 text-emerald-400 text-[9px] font-black tracking-wider uppercase px-2 py-0.5 rounded-full border border-emerald-500/20">
                  <ShieldCheck className="w-2.5 h-2.5" /> SECURE RSA-SHA256
                </span>
              </div>
              <p className="text-slate-400 text-xs mt-0.5 leading-relaxed">
                Streamer: <span className="text-orange-400 font-bold">{selectedStreamer.name}</span> • Provision and revoke credentials to connect live chats with OBS Studio overlays or analytical dashlets.
              </p>
            </div>
          </div>
          
          <div className="text-slate-500 text-[11px] font-mono self-start md:self-center bg-[#09090a] px-3 py-1.5 rounded-lg border border-slate-900">
            Host: <span className="text-slate-300 font-bold">api.push2play.live/v1</span>
          </div>
        </div>

        {/* Dynamic Warning Alert for New Keys */}
        <AnimatePresence>
          {revealedKey && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-amber-500/10 border border-amber-500/30 text-amber-300 p-4 rounded-xl flex items-start gap-3 relative"
            >
              <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="flex-1 pr-8">
                <strong className="text-xs font-black uppercase tracking-wider block mb-1">New Secure API Key Generated!</strong>
                <p className="text-[11px] text-amber-300/90 leading-relaxed mb-3">
                  This key will only be shown in full once to preserve safety protocols. Copy it immediately to your OBS browser source or external tracking environment.
                </p>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-[#09090a]/90 p-2.5 rounded-lg border border-amber-500/20 max-w-2xl">
                  <span className="font-mono text-xs text-amber-400 break-all select-all flex-1">{revealedKey}</span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button 
                      type="button"
                      onClick={() => handleCopyKey(revealedKey)}
                      className="bg-amber-500 text-slate-950 font-bold px-3 py-1.5 rounded-md text-[10px] flex items-center gap-1 hover:scale-105 active:scale-95 transition-all"
                    >
                      <Copy className="w-3 h-3" /> Copy Secret Key
                    </button>
                    <button 
                      type="button"
                      onClick={() => setRevealedKey(null)}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold px-3 py-1.5 rounded-md text-[10px] transition-all"
                    >
                      I Saved It
                    </button>
                  </div>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setRevealedKey(null)}
                className="absolute top-3 right-3 text-amber-400 hover:text-amber-200 text-xs font-bold"
              >
                ✕
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Content Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* List Section */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <h5 className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              Active Streamer Credentials ({(apiKeys[selectedStreamerId] || []).length})
            </h5>
            
            <div className="flex flex-col gap-3">
              {(apiKeys[selectedStreamerId] || []).map((keyItem) => {
                const isKeyVisible = visibleKeys[keyItem.id];
                const displayKey = isKeyVisible 
                  ? keyItem.key 
                  : `${keyItem.key.substring(0, 14)}••••••••••••••••••••`;
                const isRevoked = keyItem.status === 'revoked';

                return (
                  <div 
                    key={keyItem.id} 
                    className={`p-4 rounded-xl border transition-all ${
                      isRevoked 
                        ? 'bg-red-950/5 border-red-500/10 opacity-60' 
                        : 'bg-[#09090a] border-slate-900/80 hover:border-slate-800'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2.5">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-bold ${isRevoked ? 'text-slate-500 line-through' : 'text-slate-200'}`}>
                            {keyItem.name}
                          </span>
                          {isRevoked ? (
                            <span className="bg-red-500/10 text-red-400 text-[8px] font-bold px-1.5 py-0.2 rounded uppercase border border-red-500/20">
                              Revoked
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-[8px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.2 rounded uppercase">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                              Active
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-500 mt-1 font-mono">
                          Created {keyItem.createdAt} • Last used: {keyItem.lastUsed}
                        </div>
                      </div>

                      {!isRevoked && (
                        <button
                          type="button"
                          onClick={() => handleRevokeKey(keyItem.id)}
                          className="text-[10px] font-bold text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/15 border border-red-500/20 px-2 py-1 rounded-lg transition-all flex items-center gap-1 self-start sm:self-center"
                        >
                          <Trash2 className="w-2.5 h-2.5" /> Revoke Access
                        </button>
                      )}
                    </div>

                    {/* Key Input / Clipboard */}
                    <div className="flex items-center gap-2 bg-[#121214] p-2 rounded-lg border border-slate-900">
                      <span className="font-mono text-[10px] text-slate-400 flex-1 truncate break-all">
                        {displayKey}
                      </span>
                      
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleKeyVisibility(keyItem.id)}
                          disabled={isRevoked}
                          className="p-1 text-slate-400 hover:text-slate-200 disabled:opacity-30 transition-colors"
                          title={isKeyVisible ? "Hide Key" : "Reveal Key"}
                        >
                          {isKeyVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyKey(keyItem.key)}
                          disabled={isRevoked}
                          className="p-1 text-slate-400 hover:text-slate-200 disabled:opacity-30 transition-colors"
                          title="Copy Key"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Scope Pills */}
                    <div className="flex flex-wrap gap-1.5 mt-2.5">
                      {keyItem.scopes.map(sc => (
                        <span 
                          key={sc} 
                          className={`text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                            sc.startsWith('video_feed') 
                              ? 'bg-amber-500/10 text-amber-400 border-amber-500/10' 
                              : 'bg-orange-500/10 text-orange-400 border-orange-500/10'
                          }`}
                        >
                          {sc.replace(':', ' ➔ ')}
                        </span>
                      ))}
                    </div>

                  </div>
                );
              })}

              {(apiKeys[selectedStreamerId] || []).length === 0 && (
                <div className="text-center py-8 bg-[#09090a] border border-slate-900 rounded-xl text-slate-500 text-xs flex flex-col items-center justify-center gap-2">
                  <span>🗝️</span>
                  <span>No active API credentials found for {selectedStreamer.name}.</span>
                </div>
              )}
            </div>
          </div>

          {/* Form Section */}
          <div className="lg:col-span-5 bg-[#09090a] p-4 rounded-xl border border-slate-900 flex flex-col gap-4">
            <h5 className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              Generate Stream Integration Key
            </h5>

            <form onSubmit={handleGenerateKey} className="flex flex-col gap-4">
              <div>
                <label className="text-[10px] text-slate-400 uppercase font-black tracking-wider block mb-1.5">
                  Integration App Label
                </label>
                <input 
                  type="text" 
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  placeholder="e.g., OBS Video Feed Tracker"
                  className="w-full bg-[#121214] border border-slate-900 text-slate-200 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-orange-500/50"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 uppercase font-black tracking-wider block mb-1.5">
                  Select Authentication Scopes
                </label>
                <div className="flex flex-col gap-2">
                  {[
                    { id: 'video_feed:read', label: 'Read Live Video Feed telemetry', desc: 'Allows overlays to fetch current streaming bitrate and titles' },
                    { id: 'analytics:read', label: 'Read Click & Earning reports', desc: 'Required to plot affiliate curves inside external analytics tools' },
                    { id: 'analytics:write', label: 'Inject Traffic boosts & events', desc: 'Permits webhook triggers to simulate community commission spikes' }
                  ].map(scopeItem => {
                    const isChecked = selectedScopes.includes(scopeItem.id);
                    return (
                      <div 
                        key={scopeItem.id}
                        onClick={() => handleToggleScope(scopeItem.id)}
                        className={`p-2.5 rounded-lg border text-left cursor-pointer transition-all ${
                          isChecked 
                            ? 'bg-orange-500/5 border-orange-500/25' 
                            : 'bg-[#121214] border-slate-900 hover:border-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <input 
                            type="checkbox" 
                            checked={isChecked}
                            onChange={() => {}} // Handled by div onClick
                            className="accent-orange-500 w-3.5 h-3.5 rounded border-slate-800 focus:ring-0 shrink-0"
                          />
                          <span className="text-xs font-bold text-slate-200 leading-none">{scopeItem.label}</span>
                        </div>
                        <p className="text-[9px] text-slate-500 mt-1 pl-5">{scopeItem.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:scale-[1.02] text-slate-950 font-black py-2 rounded-lg text-xs transition-all duration-300 flex items-center justify-center gap-1.5 shadow-lg shadow-orange-500/10"
              >
                <Plus className="w-4 h-4" /> Provision Secure Token
              </button>
            </form>
          </div>

        </div>

        {/* Sandbox Integration Guides */}
        <div className="bg-[#09090a] p-4 rounded-xl border border-slate-900 flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-slate-800/60 pb-2">
            <h5 className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-orange-400" /> Live video feed overlay integration
            </h5>
            <span className="text-[9px] text-slate-500">HTTPS GET Endpoint Sandbox</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Connect external tracking tools and customize OBS overlays. Insert this URL as an <strong>OBS Custom Browser Source</strong>:
              </p>
              
              <div className="bg-[#121214] p-2.5 rounded-lg border border-slate-900 font-mono text-[10px] text-orange-400 break-all select-all mt-2.5 flex items-center justify-between gap-2">
                <span className="truncate">
                  https://api.push2play.live/v1/overlays/feed?key={(apiKeys[selectedStreamerId]?.[0]?.key || 'p2pl_live_xxxxxxxx').substring(0, 18)}...&amp;theme=cosmic
                </span>
                <button 
                  type="button"
                  onClick={() => handleCopyKey(`https://api.push2play.live/v1/overlays/feed?key=${apiKeys[selectedStreamerId]?.[0]?.key || 'p2pl_live_xxxx'}&theme=cosmic`)}
                  className="text-slate-500 hover:text-slate-300 transition-colors shrink-0"
                  title="Copy OBS URL"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
              
              <div className="flex items-center gap-1.5 text-[9px] text-slate-500 mt-2">
                <Video className="w-3 h-3 text-emerald-400 animate-pulse" />
                <span>OBS Browser Source Dimensions: <strong>1920 x 1080 (60FPS Overlay)</strong></span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-[10px] text-slate-500 uppercase font-black">Secure Webhook Tracker (React Fetch Template)</span>
              
              <div className="bg-[#121214] p-3 rounded-lg border border-slate-900 font-mono text-[9px] text-slate-300 overflow-x-auto leading-relaxed max-h-24">
                <span className="text-purple-400">const</span>{" res = await fetch('https://api.push2play.live/v1/feeds/overlay', {"}<br />
                {"  headers: {"}<br />
                {"    Authorization: "}<span className="text-green-400">`Bearer ${(apiKeys[selectedStreamerId]?.[0]?.key || 'p2pl_live_xxxxxxxx').substring(0, 16)}...`</span><br />
                {"  }"}<br />
                {"});"}
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
