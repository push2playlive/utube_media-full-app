import { create } from 'zustand';
import { 
  CodeSnippet, 
  ChatMessage, 
  TrendingAuthor, 
  CreatorStats, 
  SnippetCategory, 
  ToastMessage,
  BlueprintFile,
  CodeBlueprint,
  BLUEPRINT_JSON_SCHEMA
} from './types';

// Pre-seeded high-performance, real-world snippets
const INITIAL_SNIPPETS: CodeSnippet[] = [
  {
    id: 'snip-1',
    title: 'Sliding Window Rate Limiter',
    description: 'A thread-safe, high-frequency rate limiting implementation using a sliding log algorithm with automatic token expiry.',
    language: 'typescript',
    category: 'web',
    difficulty: 'Advanced',
    upvotes: 142,
    views: 1850,
    copies: 641,
    author: {
      name: 'Sarah Connor',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
      verified: true
    },
    performance: {
      complexity: 'O(1) memory, O(K) lookup',
      sizeBytes: 1240,
      speedMs: 1.2
    },
    code: `class SlidingWindowLimiter {
  private windowSizeMs: number;
  private maxRequests: number;
  private clientLogs: Map<string, number[]>;

  constructor(windowSizeMs: number = 60000, maxRequests: number = 100) {
    this.windowSizeMs = windowSizeMs;
    this.maxRequests = maxRequests;
    this.clientLogs = new Map();
  }

  public isAllowed(clientId: string): boolean {
    const now = Date.now();
    const threshold = now - this.windowSizeMs;

    if (!this.clientLogs.has(clientId)) {
      this.clientLogs.set(clientId, [now]);
      return true;
    }

    const logs = this.clientLogs.get(clientId)!;
    // Filter out expired timestamps
    const validLogs = logs.filter(timestamp => timestamp > threshold);
    
    if (validLogs.length < this.maxRequests) {
      validLogs.push(now);
      this.clientLogs.set(clientId, validLogs);
      return true;
    }

    this.clientLogs.set(clientId, validLogs);
    return false; // Rate limit exceeded!
  }
}`,
    tags: ['rate-limiter', 'middleware', 'redis', 'security'],
    date: '2026-06-28',
    comments: [
      {
        id: 'c-1',
        author: 'John Doe',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
        text: 'This is exceptionally clean. Would this scale on serverless functions if we swapped Map with Redis?',
        timestamp: '2 hours ago',
        likes: 12
      },
      {
        id: 'c-2',
        author: 'Sarah Connor',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
        text: 'Yes! Just use a Redis sorted set (ZADD/ZREMRANGEBYSCORE) for the timestamps.',
        timestamp: '1 hour ago',
        likes: 24
      }
    ]
  },
  {
    id: 'snip-2',
    title: 'Cycle-Aware Deep Merge Helper',
    description: 'A deep-merge utility for complex JS objects that tracks circular dependencies and resolves cycles without hitting maximum call-stack errors.',
    language: 'javascript',
    category: 'algorithms',
    difficulty: 'Advanced',
    upvotes: 98,
    views: 1220,
    copies: 382,
    author: {
      name: 'Alex Vance',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
      verified: true
    },
    performance: {
      complexity: 'O(N) where N is number of keys',
      sizeBytes: 980,
      speedMs: 0.8
    },
    code: `function deepMergeWithCycles(target, source, visited = new Map()) {
  if (target === source) return target;
  if (typeof target !== 'object' || target === null) return source;
  if (typeof source !== 'object' || source === null) return source;

  if (visited.has(source)) {
    return visited.get(source); // Circular ref resolved!
  }

  const output = Array.isArray(target) ? [...target] : { ...target };
  visited.set(source, output);

  for (const key of Object.keys(source)) {
    if (source[key] instanceof Object && target[key] instanceof Object) {
      output[key] = deepMergeWithCycles(target[key], source[key], visited);
    } else {
      output[key] = source[key];
    }
  }

  return output;
}`,
    tags: ['utility', 'deepmerge', 'cycles', 'recursion'],
    date: '2026-06-30',
    comments: [
      {
        id: 'c-3',
        author: 'Linus T.',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80',
        text: 'Robust cycle detection. Tested with heavy nested circular objects, works beautifully.',
        timestamp: '1 day ago',
        likes: 18
      }
    ]
  },
  {
    id: 'snip-3',
    title: 'Fast Concurrent Web Scraper Pool',
    description: 'An elegant async worker queue in Python with thread-safe request counters and customizable speed delays for polite scraping.',
    language: 'python',
    category: 'scripting',
    difficulty: 'Intermediate',
    upvotes: 85,
    views: 940,
    copies: 422,
    author: {
      name: 'Devin Zhao',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80',
      verified: false
    },
    performance: {
      complexity: 'O(C) concurrent execution',
      sizeBytes: 810,
      speedMs: 142
    },
    code: `import asyncio
import aiohttp
from typing import List, Callable

class PoliteScraperPool:
    def __init__(self, urls: List[str], max_concurrency: int = 5, delay: float = 0.5):
        self.urls = urls
        self.semaphore = asyncio.Semaphore(max_concurrency)
        self.delay = delay
        self.results = []

    async def fetch_url(self, session: aiohttp.ClientSession, url: str, callback: Callable):
        async with self.semaphore:
            print(f"[SCRAPER] Fetching: {url}")
            async with session.get(url) as response:
                content = await response.text()
                parsed = callback(url, content)
                self.results.append(parsed)
                await asyncio.sleep(self.delay) # Politeness delay

    async def run(self, callback: Callable):
        async with aiohttp.ClientSession() as session:
            tasks = [self.fetch_url(session, url, callback) for url in self.urls]
            await asyncio.gather(*tasks)
            return self.results`,
    tags: ['asyncio', 'scraping', 'http', 'concurrency'],
    date: '2026-07-01',
    comments: []
  },
  {
    id: 'snip-4',
    title: '3D Cyberpunk Glass Card Effect',
    description: 'High-performance interactive CSS & HTML5 code snippet generating 3D responsive cards with floating light-leaks on cursor hover.',
    language: 'css',
    category: 'web',
    difficulty: 'Beginner',
    upvotes: 210,
    views: 2900,
    copies: 1104,
    author: {
      name: 'Clara Oswald',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      verified: true
    },
    performance: {
      complexity: 'GPU-accelerated layers',
      sizeBytes: 650,
      speedMs: 0.1
    },
    code: `.cyber-card {
  position: relative;
  background: rgba(5, 5, 5, 0.75);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(244, 63, 94, 0.2); /* neon-rose outline */
  border-radius: 16px;
  overflow: hidden;
  transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  transform-style: preserve-3d;
}

.cyber-card:hover {
  transform: translateY(-8px) rotateX(4deg) rotateY(-4deg);
  border-color: rgba(6, 182, 212, 0.6); /* neon-cyan glow */
  box-shadow: 0 10px 30px -10px rgba(6, 182, 212, 0.4);
}

.cyber-card::after {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background: radial-gradient(800px circle at var(--x, 0px) var(--y, 0px), rgba(255,255,255,0.06), transparent 40%);
  z-index: 1;
  pointer-events: none;
}`,
    tags: ['3d-transform', 'glassmorphism', 'neon', 'cyberpunk'],
    date: '2026-06-25',
    comments: [
      {
        id: 'c-4',
        author: 'Nico S.',
        avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&q=80',
        text: 'This is gorgeous. Added it to my personal portfolio and users are loving the floating neon glare.',
        timestamp: '3 days ago',
        likes: 31
      }
    ]
  },
  {
    id: 'snip-5',
    title: 'Atomic Compare-And-Swap spinlock',
    description: 'A low-overhead lock-free spinlock implementation in Rust designed for extreme high-frequency parallel scheduling on multi-core systems.',
    language: 'rust',
    category: 'algorithms',
    difficulty: 'Advanced',
    upvotes: 154,
    views: 1400,
    copies: 512,
    author: {
      name: 'Linus T.',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80',
      verified: true
    },
    performance: {
      complexity: 'O(1) acquiring loop',
      sizeBytes: 1100,
      speedMs: 0.3
    },
    code: `use std::sync::atomic::{AtomicBool, Ordering};

pub struct Spinlock {
    locked: AtomicBool,
}

impl Spinlock {
    pub const fn new() -> Self {
        Spinlock {
            locked: AtomicBool::new(false),
        }
    }

    pub fn lock(&self) {
        // Spin until we successfully CAS the lock state
        while self.locked.compare_exchange_weak(
            false,
            true,
            Ordering::Acquire,
            Ordering::Relaxed
        ).is_err() {
            std::hint::spin_loop(); // polite hardware spin back-off
        }
    }

    pub fn unlock(&self) {
        self.locked.store(false, Ordering::Release);
    }
}`,
    tags: ['spinlock', 'concurrency', 'atomic', 'low-level'],
    date: '2026-06-29',
    comments: []
  }
];

