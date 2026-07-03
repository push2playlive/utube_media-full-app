import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  DollarSign, 
  Users, 
  Award, 
  ExternalLink, 
  Link, 
  Copy, 
  Check, 
  Plus, 
  Search, 
  Share2, 
  MessageSquare, 
  ThumbsUp, 
  RefreshCw, 
  Sparkles, 
  Filter, 
  ChevronRight, 
  BarChart2,
  CheckCircle2, 
  ShoppingBag, 
  ArrowUpRight,
  Sparkle,
  Radio
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';
import { useVideoStore } from '../videoStore';
import { StreamerRevenue } from './StreamerRevenue';
import { AffiliateProduct, MarketingCampaign, CommunityStrategy } from '../types/affiliate';

// Preseeded Affiliate Products
const PRESEEDED_PRODUCTS: AffiliateProduct[] = [
  {
    id: 'prod-keyboard',
    title: 'Keychron Q1 Pro Mechanical Keyboard',
    description: 'Fully custom metal keyboard with wireless Bluetooth, pre-lubed switches, and double-gasket premium ASMR typing acoustics.',
    price: 199.99,
    commissionRate: 15,
    category: 'ASMR & Hardware',
    image: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=400&q=80',
    vendor: 'Keychron Inc.',
    rating: 4.9,
    potentialEarnings: 29.99
  },
  {
    id: 'prod-headphones',
    title: 'Sony WH-1000XM5 Premium ANC Headphones',
    description: 'Industry-leading noise cancellation, auto-ambient lofi sound optimization, and 30-hour battery life perfect for deep study and code beats.',
    price: 399.00,
    commissionRate: 12,
    category: 'Lofi & Audio',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80',
    vendor: 'Sony Electronics',
    rating: 4.8,
    potentialEarnings: 47.88
  },
  {
    id: 'prod-lightbar',
    title: 'Govee RGBIC Neon Desk Rope Lights & Panels',
    description: 'Smart ambient background lighting that syncs with music frequencies and features customizable cyber neon effects.',
    price: 79.99,
    commissionRate: 20,
    category: 'Desk Setups',
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=400&q=80',
    vendor: 'Govee Home',
    rating: 4.6,
    potentialEarnings: 15.99
  },
  {
    id: 'prod-ts-course',
    title: 'Mastering TypeScript & Full-Stack Architectures',
    description: 'Advanced course on React 19, custom servers, state patterns, and production-grade Web App design systems.',
    price: 99.00,
    commissionRate: 40,
    category: 'SaaS & Courses',
    image: 'https://images.unsplash.com/photo-1516116211223-5c359a36298a?auto=format&fit=crop&w=400&q=80',
    vendor: 'CodeCraft Academy',
    rating: 4.9,
    potentialEarnings: 39.60
  },
  {
    id: 'prod-ai-saas',
    title: 'AI Prompt Architect Premium Monthly Pass',
    description: 'SaaS tool offering real-time AI code templates, contextual suggestions, and fully customized workflow automations.',
    price: 49.00,
    commissionRate: 50,
    category: 'SaaS & Courses',
    image: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&w=400&q=80',
    vendor: 'PromptArchitect Ltd.',
    rating: 4.7,
    potentialEarnings: 24.50
  },
  {
    id: 'prod-walnut-shelf',
    title: 'Ergonomic Premium Solid Walnut Desk Shelf',
    description: 'Handcrafted solid American Walnut desk shelf that elevates monitors and integrates cable channels cleanly.',
    price: 249.00,
    commissionRate: 15,
    category: 'Desk Setups',
    image: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=400&q=80',
    vendor: 'Groovemade Inspired',
    rating: 4.8,
    potentialEarnings: 37.35
  }
];

// Preseeded Campaigns
const INITIAL_CAMPAIGNS: MarketingCampaign[] = [
  {
    id: 'camp-1',
    title: 'Lofi Ambient Listening Essentials',
    productId: 'prod-headphones',
    productTitle: 'Sony WH-1000XM5 Premium ANC Headphones',
    youtubeId: 'jfKfPfyJRdk',
    customPromoText: 'Want pure focus? These are the exact headphones I use to drown out noise while studying or writing tests. Get 10% off with link!',
    clicks: 1420,
    conversions: 52,
    earnings: 2489.76,
    status: 'active',
    dateCreated: '2026-06-15'
  },
  {
    id: 'camp-2',
    title: 'Minimalist Desk setup Upgrade',
    productId: 'prod-lightbar',
    productTitle: 'Govee RGBIC Neon Desk Rope Lights & Panels',
    youtubeId: 'B7wHREMRh24',
    customPromoText: 'Make your terminal glow like cyberpunk night city with these smart LED lights synced directly to music!',
    clicks: 980,
    conversions: 41,
    earnings: 655.59,
    status: 'active',
    dateCreated: '2026-06-20'
  },
  {
    id: 'camp-3',
    title: 'TypeScript Masterclass Promotion',
    productId: 'prod-ts-course',
    productTitle: 'Mastering TypeScript & Full-Stack Architectures',
    youtubeId: 'U76_W-T4Poo',
    customPromoText: 'Tired of missing semicolon jokes? Level up to production architectures and enterprise coding structures today.',
    clicks: 450,
    conversions: 18,
    earnings: 712.80,
    status: 'active',
    dateCreated: '2026-06-25'
  }
];

