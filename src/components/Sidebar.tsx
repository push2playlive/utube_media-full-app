import React from 'react';
import { useSnippetStore } from '../store';
import { SnippetCategory } from '../types';
import { Logo } from './Logo';
import { 
  Terminal, 
  Code2, 
  Database, 
  Cpu, 
  ShieldCheck, 
  FolderHeart, 
  Compass, 
  Flame, 
  Search, 
  Sparkles,
  Layers
} from 'lucide-react';

const CATEGORY_ICONS: Record<SnippetCategory, React.ReactNode> = {
  web: <Code2 className="w-4 h-4 text-rose-500" />,
  algorithms: <Cpu className="w-4 h-4 text-cyan-400" />,
  scripting: <Terminal className="w-4 h-4 text-amber-400" />,
  devops: <ShieldCheck className="w-4 h-4 text-emerald-400" />,
  database: <Database className="w-4 h-4 text-purple-400" />
};

export const Sidebar: React.FC = () => {
  const { 
    snippets, 
    favorites, 
    searchQuery, 
    setSearchQuery, 
    selectedCategory, 
    setSelectedCategory,
    selectedLanguage,
    setSelectedLanguage
  } = useSnippetStore();

  const categories: { id: SnippetCategory | 'all'; label: string; icon: React.ReactNode }[] = [
    { id: 'all', label: 'All Categories', icon: <Compass className="w-4 h-4 text-slate-400" /> },
    { id: 'web', label: 'Web Development', icon: CATEGORY_ICONS.web },
    { id: 'algorithms', label: 'Algorithms & Data structures', icon: CATEGORY_ICONS.algorithms },
    { id: 'scripting', label: 'Shell & Scripting', icon: CATEGORY_ICONS.scripting },
    { id: 'devops', label: 'DevOps & Secrets', icon: CATEGORY_ICONS.devops },
    { id: 'database', label: 'Database & SQL', icon: CATEGORY_ICONS.database }
  ];

  const languages = [
    { id: 'all', label: 'All Langs', color: 'bg-slate-500' },
    { id: 'typescript', label: 'TypeScript', color: 'bg-blue-500' },
    { id: 'javascript', label: 'JavaScript', color: 'bg-yellow-500' },
    { id: 'python', label: 'Python', color: 'bg-teal-500' },
    { id: 'rust', label: 'Rust', color: 'bg-orange-500' },
    { id: 'css', label: 'CSS', color: 'bg-pink-500' }
  ];

  // Helper counters
  const getCategoryCount = (catId: SnippetCategory | 'all') => {
    if (catId === 'all') return snippets.length;
    return snippets.filter(s => s.category === catId).length;
  };

  const getLanguageCount = (langId: string) => {
    if (langId === 'all') return snippets.length;
    return snippets.filter(s => s.language.toLowerCase() === langId.toLowerCase()).length;
  };

  return (
    <aside id="sidebar-container" className="w-80 border-r border-slate-900 bg-[#191919] p-5 flex flex-col gap-6 h-full select-none overflow-y-auto scrollbar-thin">
      
      {/* Brand Logo & Connection */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Logo className="w-9 h-9" />
          <div>
            <span className="font-sans font-bold tracking-tight text-white text-lg">snippets.<span className="text-brand-orange">live</span></span>
            <p className="text-[10px] font-mono text-brand-orange-bright/80 tracking-wider uppercase leading-none">Developer hub</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full border border-brand-orange/20 bg-brand-orange-dark/15">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-orange animate-pulse" />
          <span className="text-[9px] font-mono text-brand-orange-bright font-semibold tracking-wider uppercase">Live</span>
        </div>
      </div>

      {/* Global Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-3.5 w-4 h-4 text-slate-500" />
        <input 
          type="text" 
          placeholder="Omni-search snippets, tags..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-[#0c0c0c] border border-slate-900 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-300 placeholder-slate-600 focus:outline-none focus:border-cyan-500/50 transition-colors"
        />
        {searchQuery && (
          <button 
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-3 text-[10px] font-mono text-slate-500 hover:text-white transition-colors"
          >
            Clear
          </button>
        )}
      </div>

      {/* Primary Category List */}
      <div className="flex flex-col gap-2">
        <span className="text-[10px] font-mono font-bold text-slate-500 tracking-wider uppercase">Categories</span>
        <div className="flex flex-col gap-1">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat.id;
            const count = getCategoryCount(cat.id);
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-sm font-medium transition-all duration-200 border ${
                  isActive 
                    ? 'bg-slate-900/40 border-slate-800 text-white shadow-inner shadow-black/50' 
                    : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/20'
                }`}
              >
                <div className="flex items-center gap-3">
                  {cat.icon}
                  <span>{cat.label}</span>
                </div>
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${
                  isActive ? 'bg-cyan-950 text-cyan-400 border border-cyan-500/20' : 'bg-[#0f0f0f] text-slate-500'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Language Filter Pills */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono font-bold text-slate-500 tracking-wider uppercase">Languages</span>
          <span className="text-[9px] font-mono text-cyan-500/80">Filtered</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {languages.map((lang) => {
            const isActive = selectedLanguage === lang.id;
            const count = getLanguageCount(lang.id);
            return (
              <button
                key={lang.id}
                onClick={() => setSelectedLanguage(lang.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 ${
                  isActive 
                    ? 'bg-slate-900 border-slate-700 text-white' 
                    : 'bg-[#0b0b0b] border-slate-900 text-slate-400 hover:text-slate-200 hover:border-slate-800'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${lang.color}`} />
                <span>{lang.label}</span>
                <span className="text-[9px] text-slate-600 font-mono">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Starred Saved Collections */}
      <div className="flex flex-col gap-2">
        <span className="text-[10px] font-mono font-bold text-slate-500 tracking-wider uppercase">Developer Folders</span>
        <div className="p-3 bg-[#080808]/50 border border-slate-900 rounded-xl flex items-center justify-between hover:border-rose-900/30 transition-colors cursor-pointer group">
          <div className="flex items-center gap-3">
            <FolderHeart className="w-4 h-4 text-rose-500 group-hover:scale-110 transition-transform" />
            <span className="text-sm font-medium text-slate-300">My Favorites</span>
          </div>
          <span className="text-[10px] font-mono bg-rose-950/40 text-rose-400 border border-rose-500/20 px-2 py-0.5 rounded-md">
            {favorites.length}
          </span>
        </div>
      </div>

      {/* Bottom Hub telemetry */}
      <div className="mt-auto pt-4 border-t border-slate-950 flex flex-col gap-2 text-[11px] font-mono text-slate-600">
        <div className="flex items-center justify-between">
          <span>Global Node Pool:</span>
          <span className="text-slate-400">snippets.live-us-east1</span>
        </div>
        <div className="flex items-center justify-between">
          <span>Cache Latency:</span>
          <span className="text-cyan-400">0.02ms (local)</span>
        </div>
        <div className="flex items-center gap-1.5 justify-center py-2 px-3 rounded-lg bg-[#080808] border border-slate-950 mt-1">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-slate-400 text-[10px]">Gemini AI Assistant Connected</span>
        </div>
      </div>
    </aside>
  );
};