const INITIAL_CHATS: ChatMessage[] = [
  {
    id: 'ch-1',
    sender: 'DevXavier',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
    message: 'Who has a clean solution for JWT invalidation without a heavy stateful server DB?',
    timestamp: '10:42 AM',
    role: 'developer',
    languageBadge: 'TypeScript'
  },
  {
    id: 'ch-2',
    sender: 'Sarah Connor',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
    message: 'Check out the Sliding Window Rate Limiter snippet! You can adapt it into an ephemeral token blacklist using Redis cluster.',
    timestamp: '10:44 AM',
    role: 'creator',
    languageBadge: 'TypeScript'
  },
  {
    id: 'ch-3',
    sender: 'Rustacean88',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    message: 'Hey, I just published an atomic spinlock in Rust. Absolute zero memory overhead.',
    timestamp: '10:45 AM',
    role: 'developer',
    languageBadge: 'Rust'
  },
  {
    id: 'ch-4',
    sender: 'SysAdminMaster',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80',
    message: 'Nice spinlock! That back-off hint works wonders on high-thread machines.',
    timestamp: '10:47 AM',
    role: 'moderator',
    languageBadge: 'Go'
  }
];

const TRENDING_AUTHORS: TrendingAuthor[] = [
  {
    name: 'Sarah Connor',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
    snippetsCount: 42,
    totalStars: 1540,
    rank: 1,
    isLive: true
  },
  {
    name: 'Linus T.',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80',
    snippetsCount: 89,
    totalStars: 1320,
    rank: 2,
    isLive: false
  },
  {
    name: 'Clara Oswald',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    snippetsCount: 27,
    totalStars: 980,
    rank: 3,
    isLive: true
  },
  {
    name: 'Alex Vance',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    snippetsCount: 15,
    totalStars: 520,
    rank: 4,
    isLive: false
  }
];