// Preseeded Forum Strategy Posts
const INITIAL_STRATEGIES: CommunityStrategy[] = [
  {
    id: 'strat-1',
    author: {
      name: 'VibeMarketer',
      avatar: '👩‍💻',
      level: 14
    },
    title: 'How to convert 5% of keyboard ASMR viewers into buyers',
    tag: 'ASMR & Hardware',
    votes: 84,
    replies: 12,
    content: 'Pin the specific switch type at the exact timestamp where the keyboard sounds cleanest. Adding "Listen with good headphones" drives clicks directly to your affiliate link by 40%.'
  },
  {
    id: 'strat-2',
    author: {
      name: 'LofiEarner',
      avatar: '🎧',
      level: 21
    },
    title: 'The "Ambient Setup" promotion script that made $1,200',
    tag: 'Desk Setups',
    votes: 112,
    replies: 19,
    content: 'Do not just pitch the product! Write: "Many of you asked about the warm glowing wall panel in the background. Here is the custom setup with direct link, they are on a 15% discount today!" Keep it helpful.'
  },
  {
    id: 'strat-3',
    author: {
      name: 'SaaSGuru',
      avatar: '🚀',
      level: 32
    },
    title: 'Why high-ticket coding courses convert best in chat',
    tag: 'SaaS & Courses',
    votes: 145,
    replies: 33,
    content: 'When viewers discuss structural errors or express exhaustion with manual coding, that is the prime time to reply with a supportive educational course or AI Prompt Tool link. It solves an immediate pain.'
  }
];

// Mock Live conversion feeds
const LIVE_NOTIFICATIONS = [
  { id: 'feed-1', user: 'Viber_82', action: 'converted', product: 'Sony WH-1000XM5', commission: '$47.88', time: 'Just now' },
  { id: 'feed-2', user: 'RustCrab99', action: 'clicked', product: 'Keychron Q1 Pro', commission: null, time: '1 min ago' },
  { id: 'feed-3', user: 'dev_guy', action: 'converted', product: 'TypeScript Masterclass', commission: '$39.60', time: '3 mins ago' },
  { id: 'feed-4', user: 'LofiGirl_Fan', action: 'clicked', product: 'Govee RGBIC Neon', commission: null, time: '5 mins ago' },
  { id: 'feed-5', user: 'KernelHacker', action: 'converted', product: 'AI Prompt Monthly', commission: '$24.50', time: '8 mins ago' },
];

