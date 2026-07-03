import React, { useState } from 'react';
import { useSnippetStore } from '../store';
import { SnippetCategory } from '../types';
import { 
  Plus, 
  BarChart3, 
  Eye, 
  Star, 
  Copy, 
  TrendingUp, 
  DollarSign, 
  Layers, 
  Upload, 
  FileCode,
  Sparkles,
  Award
} from 'lucide-react';

export const CreatorStudio: React.FC = () => {
  const { creatorStats, addSnippet, addToast, setActiveTab } = useSnippetStore();
  const [dragActive, setDragActive] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('typescript');
  const [category, setCategory] = useState<SnippetCategory>('web');
  const [difficulty, setDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Intermediate');
  const [complexity, setComplexity] = useState('O(1)');

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      
      reader.onload = (event) => {
        if (event.target?.result) {
          setCode(event.target.result as string);
          // Try to auto detect language from filename extension
          const ext = file.name.split('.').pop()?.toLowerCase();
          if (ext === 'ts') setLanguage('typescript');
          else if (ext === 'js') setLanguage('javascript');
          else if (ext === 'py') setLanguage('python');
          else if (ext === 'rs') setLanguage('rust');
          else if (ext === 'css') setLanguage('css');
          
          setTitle(file.name.split('.')[0].replace(/[-_]/g, ' '));
          addToast(`File parsed successfully: ${file.name}`, 'success');
        }
      };
      reader.readAsText(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !code.trim() || !description.trim()) {
      addToast('Please fill out all required fields.', 'warning');
      return;
    }

    addSnippet({
      title: title.trim(),
      description: description.trim(),
      code: code.trim(),
      language,
      category,
      difficulty,
      performance: {
        complexity,
        sizeBytes: code.trim().length,
        speedMs: Math.random() * 2 // Simulated latency
      },
      tags: [language, category, complexity.toLowerCase().replace(/[^a-z0-9]/g, '')],
      author: {
        name: 'DevYou',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
        verified: true
      }
    });

    addToast('Code snippet successfully merged into Workspace Hub!', 'success');
    
    // Clear Form & Switch View
    setTitle('');
    setDescription('');
    setCode('');
    setActiveTab('workspace');
  };

  return (
    <div id="creator-studio-container" className="flex-1 p-6 overflow-y-auto scrollbar-thin flex flex-col gap-6 select-none">
      
      {/* Studio Header */}
      <div>
        <h2 className="text-xl font-sans font-semibold tracking-tight text-white flex items-center gap-2">
          Creator Studio Dashboard
          <span className="text-xs px-2.5 py-0.5 rounded-full font-mono bg-indigo-950 text-indigo-400 border border-indigo-500/20">
            Publisher Panel
          </span>
        </h2>
        <p className="text-xs text-slate-500 mt-1">Review active audience impressions, watch affiliate networks grow, and upload secure snippets.</p>
      </div>

      {/* Analytics Bento Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Metric 1 */}
        <div className="p-4 bg-[#050505]/60 border border-slate-900 rounded-2xl flex flex-col gap-1 hover:border-slate-800 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">Total Views</span>
            <Eye className="w-4 h-4 text-slate-600" />
          </div>
          <span className="text-xl font-sans font-bold text-white mt-1">{creatorStats.totalViews}</span>
          <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-mono mt-0.5">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>+14.2% monthly boost</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="p-4 bg-[#050505]/60 border border-slate-900 rounded-2xl flex flex-col gap-1 hover:border-slate-800 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">Acquired Stars</span>
            <Star className="w-4 h-4 text-slate-600 animate-pulse" />
          </div>
          <span className="text-xl font-sans font-bold text-white mt-1">{creatorStats.totalStars}</span>
          <div className="flex items-center gap-1 text-[10px] text-amber-400 font-mono mt-0.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Top 5% verification tier</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="p-4 bg-[#050505]/60 border border-slate-900 rounded-2xl flex flex-col gap-1 hover:border-slate-800 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">Total Copies</span>
            <Copy className="w-4 h-4 text-slate-600" />
          </div>
          <span className="text-xl font-sans font-bold text-white mt-1">{creatorStats.totalCopies}</span>
          <div className="flex items-center gap-1 text-[10px] text-cyan-400 font-mono mt-0.5">
            <Award className="w-3.5 h-3.5" />
            <span>41 copies per active day</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="p-4 bg-[#050505]/60 border border-slate-900 rounded-2xl flex flex-col gap-1 hover:border-slate-800 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">Monthly Income</span>
            <DollarSign className="w-4 h-4 text-slate-600" />
          </div>
          <span className="text-xl font-sans font-bold text-white mt-1">${creatorStats.monthlyEarnings.toFixed(2)}</span>
          <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-mono mt-0.5">
            <span>Verified node payout</span>
          </div>
        </div>

      </div>

      {/* Main Content Area: Upload Panel & Affiliate mapping */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        
        {/* Upload Form Panel (Takes 2 Columns) */}
        <div className="xl:col-span-2 p-5 bg-[#050505]/60 border border-slate-900 rounded-2xl flex flex-col gap-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-950">
            <span className="text-xs font-semibold text-slate-300">Publish Code Snippet</span>
            <p className="text-[10px] font-mono text-slate-500">Auto-injects syntax checks</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            
            {/* Title / Description */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold">Snippet Title *</label>
                <input 
                  type="text" 
                  placeholder="e.g. Rate Limiter Middleware"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="bg-[#0a0a0a] border border-slate-900 rounded-xl px-3 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/40"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold">Description *</label>
                <input 
                  type="text" 
                  placeholder="Summarize code logic context..."
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="bg-[#0a0a0a] border border-slate-900 rounded-xl px-3 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/40"
                />
              </div>
            </div>

            {/* Language / Category / Complexity */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold">Language</label>
                <select 
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="bg-[#0a0a0a] border border-slate-900 rounded-xl px-2.5 py-2.5 text-slate-300 focus:outline-none"
                >
                  <option value="typescript">TypeScript</option>
                  <option value="javascript">JavaScript</option>
                  <option value="python">Python</option>
                  <option value="rust">Rust</option>
                  <option value="css">CSS stylesheet</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold">Category</label>
                <select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value as SnippetCategory)}
                  className="bg-[#0a0a0a] border border-slate-900 rounded-xl px-2.5 py-2.5 text-slate-300 focus:outline-none"
                >
                  <option value="web">Web Dev</option>
                  <option value="algorithms">Algorithms</option>
                  <option value="scripting">Scripting</option>
                  <option value="devops">DevOps</option>
                  <option value="database">Database</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold">Complexity Target</label>
                <input 
                  type="text" 
                  placeholder="e.g. O(1) or O(N)"
                  value={complexity}
                  onChange={(e) => setComplexity(e.target.value)}
                  className="bg-[#0a0a0a] border border-slate-900 rounded-xl px-3 py-2.5 text-slate-300 focus:outline-none focus:border-cyan-500/40"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold">Difficulty</label>
                <select 
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as any)}
                  className="bg-[#0a0a0a] border border-slate-900 rounded-xl px-2.5 py-2.5 text-slate-300 focus:outline-none"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
            </div>

            {/* Code Field / Drag and Drop */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold">Source Code Snippet *</label>
              
              <div 
                className={`relative rounded-xl border-2 border-dashed flex flex-col gap-2 min-h-[140px] ${
                  dragActive 
                    ? 'border-cyan-500 bg-cyan-950/10' 
                    : 'border-slate-900 bg-[#020202] hover:border-slate-800'
                } transition-colors`}
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
              >
                <textarea 
                  placeholder="Paste your source code snippet here, or drag and drop a source file directly..."
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full flex-1 p-3.5 bg-transparent text-xs font-mono text-slate-300 focus:outline-none resize-none leading-relaxed h-48"
                />

                {dragActive && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 rounded-xl gap-2 pointer-events-none text-cyan-400 font-sans text-xs">
                    <Upload className="w-8 h-8 animate-bounce" />
                    <span>Drop to parse source file!</span>
                  </div>
                )}
              </div>
              <p className="text-[10px] text-slate-600 font-mono">You can drag and drop `.ts`, `.js`, `.py`, `.rs`, or `.css` files directly over this area to auto-populate the editor.</p>
            </div>

            {/* Submission triggers */}
            <button
              type="submit"
              className="mt-2 w-full py-3 rounded-xl font-bold text-xs bg-indigo-500 hover:bg-indigo-400 text-white shadow-xl shadow-indigo-500/10 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Merge and Deploy Snippet</span>
            </button>
          </form>
        </div>

        {/* Creator Network / Affiliate tier tracking */}
        <div className="p-5 bg-[#050505]/60 border border-slate-900 rounded-2xl flex flex-col gap-4">
          <div className="pb-2 border-b border-slate-950">
            <span className="text-xs font-semibold text-slate-300 block">Affiliate Network Tree</span>
            <p className="text-[10px] font-mono text-slate-500 mt-0.5">5-Tier network impressions</p>
          </div>

          <div className="flex flex-col gap-3 font-sans text-xs">
            <div className="p-3 bg-[#0a0a0a] rounded-xl border border-slate-950 flex items-center justify-between">
              <div>
                <span className="font-semibold text-slate-300">Total Tree Size</span>
                <p className="text-[10px] font-mono text-slate-600">Active referrals</p>
              </div>
              <span className="text-sm font-bold text-white font-mono">{creatorStats.treeSize} devs</span>
            </div>

            {/* Tier Levels */}
            <div className="flex flex-col gap-2.5 pt-1.5">
              <div className="flex justify-between items-center text-[11px] font-mono text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  <span>Tier 1 (Direct):</span>
                </span>
                <span className="text-slate-300">8 users (5% cut)</span>
              </div>
              <div className="flex justify-between items-center text-[11px] font-mono text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                  <span>Tier 2 (Referrals):</span>
                </span>
                <span className="text-slate-300">6 users (3% cut)</span>
              </div>
              <div className="flex justify-between items-center text-[11px] font-mono text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span>Tier 3 (Indirect):</span>
                </span>
                <span className="text-slate-300">4 users (1% cut)</span>
              </div>
            </div>

            {/* Dynamic visual representation */}
            <div className="p-3.5 bg-black/40 border border-slate-950 rounded-xl mt-3 flex flex-col gap-2">
              <span className="text-[9px] font-mono text-slate-600 uppercase tracking-wider">Tree Visualization</span>
              
              <div className="flex flex-col gap-1.5 pl-2 border-l border-slate-900 text-[10px] font-mono text-slate-500">
                <div className="text-slate-300">└─ you (Verified Hub)</div>
                <div className="pl-4">├─ Sarah Connor (Tier 1)</div>
                <div className="pl-4">├─ Alex Vance (Tier 1)</div>
                <div className="pl-8">└─ Rustacean88 (Tier 2)</div>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