const INITIAL_BLUEPRINTS: CodeBlueprint[] = [
  {
    id: 'bp-1',
    title: 'Sliding Window Rate Limiter Blueprint',
    description: 'Cohesive three-file server-client rate limiting system with visual reactive metrics dashboard, custom API server, and sliding-window middleware.',
    entryPoint: 'src/middleware/rateLimit.ts',
    language: 'typescript',
    dependencies: {
      "express": "^4.18.2",
      "typescript": "^5.0.4",
      "lucide-react": "^0.244.0"
    },
    files: [
      {
        path: 'src/middleware/rateLimit.ts',
        language: 'typescript',
        content: `export class SlidingWindowLimiter {
  private windowSizeMs: number;
  private maxRequests: number;
  private clientLogs: Map<string, number[]>;

  constructor(windowSizeMs: number = 60000, maxRequests: number = 100) {
    this.windowSizeMs = windowSizeMs;
    this.maxRequests = maxRequests;
    this.clientLogs = new Map();
  }

  public isAllowed(clientId: string): boolean {
    const now = Date.now();
    const threshold = now - this.windowSizeMs;

    if (!this.clientLogs.has(clientId)) {
      this.clientLogs.set(clientId, [now]);
      return true;
    }

    const logs = this.clientLogs.get(clientId)!;
    const validLogs = logs.filter(timestamp => timestamp > threshold);
    
    if (validLogs.length < this.maxRequests) {
      validLogs.push(now);
      this.clientLogs.set(clientId, validLogs);
      return true;
    }

    this.clientLogs.set(clientId, validLogs);
    return false;
  }
}`
      },
      {
        path: 'src/server.ts',
        language: 'typescript',
        content: `import express from 'express';
import { SlidingWindowLimiter } from './middleware/rateLimit';

const app = express();
const limiter = new SlidingWindowLimiter(10000, 5); // 5 requests per 10s

app.get('/api/resource', (req, res) => {
  const ip = req.ip || 'anonymous';
  if (limiter.isAllowed(ip)) {
    res.json({ success: true, message: "Welcome to snippets.live microservices!" });
  } else {
    res.status(429).json({ success: false, error: "Too Many Requests - Rate Limit Breach" });
  }
});

app.listen(3000, () => console.log('Mock microservice listening on port 3000'));`
      },
      {
        path: 'src/App.tsx',
        language: 'typescript',
        content: `import React, { useState } from 'react';
import { Flame, Activity } from 'lucide-react';

export default function App() {
  const [requests, setRequests] = useState<string[]>([]);
  
  const triggerRequest = async () => {
    const timestamp = new Date().toLocaleTimeString();
    setRequests(prev => [\`[\${timestamp}] Sent request to /api/resource\`, ...prev]);
  };

  return (
    <div className="p-6 bg-[#030303] text-slate-300 rounded-xl border border-slate-900">
      <h1 className="text-lg font-bold flex items-center gap-2 text-white">
        <Activity className="text-cyan-400" />
        Rate Limiter Live Monitor
      </h1>
      <button onClick={triggerRequest} className="mt-4 px-3 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-black font-semibold rounded-lg text-xs">
        Trigger Rate Limit Event
      </button>
      <div className="mt-4 font-mono text-xs bg-black/60 p-3 rounded-lg border border-slate-950 max-h-36 overflow-y-auto">
        {requests.map((r, i) => <div key={i}>{r}</div>)}
      </div>
    </div>
  );
}`
      }
    ],
    author: {
      name: 'Sarah Connor',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
      verified: true
    },
    tags: ['rate-limiting', 'microservice', 'express', 'concurrency'],
    date: '2026-06-28'
  },
  {
    id: 'bp-2',
    title: 'Cycle-Aware Deep Merge Blueprint',
    description: 'Safely and deep-merges heavily cyclic and circular nested JSON object structures without blowing up call stacks.',
    entryPoint: 'src/index.ts',
    language: 'javascript',
    dependencies: {
      "jest": "^29.5.0"
    },
    files: [
      {
        path: 'src/index.ts',
        language: 'javascript',
        content: `export function deepMergeWithCycles(target, source, visited = new Map()) {
  if (target === source) return target;
  if (typeof target !== 'object' || target === null) return source;
  if (typeof source !== 'object' || source === null) return source;

  if (visited.has(source)) {
    return visited.get(source);
  }

  const output = Array.isArray(target) ? [...target] : { ...target };
  visited.set(source, output);

  for (const key of Object.keys(source)) {
    if (source[key] instanceof Object && target[key] instanceof Object) {
      output[key] = deepMergeWithCycles(target[key], source[key], visited);
    } else {
      output[key] = source[key];
    }
  }

  return output;
}`
      },
      {
        path: 'src/test.ts',
        language: 'javascript',
        content: `import { deepMergeWithCycles } from './index';

const objA = { name: "Cycle_A" };
const objB = { name: "Cycle_B" };
objA.friend = objB;
objB.friend = objA;

const merged = deepMergeWithCycles(objA, { extra: "data" });
console.log("Merge completed successfully!");
console.log("Cycles resolved without recursion limit error:", merged.friend.friend.name);`
      }
    ],
    author: {
      name: 'Alex Vance',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
      verified: true
    },
    tags: ['algorithm', 'cycles', 'json', 'recursion'],
    date: '2026-06-30'
  }
];