export const AffiliateHub: React.FC = () => {
  const { rooms, showToast } = useVideoStore();

  // Component States
  const [activeSubTab, setActiveSubTab] = useState<'analytics' | 'products' | 'campaigns' | 'community' | 'streamer-revenue'>('streamer-revenue');
  const [products, setProducts] = useState<AffiliateProduct[]>(PRESEEDED_PRODUCTS);
  const [campaigns, setCampaigns] = useState<MarketingCampaign[]>(INITIAL_CAMPAIGNS);
  const [strategies, setStrategies] = useState<CommunityStrategy[]>(INITIAL_STRATEGIES);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Form Builder for new Campaign
  const [newCampTitle, setNewCampTitle] = useState('');
  const [newCampProduct, setNewCampProduct] = useState(PRESEEDED_PRODUCTS[0].id);
  const [newCampVideo, setNewCampVideo] = useState(rooms[0]?.id || 'room-lofi');
  const [newCampPromo, setNewCampPromo] = useState('');
  const [isCreatingCampaign, setIsCreatingCampaign] = useState(false);

  // Community Forum Builder
  const [newStratTitle, setNewStratTitle] = useState('');
  const [newStratTag, setNewStratTag] = useState('SaaS & Courses');
  const [newStratContent, setNewStratContent] = useState('');
  const [isSharingStrategy, setIsSharingStrategy] = useState(false);

  // Live Simulated Clicks/Conversions over time
  const [liveFeed, setLiveFeed] = useState(LIVE_NOTIFICATIONS);
  const [totalClicks, setTotalClicks] = useState(2850);
  const [totalConversions, setTotalConversions] = useState(111);
  const [totalEarnings, setTotalEarnings] = useState(3858.15);

  // Simulation Loop
  useEffect(() => {
    const interval = setInterval(() => {
      // Pick random event
      const randomAction = Math.random() > 0.4 ? 'click' : 'conversion';
      const randomUser = 'Viber_' + Math.floor(Math.random() * 100);
      const randomProd = PRESEEDED_PRODUCTS[Math.floor(Math.random() * PRESEEDED_PRODUCTS.length)];
      
      const newId = `feed-${Date.now()}`;
      let logMsg = '';

      if (randomAction === 'click') {
        setTotalClicks(prev => prev + 1);
        setLiveFeed(prev => [
          { id: newId, user: randomUser, action: 'clicked', product: randomProd.title, commission: null, time: 'Just now' },
          ...prev.slice(0, 5)
        ]);
        // Randomly add clicks to active campaigns
        setCampaigns(prev => prev.map((c, i) => i === 0 ? { ...c, clicks: c.clicks + 1 } : c));
      } else {
        const commissionVal = randomProd.potentialEarnings;
        setTotalConversions(prev => prev + 1);
        setTotalEarnings(prev => Number((prev + commissionVal).toFixed(2)));
        setLiveFeed(prev => [
          { id: newId, user: randomUser, action: 'converted', product: randomProd.title, commission: `$${commissionVal.toFixed(2)}`, time: 'Just now' },
          ...prev.slice(0, 5)
        ]);
        
        // Add conversion to campaigns
        setCampaigns(prev => prev.map((c, i) => {
          if (c.productId === randomProd.id) {
            return {
              ...c,
              clicks: c.clicks + 1,
              conversions: c.conversions + 1,
              earnings: Number((c.earnings + commissionVal).toFixed(2))
            };
          }
          return c;
        }));

        showToast(`💰 Social Referral! ${randomUser} purchased ${randomProd.title}! You earned $${commissionVal.toFixed(2)}!`, 'success');
      }
    }, 18000); // Trigger every 18 seconds to feel dynamic but not overwhelming

    return () => clearInterval(interval);
  }, [showToast]);

  // Handle generating custom affiliate URL and copying
  const handleCopyLink = (prodId: string, customName = 'creator') => {
    const generatedUrl = `https://utube.media/go/${prodId}?ref=${customName.toLowerCase().replace(/\s+/g, '-')}`;
    navigator.clipboard.writeText(generatedUrl);
    setCopiedId(prodId);
    showToast(`Affiliate link copied to clipboard: ${generatedUrl}`, 'success');
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Build Campaign
  const handleCreateCampaignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCampTitle || !newCampPromo) {
      showToast('Please fill out all Campaign fields!', 'info');
      return;
    }

    const matchedProduct = products.find(p => p.id === newCampProduct);
    const matchedRoom = rooms.find(r => r.id === newCampVideo);

    const newCamp: MarketingCampaign = {
      id: `camp-${Date.now()}`,
      title: newCampTitle,
      productId: newCampProduct,
      productTitle: matchedProduct ? matchedProduct.title : 'Selected Product',
      youtubeId: matchedRoom ? matchedRoom.youtubeId : 'jfKfPfyJRdk',
      customPromoText: newCampPromo,
      clicks: 0,
      conversions: 0,
      earnings: 0,
      status: 'active',
      dateCreated: new Date().toISOString().split('T')[0]
    };

    setCampaigns([newCamp, ...campaigns]);
    setIsCreatingCampaign(false);
    setNewCampTitle('');
    setNewCampPromo('');
    showToast(`🚀 Campaign "${newCampTitle}" is now live on your Social Hub Profile!`, 'success');
  };

  // Vote strategy post
  const handleVoteStrategy = (id: string) => {
    setStrategies(prev => prev.map(s => {
      if (s.id === id) {
        const hasVoted = s.hasVoted;
        return {
          ...s,
          votes: hasVoted ? s.votes - 1 : s.votes + 1,
          hasVoted: !hasVoted
        };
      }
      return s;
    }));
  };

  // Submit community tip
  const handleCreateStrategySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStratTitle || !newStratContent) {
      showToast('Please write a clear strategy title and content!', 'info');
      return;
    }

    const newStrat: CommunityStrategy = {
      id: `strat-${Date.now()}`,
      author: {
        name: 'You (Creator)',
        avatar: '🦁',
        level: 1
      },
      title: newStratTitle,
      tag: newStratTag,
      votes: 1,
      replies: 0,
      hasVoted: true,
      content: newStratContent
    };

    setStrategies([newStrat, ...strategies]);
    setIsSharingStrategy(false);
    setNewStratTitle('');
    setNewStratContent('');
    showToast('💡 Shared strategy tip with the affiliate community forum!', 'success');
  };

  // Simulate a test click/conversion immediately to test flow
  const triggerInstantSimulation = () => {
    const randomUser = 'Tester_' + Math.floor(Math.random() * 100);
    const randomProd = PRESEEDED_PRODUCTS[Math.floor(Math.random() * PRESEEDED_PRODUCTS.length)];
    const comm = randomProd.potentialEarnings;
    
    setTotalClicks(prev => prev + 12);
    setTotalConversions(prev => prev + 1);
    setTotalEarnings(prev => Number((prev + comm).toFixed(2)));

    // Insert to top of live feed
    setLiveFeed(prev => [
      { id: `feed-${Date.now()}`, user: randomUser, action: 'converted', product: randomProd.title, commission: `$${comm.toFixed(2)}`, time: 'Just now' },
      ...prev.slice(0, 5)
    ]);

    // Boost earnings in the first matching campaign
    setCampaigns(prev => prev.map(c => {
      if (c.productId === randomProd.id) {
        return {
          ...c,
          clicks: c.clicks + 12,
          conversions: c.conversions + 1,
          earnings: Number((c.earnings + comm).toFixed(2))
        };
      }
      return c;
    }));

    showToast(`⚡ Simulation Hook: ${randomUser} converted on ${randomProd.title}! +$${comm.toFixed(2)} commission.`, 'success');
  };

  // Filter products
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.vendor.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Recharts Monthly Growth Data
  const chartData = [
    { name: 'Jan', Sales: 1200, Clicks: 4500, Commission: 180 },
    { name: 'Feb', Sales: 1900, Clicks: 6200, Commission: 285 },
    { name: 'Mar', Sales: 2400, Clicks: 8100, Commission: 360 },
    { name: 'Apr', Sales: 3100, Clicks: 9900, Commission: 465 },
    { name: 'May', Sales: 4200, Clicks: 13500, Commission: 630 },
    { name: 'Jun', Sales: 5800, Clicks: 18400, Commission: 870 },
    { name: 'Jul', Sales: Math.round(totalEarnings), Clicks: totalClicks * 3, Commission: Math.round(totalEarnings) },
  ];

  return (
    <div id="affiliate-hub-container" className="flex flex-col gap-6 bg-[#0c0c0d] p-5 md:p-6 rounded-2xl border border-slate-900/80 text-slate-100">
      
      {/* Top Brand Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-orange-600/10 via-amber-600/5 to-transparent p-5 rounded-xl border border-orange-500/10">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="bg-orange-500/20 text-orange-400 text-[10px] font-bold px-2 py-0.5 rounded-full tracking-wider uppercase flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Income Hub
            </span>
            <span className="text-slate-400 text-xs">Community Driven Monetization</span>
          </div>
          <h2 className="text-xl md:text-2xl font-black text-slate-100 tracking-tight">
            Affiliate &amp; Creator Dashboard
          </h2>
          <p className="text-slate-400 text-xs max-w-xl mt-1">
            Empowering the <strong className="text-slate-200">utubechat</strong> ecosystem with high-ticket referral products. Connect live streams, generate custom shortened codes, and cash in as your audience interacts in real-time.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start md:self-center">
          <button
            onClick={triggerInstantSimulation}
            className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-slate-950 font-black px-4 py-2 rounded-lg text-xs transition-all duration-300 shadow-lg shadow-orange-500/10"
          >
            <RefreshCw className="w-3.5 h-3.5 animate-spin-slow" />
            Simulate Click/Sale
          </button>
        </div>
      </div>

      {/* Primary Stats Panel */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-[#121214] p-4 rounded-xl border border-slate-900 flex flex-col justify-between">
          <span className="text-slate-400 text-[11px] font-semibold tracking-wider uppercase flex items-center justify-between">
            Total Earnings
            <DollarSign className="w-4 h-4 text-emerald-500" />
          </span>
          <div className="mt-2">
            <span className="text-2xl font-black text-slate-100 tracking-tight">${totalEarnings.toLocaleString()}</span>
            <span className="text-[10px] text-emerald-500 font-bold block mt-1">
              ▲ +38.5% this month
            </span>
          </div>
        </div>

        <div className="bg-[#121214] p-4 rounded-xl border border-slate-900 flex flex-col justify-between">
          <span className="text-slate-400 text-[11px] font-semibold tracking-wider uppercase flex items-center justify-between">
            Social Link Clicks
            <TrendingUp className="w-4 h-4 text-orange-500" />
          </span>
          <div className="mt-2">
            <span className="text-2xl font-black text-slate-100 tracking-tight">{totalClicks.toLocaleString()}</span>
            <span className="text-[10px] text-orange-400 font-bold block mt-1">
              ▲ Live traffic incoming
            </span>
          </div>
        </div>

        <div className="bg-[#121214] p-4 rounded-xl border border-slate-900 flex flex-col justify-between">
          <span className="text-slate-400 text-[11px] font-semibold tracking-wider uppercase flex items-center justify-between">
            Conversions
            <CheckCircle2 className="w-4 h-4 text-amber-500" />
          </span>
          <div className="mt-2">
            <span className="text-2xl font-black text-slate-100 tracking-tight">{totalConversions}</span>
            <span className="text-[10px] text-slate-400 block mt-1">
              Avg Commission: <strong className="text-slate-200">$34.75</strong>
            </span>
          </div>
        </div>

        <div className="bg-[#121214] p-4 rounded-xl border border-slate-900 flex flex-col justify-between">
          <span className="text-slate-400 text-[11px] font-semibold tracking-wider uppercase flex items-center justify-between">
            Conversion Rate
            <Award className="w-4 h-4 text-purple-400" />
          </span>
          <div className="mt-2">
            <span className="text-2xl font-black text-slate-100 tracking-tight">
              {((totalConversions / totalClicks) * 100).toFixed(2)}%
            </span>
            <span className="text-[10px] text-purple-400 font-semibold block mt-1">
              ★ Top 5% among network
            </span>
          </div>
        </div>
      </div>

      {/* Nav Tabs within Dashboard */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-b border-slate-900 pb-2">
        <div className="flex flex-wrap gap-1.5 bg-[#121214] p-1 rounded-xl self-start">
          <button
            onClick={() => setActiveSubTab('streamer-revenue')}
            className={`px-4 py-1.5 rounded-lg text-xs font-extrabold transition-all duration-300 flex items-center gap-1.5 ${
              activeSubTab === 'streamer-revenue'
                ? 'bg-orange-500/15 text-orange-400 border border-orange-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Radio className={`w-3.5 h-3.5 ${activeSubTab === 'streamer-revenue' ? 'animate-pulse text-orange-400' : ''}`} /> Live Streamer Stats
          </button>

          <button
            onClick={() => setActiveSubTab('analytics')}
            className={`px-4 py-1.5 rounded-lg text-xs font-extrabold transition-all duration-300 flex items-center gap-1.5 ${
              activeSubTab === 'analytics'
                ? 'bg-orange-500/15 text-orange-400 border border-orange-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5" /> Analytics
          </button>
          
          <button
            onClick={() => setActiveSubTab('products')}
            className={`px-4 py-1.5 rounded-lg text-xs font-extrabold transition-all duration-300 flex items-center gap-1.5 ${
              activeSubTab === 'products'
                ? 'bg-orange-500/15 text-orange-400 border border-orange-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" /> High-Ticket Offers
          </button>

          <button
            onClick={() => setActiveSubTab('campaigns')}
            className={`px-4 py-1.5 rounded-lg text-xs font-extrabold transition-all duration-300 flex items-center gap-1.5 ${
              activeSubTab === 'campaigns'
                ? 'bg-orange-500/15 text-orange-400 border border-orange-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Share2 className="w-3.5 h-3.5" /> Live Campaigns
          </button>

          <button
            onClick={() => setActiveSubTab('community')}
            className={`px-4 py-1.5 rounded-lg text-xs font-extrabold transition-all duration-300 flex items-center gap-1.5 ${
              activeSubTab === 'community'
                ? 'bg-orange-500/15 text-orange-400 border border-orange-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Users className="w-3.5 h-3.5" /> Community Tips
          </button>
        </div>

        {activeSubTab === 'products' && (
          <div className="flex items-center gap-2">
            <span className="text-slate-500 text-[11px] font-bold">Category:</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-[#121214] border border-slate-900 text-slate-300 text-xs px-2 py-1 rounded-lg focus:outline-none focus:border-orange-500/50"
            >
              <option value="All">All Categories</option>
              <option value="Lofi & Audio">Lofi &amp; Audio</option>
              <option value="Desk Setups">Desk Setups</option>
              <option value="ASMR & Hardware">ASMR &amp; Hardware</option>
              <option value="SaaS & Courses">SaaS &amp; Courses</option>
            </select>
          </div>
        )}
      </div>

      {/* Tab Panels */}
      {activeSubTab === 'streamer-revenue' ? (
        <StreamerRevenue userTotalEarnings={totalEarnings} onShowToast={showToast} />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* Main Panel Area */}
        <div className="xl:col-span-9 flex flex-col gap-6">
          
          {/* 1. ANALYTICS PANEL */}
          {activeSubTab === 'analytics' && (
            <div className="flex flex-col gap-6">
              {/* Income Progress Area Chart */}
              <div className="bg-[#121214] p-5 rounded-xl border border-slate-900">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-200">Commission Growth History</h3>
                    <p className="text-slate-500 text-[11px]">Calculated based on real-time conversions and community traffic</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1 text-orange-400 text-xs font-semibold">
                      <span className="w-2.5 h-2.5 rounded-full bg-orange-500 block"></span> Click Growth
                    </span>
                    <span className="flex items-center gap-1 text-amber-400 text-xs font-semibold">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400 block"></span> Commissions ($)
                    </span>
                  </div>
                </div>
                
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorCommissions" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#EC8B06" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#EC8B06" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1c1c1f" vertical={false} />
                      <XAxis dataKey="name" stroke="#5f5f69" fontSize={11} tickLine={false} />
                      <YAxis stroke="#5f5f69" fontSize={11} tickLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#121214', borderColor: '#2c2c30', borderRadius: '8px' }}
                        labelStyle={{ color: '#94a3b8', fontWeight: 'bold' }}
                      />
                      <Area type="monotone" dataKey="Commission" stroke="#F2A902" strokeWidth={3} fillOpacity={1} fill="url(#colorCommissions)" name="Commission Earned ($)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Conversion optimization suggestions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[#121214] p-5 rounded-xl border border-slate-900/60 flex flex-col justify-between">
                  <div>
                    <span className="bg-orange-500/20 text-orange-400 text-[10px] font-extrabold px-2 py-0.5 rounded-md">Smart Suggestion</span>
                    <h4 className="text-slate-200 font-bold text-sm mt-2">Map "Sony XM5 Headphones" to Lofi Chat</h4>
                    <p className="text-slate-400 text-xs mt-1.5 leading-relaxed">
                      Lofi music feeds have a highly passive but audiophile audience. Pinned coupon codes in lofi rooms have a proven <span className="text-emerald-400 font-bold">4.2% higher conversion rate</span> than other channels.
                    </p>
                  </div>
                  <button 
                    onClick={() => {
                      setActiveSubTab('products');
                      setSelectedCategory('Lofi & Audio');
                    }}
                    className="mt-4 text-xs font-bold text-orange-400 hover:text-orange-300 flex items-center gap-1"
                  >
                    View Lofi Offers <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="bg-[#121214] p-5 rounded-xl border border-slate-900/60 flex flex-col justify-between">
                  <div>
                    <span className="bg-amber-500/20 text-amber-400 text-[10px] font-extrabold px-2 py-0.5 rounded-md">Audience Insight</span>
                    <h4 className="text-slate-200 font-bold text-sm mt-2">ASMR Mechanical Keyboards Spike</h4>
                    <p className="text-slate-400 text-xs mt-1.5 leading-relaxed">
                      Coding &amp; ASMR viewers actively query the host's switch setup. By copying the custom Keychron Q1 shortlink into the chat bar, you convert conversational intent into passive income immediately.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setActiveSubTab('products');
                      setSelectedCategory('ASMR & Hardware');
                    }}
                    className="mt-4 text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1"
                  >
                    View ASMR Offers <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 2. OFFERS PANEL */}
          {activeSubTab === 'products' && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3 bg-[#121214] border border-slate-900 p-3 rounded-xl">
                <Search className="w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search products, software tools, or vendor brands..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent text-slate-200 text-xs w-full focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredProducts.map(prod => (
                  <div key={prod.id} className="bg-[#121214] rounded-xl border border-slate-900 p-4 flex flex-col justify-between hover:border-slate-800 transition-all duration-300">
                    <div className="flex gap-4">
                      <img 
                        src={prod.image} 
                        alt={prod.title} 
                        className="w-16 h-16 rounded-lg object-cover border border-slate-800"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex-1">
                        <span className="text-[10px] bg-slate-800 text-slate-300 font-extrabold px-2 py-0.5 rounded">
                          {prod.category}
                        </span>
                        <h4 className="text-sm font-bold text-slate-100 mt-1">{prod.title}</h4>
                        <span className="text-[11px] text-slate-500">By {prod.vendor}</span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-400 mt-2.5 leading-relaxed line-clamp-2">
                      {prod.description}
                    </p>

                    <div className="grid grid-cols-3 gap-2 bg-[#09090b] p-2.5 rounded-lg mt-3 border border-slate-900/60">
                      <div>
                        <span className="text-[9px] text-slate-500 uppercase block">Product Price</span>
                        <span className="text-xs font-bold text-slate-200">${prod.price}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-500 uppercase block">Commission</span>
                        <span className="text-xs font-bold text-emerald-400">{prod.commissionRate}%</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-500 uppercase block">Est. Payout</span>
                        <span className="text-xs font-black text-amber-400">${prod.potentialEarnings}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 mt-4 pt-1">
                      <button
                        onClick={() => handleCopyLink(prod.id)}
                        className="flex-1 bg-[#1c1c20] hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-bold py-1.5 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all duration-200"
                      >
                        {copiedId === prod.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Link className="w-3.5 h-3.5 text-orange-400" />
                            Shortlink
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => {
                          setNewCampProduct(prod.id);
                          setNewCampTitle(`${prod.title.split(' ')[0]} Social Campaign`);
                          setIsCreatingCampaign(true);
                          setActiveSubTab('campaigns');
                        }}
                        className="bg-orange-500/25 hover:bg-orange-500 text-orange-400 hover:text-slate-950 text-xs font-bold py-1.5 px-3 rounded-lg transition-all duration-200 flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Campaign
                      </button>
                    </div>
                  </div>
                ))}

                {filteredProducts.length === 0 && (
                  <div className="col-span-2 text-center py-12 text-slate-500 text-xs">
                    No affiliate offers match your search query.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 3. CAMPAIGNS PANEL */}
          {activeSubTab === 'campaigns' && (
            <div className="flex flex-col gap-5">
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-200">Active Social Campaigns</h3>
                  <p className="text-slate-500 text-[11px]">Links active on video streams and in short clips descriptions</p>
                </div>

                <button
                  onClick={() => setIsCreatingCampaign(!isCreatingCampaign)}
                  className="bg-orange-500 hover:bg-orange-600 text-slate-950 font-black px-4 py-1.5 rounded-lg text-xs transition-all duration-300 flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  {isCreatingCampaign ? 'Collapse Form' : 'New Campaign'}
                </button>
              </div>

              {/* Form to create new campaign */}
              {isCreatingCampaign && (
                <form onSubmit={handleCreateCampaignSubmit} className="bg-[#121214] border border-orange-500/10 p-5 rounded-xl flex flex-col gap-4">
                  <div className="flex items-center gap-2 border-b border-slate-900 pb-2">
                    <Sparkle className="w-4 h-4 text-orange-400 animate-pulse" />
                    <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Social Campaign Builder</h4>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-slate-400 font-bold uppercase">Campaign Title</label>
                      <input
                        type="text"
                        placeholder="e.g. Cozy Lofi Coding Equipment Setup"
                        value={newCampTitle}
                        onChange={(e) => setNewCampTitle(e.target.value)}
                        className="bg-[#09090b] border border-slate-900 text-slate-200 text-xs p-2.5 rounded-lg focus:outline-none focus:border-orange-500/40"
                        required
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-slate-400 font-bold uppercase">Target Affiliate Product</label>
                      <select
                        value={newCampProduct}
                        onChange={(e) => setNewCampProduct(e.target.value)}
                        className="bg-[#09090b] border border-slate-900 text-slate-200 text-xs p-2.5 rounded-lg focus:outline-none focus:border-orange-500/40"
                      >
                        {products.map(p => (
                          <option key={p.id} value={p.id}>{p.title} (${p.price} | {p.commissionRate}% comm)</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-slate-400 font-bold uppercase">Link to Live Video / Short Room</label>
                      <select
                        value={newCampVideo}
                        onChange={(e) => setNewCampVideo(e.target.value)}
                        className="bg-[#09090b] border border-slate-900 text-slate-200 text-xs p-2.5 rounded-lg focus:outline-none focus:border-orange-500/40"
                      >
                        {rooms.map(r => (
                          <option key={r.id} value={r.id}>{r.title} ({r.type})</option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-slate-400 font-bold uppercase">Short Link Preview</label>
                      <div className="bg-[#09090b] border border-slate-900 text-slate-400 text-xs p-2.5 rounded-lg select-all">
                        utube.media/go/{newCampProduct}?ref=partner
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase">Custom Social Callout (Promo Caption)</label>
                    <textarea
                      placeholder="Write a highly personal caption recommendation that will convert. Example: I upgraded my stream backdrop with these neon panels. Syncs perfectly with background frequencies! Use my link for a special discount."
                      value={newCampPromo}
                      onChange={(e) => setNewCampPromo(e.target.value)}
                      className="bg-[#09090b] border border-slate-900 text-slate-200 text-xs p-2.5 rounded-lg h-20 resize-none focus:outline-none focus:border-orange-500/40"
                      required
                    />
                  </div>

                  <div className="flex justify-end gap-2.5 mt-2">
                    <button
                      type="button"
                      onClick={() => setIsCreatingCampaign(false)}
                      className="px-4 py-2 bg-transparent text-slate-400 text-xs font-bold hover:text-slate-200"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 font-black px-5 py-2 rounded-lg text-xs hover:from-orange-600 transition-all"
                    >
                      Deploy Campaign Link
                    </button>
                  </div>
                </form>
              )}

              {/* Campaigns Grid */}
              <div className="flex flex-col gap-4">
                {campaigns.map(camp => (
                  <div key={camp.id} className="bg-[#121214] p-4 rounded-xl border border-slate-900 flex flex-col md:flex-row justify-between gap-4">
                    <div className="flex-1 flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                        <h4 className="text-sm font-black text-slate-200">{camp.title}</h4>
                        <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded font-extrabold uppercase tracking-wide">
                          {camp.status}
                        </span>
                      </div>
                      
                      <p className="text-[11px] text-slate-400">
                        Product: <strong className="text-slate-300">{camp.productTitle}</strong>
                      </p>

                      <p className="text-xs text-slate-400 bg-[#09090b] p-3 rounded-lg border border-slate-900 mt-2 italic leading-relaxed">
                        "{camp.customPromoText}"
                      </p>

                      <div className="flex items-center gap-1.5 text-[10px] text-slate-500 mt-2">
                        <span>Created: {camp.dateCreated}</span>
                        <span>•</span>
                        <span className="text-orange-400 flex items-center gap-0.5 font-bold">
                          utube.media/go/{camp.productId}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 md:flex md:flex-col md:items-end justify-between gap-3 bg-[#09090b] md:bg-transparent p-3 md:p-0 rounded-lg">
                      <div className="text-center md:text-right">
                        <span className="text-[9px] text-slate-500 uppercase block">Hits</span>
                        <span className="text-sm font-extrabold text-slate-100">{camp.clicks}</span>
                      </div>

                      <div className="text-center md:text-right">
                        <span className="text-[9px] text-slate-500 uppercase block">Sales</span>
                        <span className="text-sm font-extrabold text-slate-100">{camp.conversions}</span>
                      </div>

                      <div className="text-center md:text-right">
                        <span className="text-[9px] text-slate-500 uppercase block">Payout</span>
                        <span className="text-sm font-black text-emerald-400">${camp.earnings.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. COMMUNITY PANEL */}
          {activeSubTab === 'community' && (
            <div className="flex flex-col gap-5">
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-200">Community Social Strategy Board</h3>
                  <p className="text-slate-500 text-[11px]">Marketers exchanging copy-templates, script tricks, and placement guidelines</p>
                </div>

                <button
                  onClick={() => setIsSharingStrategy(!isSharingStrategy)}
                  className="bg-orange-500 hover:bg-orange-600 text-slate-950 font-black px-4 py-1.5 rounded-lg text-xs transition-all duration-300 flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  {isSharingStrategy ? 'Collapse Form' : 'Share Strategy'}
                </button>
              </div>

              {/* Form to submit community strategies */}
              {isSharingStrategy && (
                <form onSubmit={handleCreateStrategySubmit} className="bg-[#121214] border border-orange-500/10 p-5 rounded-xl flex flex-col gap-4">
                  <div className="flex items-center gap-2 border-b border-slate-900 pb-2">
                    <Sparkles className="w-4 h-4 text-orange-400" />
                    <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Share an Income Strategy</h4>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-slate-400 font-bold uppercase">Strategy Topic / Title</label>
                      <input
                        type="text"
                        placeholder="e.g. Pinning Amazon vs custom links in ASMR"
                        value={newStratTitle}
                        onChange={(e) => setNewStratTitle(e.target.value)}
                        className="bg-[#09090b] border border-slate-900 text-slate-200 text-xs p-2.5 rounded-lg focus:outline-none focus:border-orange-500/40"
                        required
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-slate-400 font-bold uppercase">Offer Category</label>
                      <select
                        value={newStratTag}
                        onChange={(e) => setNewStratTag(e.target.value)}
                        className="bg-[#09090b] border border-slate-900 text-slate-200 text-xs p-2.5 rounded-lg focus:outline-none focus:border-orange-500/40"
                      >
                        <option value="ASMR & Hardware">ASMR &amp; Hardware</option>
                        <option value="Desk Setups">Desk Setups</option>
                        <option value="Lofi & Audio">Lofi &amp; Audio</option>
                        <option value="SaaS & Courses">SaaS &amp; Courses</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase">Tips &amp; Placement Instructions</label>
                    <textarea
                      placeholder="Explain your copywriting hook, placement timestamp, or conversational trick that successfully converts passive chat viewers into paying affiliates."
                      value={newStratContent}
                      onChange={(e) => setNewStratContent(e.target.value)}
                      className="bg-[#09090b] border border-slate-900 text-slate-200 text-xs p-2.5 rounded-lg h-24 resize-none focus:outline-none focus:border-orange-500/40"
                      required
                    />
                  </div>

                  <div className="flex justify-end gap-2.5 mt-2">
                    <button
                      type="button"
                      onClick={() => setIsSharingStrategy(false)}
                      className="px-4 py-2 bg-transparent text-slate-400 text-xs font-bold hover:text-slate-200"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 font-black px-5 py-2 rounded-lg text-xs hover:from-orange-600 transition-all"
                    >
                      Publish Strategy Tip
                    </button>
                  </div>
                </form>
              )}

              <div className="flex flex-col gap-4">
                {strategies.map(strat => (
                  <div key={strat.id} className="bg-[#121214] p-5 rounded-xl border border-slate-900 hover:border-slate-800 transition-all duration-300">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-sm">
                          {strat.author.avatar}
                        </span>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-extrabold text-slate-200">{strat.author.name}</span>
                            <span className="bg-orange-500/10 text-orange-400 text-[9px] px-1 rounded border border-orange-500/20 font-bold">
                              Lvl {strat.author.level}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-500">Shared in {strat.tag}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleVoteStrategy(strat.id)}
                        className={`flex items-center gap-1 px-3 py-1 rounded-lg text-[11px] font-bold transition-all duration-200 border ${
                          strat.hasVoted
                            ? 'bg-orange-500/20 border-orange-500/30 text-orange-400'
                            : 'bg-[#1c1c20] border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                        }`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span>{strat.votes} Upvotes</span>
                      </button>
                    </div>

                    <h4 className="text-sm font-bold text-slate-100 mt-3">{strat.title}</h4>
                    <p className="text-xs text-slate-400 leading-relaxed mt-2 p-3 bg-[#09090b] border border-slate-900/60 rounded-lg">
                      {strat.content}
                    </p>

                    <div className="flex items-center gap-3 text-[10px] text-slate-500 mt-3 pt-1">
                      <span className="flex items-center gap-1">
                        <MessageSquare className="w-3 h-3" /> {strat.replies} Replies
                      </span>
                      <span>•</span>
                      <button className="hover:text-slate-300 font-semibold">Join Discussion</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Live Feed Column */}
        <div className="xl:col-span-3 flex flex-col gap-4">
          <div className="bg-[#121214] p-4 rounded-xl border border-slate-900 h-full flex flex-col">
            <div className="flex items-center gap-1.5 border-b border-slate-900 pb-3 mb-3">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-pulse"></span>
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-200">Live Commission Feed</h3>
            </div>

            <div className="flex flex-col gap-3 flex-1 overflow-y-auto max-h-[460px] pr-1">
              {liveFeed.map(feed => (
                <div key={feed.id} className="bg-[#09090b] border border-slate-900/60 p-3 rounded-lg flex flex-col gap-1.5 transition-all duration-500 animate-fadeIn">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-extrabold text-slate-300">{feed.user}</span>
                    <span className="text-slate-500">{feed.time}</span>
                  </div>

                  <p className="text-[11px] text-slate-400">
                    {feed.action === 'converted' ? 'Referral checkout' : 'Clicked link for'}:{' '}
                    <strong className="text-slate-200">{feed.product}</strong>
                  </p>

                  {feed.commission && (
                    <div className="flex items-center justify-between bg-emerald-500/10 border border-emerald-500/10 px-2.5 py-1 rounded-md">
                      <span className="text-[9px] text-emerald-400 font-bold uppercase tracking-wider">Commission Earned</span>
                      <span className="text-xs font-black text-emerald-400">{feed.commission}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="bg-[#09090b] border border-slate-900 p-2.5 rounded-lg text-center mt-3 text-[10px] text-slate-500 leading-relaxed">
              Traffic automatically updates as users click and transact on custom codes.
            </div>
          </div>
        </div>

      </div>
      )}

    </div>
  );
};