interface SnippetStore {
  snippets: CodeSnippet[];
  blueprints: CodeBlueprint[];
  favorites: string[]; // Set of snippet IDs
  chats: ChatMessage[];
  searchQuery: string;
  selectedCategory: SnippetCategory | 'all';
  selectedLanguage: string | 'all';
  activeSnippetId: string | null;
  activeBlueprintId: string | null;
  activeBlueprintFileIndex: number;
  activeTab: 'workspace' | 'playground' | 'creator';
  playgroundCode: string;
  playgroundLanguage: string;
  terminalOutput: string[];
  isRunningCode: boolean;
  isAnalyzing: boolean;
  isRefactoring: boolean;
  aiAnalysis: string | null;
  aiRefactoring: string | null;
  creatorStats: CreatorStats;
  toasts: ToastMessage[];
  authors: TrendingAuthor[];
  
  // Actions
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: SnippetCategory | 'all') => void;
  setSelectedLanguage: (lang: string | 'all') => void;
  setActiveSnippetId: (id: string | null) => void;
  setActiveBlueprintId: (id: string | null) => void;
  setActiveBlueprintFileIndex: (index: number) => void;
  addBlueprint: (blueprint: Omit<CodeBlueprint, 'id' | 'date'>) => void;
  updateBlueprintFileContent: (path: string, newContent: string) => void;
  setActiveTab: (tab: 'workspace' | 'playground' | 'creator') => void;

  setPlaygroundCode: (code: string) => void;
  setPlaygroundLanguage: (lang: string) => void;
  addSnippet: (snippet: Omit<CodeSnippet, 'id' | 'upvotes' | 'views' | 'copies' | 'comments' | 'date'>) => void;
  upvoteSnippet: (id: string) => void;
  incrementCopyCount: (id: string) => void;
  addComment: (snippetId: string, text: string) => void;
  sendChatMessage: (message: string, username?: string, badge?: string) => void;
  runCodeSimulated: () => void;
  clearTerminal: () => void;
  addToast: (message: string, type?: 'success' | 'info' | 'warning' | 'copy') => void;
  dismissToast: (id: string) => void;
  toggleFavorite: (id: string) => void;
  setAIResult: (type: 'analysis' | 'refactoring', text: string | null) => void;
  setLoadingState: (type: 'analysis' | 'refactoring', val: boolean) => void;
}

export const useSnippetStore = create<SnippetStore>((set) => {
  // Load cached favorites from localStorage if present
  const savedFavs = typeof window !== 'undefined' ? localStorage.getItem('snippets_favs') : null;
  const initialFavs = savedFavs ? JSON.parse(savedFavs) : ['snip-1', 'snip-4'];

  return {
    snippets: INITIAL_SNIPPETS,
    blueprints: INITIAL_BLUEPRINTS,
    activeBlueprintId: 'bp-1',
    activeBlueprintFileIndex: 0,
    favorites: initialFavs,
    chats: INITIAL_CHATS,
    searchQuery: '',
    selectedCategory: 'all',
    selectedLanguage: 'all',
    activeSnippetId: 'snip-1',
    activeTab: 'workspace',
    playgroundCode: INITIAL_SNIPPETS[0].code,
    playgroundLanguage: INITIAL_SNIPPETS[0].language,
    terminalOutput: [
      '[SYSTEM] Snippet terminal initialized.',
      '[SYSTEM] Ready to execute sandbox triggers.'
    ],
    isRunningCode: false,
    isAnalyzing: false,
    isRefactoring: false,
    aiAnalysis: null,
    aiRefactoring: null,
    authors: TRENDING_AUTHORS,
    toasts: [],
    creatorStats: {
      totalViews: 8350,
      totalStars: 412,
      totalCopies: 1650,
      activeCampaigns: 2,
      monthlyEarnings: 240.50,
      treeSize: 18
    },

    setSearchQuery: (query) => set({ searchQuery: query }),
    setSelectedCategory: (cat) => set({ selectedCategory: cat }),
    setSelectedLanguage: (lang) => set({ selectedLanguage: lang }),
    
    setActiveSnippetId: (id) => set((state) => {
      const selected = state.snippets.find(s => s.id === id);
      return {
        activeSnippetId: id,
        activeBlueprintId: null,
        playgroundCode: selected ? selected.code : state.playgroundCode,
        playgroundLanguage: selected ? selected.language : state.playgroundLanguage,
        aiAnalysis: null,
        aiRefactoring: null
      };
    }),

    setActiveBlueprintId: (id) => set((state) => {
      const bp = state.blueprints.find(b => b.id === id);
      if (bp) {
        return {
          activeBlueprintId: id,
          activeSnippetId: null,
          activeBlueprintFileIndex: 0,
          playgroundCode: bp.files[0]?.content || '',
          playgroundLanguage: bp.files[0]?.language || 'typescript',
          aiAnalysis: null,
          aiRefactoring: null
        };
      }
      return { activeBlueprintId: id };
    }),

    setActiveBlueprintFileIndex: (index) => set((state) => {
      const bp = state.blueprints.find(b => b.id === state.activeBlueprintId);
      if (bp && bp.files[index]) {
        return {
          activeBlueprintFileIndex: index,
          playgroundCode: bp.files[index].content,
          playgroundLanguage: bp.files[index].language
        };
      }
      return { activeBlueprintFileIndex: index };
    }),

    addBlueprint: (newBlueprint) => set((state) => {
      const id = `bp-${Date.now()}`;
      const blueprint: CodeBlueprint = {
        ...newBlueprint,
        id,
        date: new Date().toISOString().split('T')[0]
      };
      return {
        blueprints: [blueprint, ...state.blueprints],
        activeBlueprintId: id,
        activeBlueprintFileIndex: 0,
        playgroundCode: blueprint.files[0]?.content || '',
        playgroundLanguage: blueprint.files[0]?.language || 'typescript'
      };
    }),

    updateBlueprintFileContent: (path, newContent) => set((state) => {
      const updatedBlueprints = state.blueprints.map(bp => {
        if (bp.id === state.activeBlueprintId) {
          const updatedFiles = bp.files.map(f => {
            if (f.path === path) {
              return { ...f, content: newContent };
            }
            return f;
          });
          return { ...bp, files: updatedFiles };
        }
        return bp;
      });
      const currentBp = updatedBlueprints.find(bp => bp.id === state.activeBlueprintId);
      const currentFile = currentBp?.files[state.activeBlueprintFileIndex];
      return { 
        blueprints: updatedBlueprints,
        playgroundCode: currentFile && currentFile.path === path ? newContent : state.playgroundCode
      };
    }),
    
    setActiveTab: (tab) => set({ activeTab: tab }),
    setPlaygroundCode: (code) => set((state) => {
      if (state.activeBlueprintId) {
        const updatedBlueprints = state.blueprints.map(bp => {
          if (bp.id === state.activeBlueprintId) {
            const updatedFiles = bp.files.map((f, idx) => {
              if (idx === state.activeBlueprintFileIndex) {
                return { ...f, content: code };
              }
              return f;
            });
            return { ...bp, files: updatedFiles };
          }
          return bp;
        });
        return { 
          playgroundCode: code,
          blueprints: updatedBlueprints
        };
      }
      return { playgroundCode: code };
    }),
    setPlaygroundLanguage: (lang) => set({ playgroundLanguage: lang }),

    addSnippet: (newSnip) => set((state) => {
      const generatedSnip: CodeSnippet = {
        ...newSnip,
        id: `snip-${Date.now()}`,
        upvotes: 0,
        views: 1,
        copies: 0,
        comments: [],
        date: new Date().toISOString().split('T')[0]
      };
      
      const updatedSnippets = [generatedSnip, ...state.snippets];
      return {
        snippets: updatedSnippets,
        activeSnippetId: generatedSnip.id,
        playgroundCode: generatedSnip.code,
        playgroundLanguage: generatedSnip.language,
        creatorStats: {
          ...state.creatorStats,
          totalViews: state.creatorStats.totalViews + 1
        }
      };
    }),

    upvoteSnippet: (id) => set((state) => {
      const updated = state.snippets.map(s => {
        if (s.id === id) {
          const isUpvoted = !s.isUpvoted;
          return {
            ...s,
            upvotes: s.upvotes + (isUpvoted ? 1 : -1),
            isUpvoted
          };
        }
        return s;
      });
      return { snippets: updated };
    }),

    incrementCopyCount: (id) => set((state) => {
      const updated = state.snippets.map(s => {
        if (s.id === id) {
          return { ...s, copies: s.copies + 1 };
        }
        return s;
      });
      return { snippets: updated };
    }),

    addComment: (snippetId, text) => set((state) => {
      const commentId = `comment-${Date.now()}`;
      const newComment = {
        id: commentId,
        author: 'Anonymous Developer',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
        text,
        timestamp: 'Just now',
        likes: 0
      };

      const updated = state.snippets.map(s => {
        if (s.id === snippetId) {
          return { ...s, comments: [...s.comments, newComment] };
        }
        return s;
      });

      return { snippets: updated };
    }),

    sendChatMessage: (message, username = 'DevHost', badge = 'TypeScript') => set((state) => {
      const newChat: ChatMessage = {
        id: `chat-${Date.now()}`,
        sender: username,
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
        message,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        role: 'developer',
        languageBadge: badge
      };
      return { chats: [...state.chats, newChat] };
    }),

    runCodeSimulated: () => set((state) => {
      if (state.isRunningCode) return {};
      
      const lines = [
        `[BUILD] Compiling playground sandbox with Target: ${state.playgroundLanguage.toUpperCase()}...`,
        `[EXEC] Starting isolated secure runtime VM...`,
      ];

      // Simulate output depending on the language
      const lang = state.playgroundLanguage.toLowerCase();
      setTimeout(() => {
        set((current) => {
          let runResult: string[] = [];
          if (lang === 'typescript' || lang === 'javascript') {
            runResult = [
              `[LOG] Initializing test instances...`,
              `[LOG] Metric test: isAllowed("client_1") => true`,
              `[LOG] Metric test: isAllowed("client_1") => true`,
              `[LOG] Metric test: isAllowed("client_1") => false [RATE LIMIT EXCEEDED]`,
              `[BENCHMARK] Total execution duration: 1.25ms`,
              `[SUCCESS] Thread completed exit code 0`
            ];
          } else if (lang === 'python') {
            runResult = [
              `[LOG] polite_scraper.py successfully initiated.`,
              `[SCRAPER] Fetching: https://api.github.com`,
              `[SCRAPER] Fetching: https://news.ycombinator.com`,
              `[LOG] Retreived 2 collections in 142ms`,
              `[SUCCESS] Thread completed exit code 0`
            ];
          } else if (lang === 'rust') {
            runResult = [
              `[LOG] Running cargo bench: atomic_spinlock...`,
              `[BENCHMARK] Lock-acquire duration: 0.12ns per iteration`,
              `[LOG] Parallel multi-core acquisition stress-test complete. No deadlocks.`,
              `[SUCCESS] Thread completed exit code 0`
            ];
          } else if (lang === 'css') {
            runResult = [
              `[WEB] Rendered CSS styles in virtual layout tree.`,
              `[WEB] 3D-transform context computed correctly.`,
              `[SUCCESS] Layout tree paint triggered (0.1ms).`
            ];
          } else {
            runResult = [
              `[LOG] Custom execution engine triggered.`,
              `[LOG] Benchmark output parsed: OK`,
              `[SUCCESS] Thread completed exit code 0`
            ];
          }
          return {
            terminalOutput: [...current.terminalOutput, ...lines, ...runResult],
            isRunningCode: false
          };
        });
      }, 1200);

      return { isRunningCode: true };
    }),

    clearTerminal: () => set({
      terminalOutput: [
        '[SYSTEM] Terminal logs wiped.',
        '[SYSTEM] Ready to monitor runtime threads.'
      ]
    }),

    addToast: (message, type = 'info') => set((state) => {
      const id = `toast-${Date.now()}`;
      const newToast: ToastMessage = { id, message, type };
      
      // Auto dismiss after 3 seconds
      setTimeout(() => {
        useSnippetStore.getState().dismissToast(id);
      }, 3000);

      return { toasts: [...state.toasts, newToast] };
    }),

    dismissToast: (id) => set((state) => ({
      toasts: state.toasts.filter(t => t.id !== id)
    })),

    toggleFavorite: (id) => set((state) => {
      const isFav = state.favorites.includes(id);
      let updatedFavs: string[];
      if (isFav) {
        updatedFavs = state.favorites.filter(favId => favId !== id);
      } else {
        updatedFavs = [...state.favorites, id];
      }
      localStorage.setItem('snippets_favs', JSON.stringify(updatedFavs));
      return { favorites: updatedFavs };
    }),

    setAIResult: (type, text) => set((state) => {
      if (type === 'analysis') {
        return { aiAnalysis: text };
      } else {
        return { aiRefactoring: text };
      }
    }),

    setLoadingState: (type, val) => set((state) => {
      if (type === 'analysis') {
        return { isAnalyzing: val };
      } else {
        return { isRefactoring: val };
      }
    })
  };
});
