import React, { useState } from 'react';
import { useSnippetStore } from '../store';
import { CodeSnippet, CodeBlueprint, BLUEPRINT_JSON_SCHEMA } from '../types';
import { 
  Heart, 
  Copy, 
  Check, 
  Eye, 
  MessageSquare, 
  Star, 
  Play, 
  Cpu, 
  ExternalLink,
  ChevronDown,
  ChevronUp,
  CornerDownRight,
  Send,
  Zap,
  Folder,
  Layers,
  FileCode,
  Settings2,
  Database,
  Code2,
  GitFork,
  ArrowRight
} from 'lucide-react';

export const SnippetGrid: React.FC = () => {
  const { 
    snippets, 
    blueprints,
    activeBlueprintId,
    setActiveBlueprintId,
    activeBlueprintFileIndex,
    setActiveBlueprintFileIndex,
    favorites, 
    searchQuery, 
    selectedCategory, 
    selectedLanguage,
    activeSnippetId,
    setActiveSnippetId,
    setActiveTab,
    upvoteSnippet,
    incrementCopyCount,
    toggleFavorite,
    addComment,
    addToast
  } = useSnippetStore();

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedCommentsId, setExpandedCommentsId] = useState<string | null>(null);
  const [newCommentText, setNewCommentText] = useState('');
  const [workspaceView, setWorkspaceView] = useState<'snippets' | 'blueprints'>('snippets');
  const [selectedSchemaBpId, setSelectedSchemaBpId] = useState<string | null>(null);

  // Filtering Logic for Snippets
  const filteredSnippets = snippets.filter((snip) => {
    const matchesSearch = 
      snip.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      snip.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      snip.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = selectedCategory === 'all' || snip.category === selectedCategory;
    const matchesLanguage = selectedLanguage === 'all' || snip.language.toLowerCase() === selectedLanguage.toLowerCase();

    return matchesSearch && matchesCategory && matchesLanguage;
  });

  // Filtering Logic for Blueprints
  const filteredBlueprints = blueprints.filter((bp) => {
    const matchesSearch = 
      bp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bp.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bp.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())) ||
      bp.files.some(f => f.path.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesLanguage = selectedLanguage === 'all' || bp.language.toLowerCase() === selectedLanguage.toLowerCase();

    return matchesSearch && matchesLanguage;
  });


  const handleCopy = (id: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    incrementCopyCount(id);
    addToast('Snippet copied to clipboard!', 'copy');
    
    // Simulate haptic vibration if supported
    if ('vibrate' in navigator) {
      navigator.vibrate(40);
    }

    setTimeout(() => {
      setCopiedId(null);
    }, 2000);
  };

  const submitComment = (snippetId: string) => {
    if (!newCommentText.trim()) return;
    addComment(snippetId, newCommentText.trim());
    setNewCommentText('');
    addToast('Comment submitted to the live thread.', 'success');
  };

  const getLangColor = (lang: string) => {
    switch (lang.toLowerCase()) {
      case 'typescript': return 'border-blue-500 text-blue-400 bg-blue-950/20';
      case 'javascript': return 'border-yellow-500 text-yellow-400 bg-yellow-950/20';
      case 'python': return 'border-teal-500 text-teal-400 bg-teal-950/20';
      case 'rust': return 'border-brand-orange/50 text-brand-orange-bright bg-brand-orange-dark/15';
      case 'css': return 'border-pink-500 text-pink-400 bg-pink-950/20';
      default: return 'border-slate-500 text-slate-400 bg-slate-950/20';
    }
  };

  const getLanguageCardColors = (lang: string) => {
    switch (lang.toLowerCase()) {
      case 'typescript': return {
        activeBorder: 'border-blue-500/30 shadow-lg shadow-blue-500/5',
        activeHoverBorder: 'hover:border-blue-500/40',
        hoverText: 'hover:text-blue-400',
        text: 'text-blue-400',
        textHover: 'hover:text-blue-300',
        bgDot: 'bg-blue-400',
        overlayText: 'hover:text-blue-400',
        accentBadge: 'bg-blue-500'
      };
      case 'javascript': return {
        activeBorder: 'border-yellow-500/30 shadow-lg shadow-yellow-500/5',
        activeHoverBorder: 'hover:border-yellow-500/40',
        hoverText: 'hover:text-yellow-400',
        text: 'text-yellow-400',
        textHover: 'hover:text-yellow-300',
        bgDot: 'bg-yellow-400',
        overlayText: 'hover:text-yellow-400',
        accentBadge: 'bg-yellow-500'
      };
      case 'python': return {
        activeBorder: 'border-teal-500/30 shadow-lg shadow-teal-500/5',
        activeHoverBorder: 'hover:border-teal-500/40',
        hoverText: 'hover:text-teal-400',
        text: 'text-teal-400',
        textHover: 'hover:text-teal-300',
        bgDot: 'bg-teal-400',
        overlayText: 'hover:text-teal-400',
        accentBadge: 'bg-teal-500'
      };
      case 'rust': return {
        activeBorder: 'border-brand-orange/40 shadow-lg shadow-brand-orange/5 bg-brand-orange-dark/5',
        activeHoverBorder: 'hover:border-brand-orange/20',
        hoverText: 'hover:text-brand-orange-bright',
        text: 'text-brand-orange',
        textHover: 'hover:text-brand-orange-bright',
        bgDot: 'bg-brand-orange',
        overlayText: 'hover:text-brand-orange-bright',
        accentBadge: 'bg-brand-orange-dark'
      };
      case 'css': return {
        activeBorder: 'border-pink-500/30 shadow-lg shadow-pink-500/5',
        activeHoverBorder: 'hover:border-pink-500/40',
        hoverText: 'hover:text-pink-400',
        text: 'text-pink-400',
        textHover: 'hover:text-pink-300',
        bgDot: 'bg-pink-400',
        overlayText: 'hover:text-pink-400',
        accentBadge: 'bg-pink-500'
      };
      default: return {
        activeBorder: 'border-cyan-500/30 shadow-lg shadow-cyan-500/5',
        activeHoverBorder: 'hover:border-cyan-500/40',
        hoverText: 'hover:text-cyan-400',
        text: 'text-cyan-400',
        textHover: 'hover:text-cyan-300',
        bgDot: 'bg-cyan-400',
        overlayText: 'hover:text-cyan-400',
        accentBadge: 'bg-cyan-500'
      };
    }
  };

  return (
    <div id="snippet-grid-container" className="flex-1 p-6 overflow-y-auto scrollbar-thin flex flex-col gap-6">
      
      {/* Header Banner */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-sans font-semibold tracking-tight text-white flex items-center gap-2">
            Workspace Hub
            <span className="text-xs px-2 py-0.5 rounded-full font-mono bg-cyan-950 text-cyan-400 border border-cyan-500/20">
              {workspaceView === 'snippets' ? filteredSnippets.length : filteredBlueprints.length} Found
            </span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">Review, test, and optimize production-ready snippets in high-fidelity sandbox.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => {
              setActiveTab('playground');
              addToast('Opening code playground environment.', 'info');
            }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-cyan-500/30 bg-cyan-950/10 text-cyan-400 text-xs font-semibold hover:bg-cyan-500/10 transition-colors cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5 animate-pulse text-cyan-400" />
            <span>Sandbox Mode</span>
          </button>
        </div>
      </div>

      {/* Workspace view switcher tabs */}
      <div className="flex border-b border-slate-900 gap-6 select-none shrink-0">
        <button
          onClick={() => {
            setWorkspaceView('snippets');
            addToast('Switched to standard code snippets view', 'info');
          }}
          className={`pb-3 text-xs font-semibold font-mono tracking-wider transition-all relative flex items-center gap-2 ${
            workspaceView === 'snippets' 
              ? 'text-cyan-400 font-bold border-b-2 border-cyan-400' 
              : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <Code2 className="w-4 h-4" />
          <span>SINGLE-FILE SNIPPETS ({filteredSnippets.length})</span>
        </button>
        <button
          onClick={() => {
            setWorkspaceView('blueprints');
            addToast('Switched to multi-file code blueprints view', 'info');
          }}
          className={`pb-3 text-xs font-semibold font-mono tracking-wider transition-all relative flex items-center gap-2 ${
            workspaceView === 'blueprints' 
              ? 'text-brand-orange font-bold border-b-2 border-brand-orange' 
              : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>MULTI-FILE BLUEPRINTS ({filteredBlueprints.length})</span>
          <span className="text-[9px] px-1.5 py-0.5 rounded-md font-sans bg-brand-orange-dark/15 text-brand-orange-bright border border-brand-orange/20 font-bold animate-pulse">SCHEMA COMPLIANT</span>
        </button>
      </div>

      {/* Grid rendering based on selected Workspace tab */}
      {workspaceView === 'blueprints' ? (
        filteredBlueprints.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-12 border border-dashed border-slate-900 rounded-3xl bg-[#070707]/30">
            <Layers className="w-12 h-12 text-slate-700 mb-4" />
            <h3 className="text-sm font-semibold text-slate-300">No multi-file blueprints found</h3>
            <p className="text-xs text-slate-500 max-w-sm mt-1">Try adjusting your filters, selecting a different programming language, or clear your omni-search query.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {filteredBlueprints.map((bp) => {
              const isBpActive = activeBlueprintId === bp.id;
              
              return (
                <div 
                  key={bp.id}
                  className={`flex flex-col rounded-2xl border bg-[#050505]/60 backdrop-blur-xl hover:shadow-2xl transition-all duration-300 overflow-hidden ${
                    isBpActive 
                      ? 'border-brand-orange/40 shadow-lg shadow-brand-orange/5 bg-brand-orange-dark/5' 
                      : 'border-slate-900 hover:border-brand-orange/20'
                  }`}
                >
                  {/* Blueprint Card Header */}
                  <div className="p-4 flex items-center justify-between border-b border-slate-950 bg-black/20">
                    <div className="flex items-center gap-3">
                      <img 
                        src={bp.author.avatar} 
                        alt={bp.author.name} 
                        className="w-8 h-8 rounded-full border border-slate-900 object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold text-slate-300">{bp.author.name}</span>
                          {bp.author.verified && (
                            <span className="w-3.5 h-3.5 rounded-full bg-brand-orange flex items-center justify-center text-[8px] text-black font-extrabold" title="Verified Architect">✓</span>
                          )}
                        </div>
                        <span className="text-[10px] font-mono text-slate-600">{bp.date} • Multi-File Blueprint</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-md border border-slate-800 bg-slate-950 text-slate-400">
                        {bp.files.length} Files
                      </span>
                      <span className={`text-[10px] font-mono px-2 py-1 rounded-md border font-semibold tracking-wider uppercase ${getLangColor(bp.language)}`}>
                        {bp.language}
                      </span>
                    </div>
                  </div>

                  {/* Blueprint Description */}
                  <div className="p-4 flex-1 flex flex-col gap-4">
                    <div className="cursor-pointer" onClick={() => {
                      setActiveBlueprintId(bp.id);
                      addToast(`Selected blueprint: ${bp.title}`, 'info');
                    }}>
                      <h3 className="text-sm font-semibold text-white tracking-tight hover:text-brand-orange transition-colors flex items-center gap-2">
                        {bp.title}
                        {isBpActive && <span className="w-1.5 h-1.5 rounded-full bg-brand-orange animate-ping" />}
                      </h3>
                      <p className="text-xs text-slate-400 leading-relaxed mt-1">{bp.description}</p>
                    </div>

                    {/* Metadata - Dependencies and Entry-Point Tracker */}
                    <div className="p-3 bg-[#020202] rounded-xl border border-slate-950 flex flex-col gap-2.5">
                      <div className="flex items-center justify-between text-[11px] font-mono border-b border-slate-950/40 pb-1.5">
                        <span className="text-slate-500">Entry Point File:</span>
                        <span className="text-brand-orange font-semibold">{bp.entryPoint}</span>
                      </div>
                      
                      {/* Dependencies */}
                      <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-mono text-slate-500">Project Dependencies:</span>
                        <div className="flex flex-wrap gap-1 mt-0.5">
                          {Object.entries(bp.dependencies).map(([pkg, ver]) => (
                            <span key={pkg} className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-950 border border-slate-900 text-slate-400">
                              {pkg}<span className="text-brand-orange-bright/80 font-bold">@{ver}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* File Map Selector */}
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Blueprint Files Tree:</span>
                      <div className="flex flex-col gap-1">
                        {bp.files.map((file, idx) => {
                          const isFileActive = isBpActive && activeBlueprintFileIndex === idx;
                          return (
                            <button
                              key={file.path}
                              onClick={() => {
                                setActiveBlueprintId(bp.id);
                                setActiveBlueprintFileIndex(idx);
                                addToast(`Switched file viewport to: ${file.path}`, 'info');
                              }}
                              className={`w-full flex items-center justify-between p-2 px-3 rounded-lg border text-left text-xs font-mono transition-all ${
                                isFileActive 
                                  ? 'bg-brand-orange-dark/15 border-brand-orange/30 text-white shadow-md shadow-brand-orange/5' 
                                  : 'bg-[#080808]/60 border-slate-950 text-slate-400 hover:text-slate-300 hover:bg-[#0c0c0c]'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <FileCode className={`w-3.5 h-3.5 ${isFileActive ? 'text-brand-orange animate-pulse' : 'text-slate-500'}`} />
                                <span className={isFileActive ? 'font-bold text-brand-orange-bright' : ''}>{file.path}</span>
                              </div>
                              <span className="text-[9px] text-slate-600 font-normal lowercase">{file.language}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Custom validation tags */}
                    <div className="flex flex-wrap gap-1 pt-1">
                      {bp.tags.map((tag) => (
                        <span key={tag} className="text-[9px] font-mono text-slate-600 mr-2">#{tag}</span>
                      ))}
                    </div>
                  </div>

                  {/* Blueprint Footer */}
                  <div className="px-4 py-3 bg-[#070707]/40 border-t border-slate-950 flex items-center justify-between text-xs font-semibold">
                    <button 
                      onClick={() => {
                        setSelectedSchemaBpId(selectedSchemaBpId === bp.id ? null : bp.id);
                        addToast('Viewing Schema representation', 'info');
                      }}
                      className="text-slate-400 hover:text-white flex items-center gap-1 font-mono text-[11px]"
                    >
                      <Database className="w-3.5 h-3.5 text-slate-500" />
                      <span>{selectedSchemaBpId === bp.id ? 'Hide JSON Schema' : 'View Schema Entity'}</span>
                    </button>

                    <button 
                      onClick={() => {
                        setActiveBlueprintId(bp.id);
                        setActiveTab('playground');
                        addToast(`Loaded ${bp.title} in Interactive Playground!`, 'success');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-brand-orange-dark to-brand-orange-bright hover:from-brand-orange hover:to-brand-orange-bright text-black font-bold flex items-center gap-1.5 text-xs shadow-md shadow-brand-orange-dark/15 transition-all"
                    >
                      <span>Sandbox Blueprint</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Expandable JSON Schema Entity representation */}
                  {selectedSchemaBpId === bp.id && (
                    <div className="p-4 bg-[#010101] border-t border-slate-950 font-mono text-[10px] leading-relaxed text-slate-400 overflow-hidden flex flex-col gap-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-orange-400 font-bold uppercase tracking-wide">JSON Schema Definition (Draft-7 compliant)</span>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(JSON.stringify(bp, null, 2));
                            addToast('Blueprint schema entity copied to clipboard!', 'copy');
                          }}
                          className="px-2 py-0.5 rounded bg-[#080808] hover:bg-slate-900 border border-slate-900 text-white hover:text-orange-400 transition-colors text-[9px]"
                        >
                          Copy entity JSON
                        </button>
                      </div>
                      
                      <div className="p-3 bg-black/80 rounded-xl border border-slate-900 max-h-48 overflow-y-auto scrollbar-thin">
                        <pre className="whitespace-pre overflow-x-auto text-slate-400">
                          {JSON.stringify(bp, null, 2)}
                        </pre>
                      </div>
                    </div>
                  )}

                </div>
              );
            })}
          </div>
        )
      ) : (
        filteredSnippets.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-12 border border-dashed border-slate-900 rounded-3xl bg-[#070707]/30">
            <MessageSquare className="w-12 h-12 text-slate-700 mb-4" />
            <h3 className="text-sm font-semibold text-slate-300">No snippets matched</h3>
            <p className="text-xs text-slate-500 max-w-sm mt-1">Try adjusting your filters, deleting your omni-search keywords, or upload a brand new code block using the Creator Studio.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {filteredSnippets.map((snip) => {
              const isFavorite = favorites.includes(snip.id);
              const isCommentsExpanded = expandedCommentsId === snip.id;
              const isActive = activeSnippetId === snip.id;
              const theme = getLanguageCardColors(snip.language);

              return (
                <div 
                  key={snip.id}
                  id={`snippet-card-${snip.id}`}
                  className={`flex flex-col rounded-2xl border bg-[#050505]/60 backdrop-blur-xl hover:shadow-2xl transition-all duration-300 overflow-hidden ${
                    isActive 
                      ? theme.activeBorder 
                      : `border-slate-900 ${theme.activeHoverBorder}`
                  }`}
                >
                  {/* Upper Card Header */}
                  <div className="p-4 flex items-center justify-between border-b border-slate-950">
                    <div className="flex items-center gap-3">
                      <img 
                        src={snip.author.avatar} 
                        alt={snip.author.name} 
                        className="w-8 h-8 rounded-full border border-slate-900 object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <div className="flex items-center gap-1">
                          <span className="text-xs font-semibold text-slate-300">{snip.author.name}</span>
                          {snip.author.verified && (
                            <span className={`w-3.5 h-3.5 rounded-full ${theme.bgDot} flex items-center justify-center text-[8px] text-black font-extrabold leading-none`} title="Verified Creator">✓</span>
                          )}
                        </div>
                        <span className="text-[10px] font-mono text-slate-600">{snip.date}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      {/* Favorite Button */}
                      <button 
                        onClick={() => {
                          toggleFavorite(snip.id);
                          addToast(isFavorite ? 'Removed from favorites' : 'Added to favorites', 'success');
                        }}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-[#0c0c0c] transition-colors"
                        title="Save to Favorite Folder"
                      >
                        <Star className={`w-4 h-4 ${isFavorite ? 'text-amber-400 fill-amber-400' : ''}`} />
                      </button>

                      {/* Language Badge */}
                      <span className={`text-[10px] font-mono px-2 py-1 rounded-md border font-semibold tracking-wider uppercase ${getLangColor(snip.language)}`}>
                        {snip.language}
                      </span>
                    </div>
                  </div>

                  {/* Main Card Content */}
                  <div className="p-4 flex-1 flex flex-col gap-3">
                    <div className="cursor-pointer" onClick={() => setActiveSnippetId(snip.id)}>
                      <h3 className={`text-sm font-semibold text-white tracking-tight ${theme.hoverText} transition-colors flex items-center gap-2`}>
                        {snip.title}
                        {isActive && <span className={`w-1.5 h-1.5 rounded-full ${theme.bgDot}`} />}
                      </h3>
                      <p className="text-xs text-slate-400 leading-relaxed mt-1">{snip.description}</p>
                    </div>

                    {/* Micro-Syntax highlighted Read-only Preview */}
                    <div className="relative rounded-xl border border-slate-950 bg-[#020202] overflow-hidden group">
                      <pre className="p-3.5 text-[11px] font-mono text-slate-300 overflow-x-auto scrollbar-none leading-relaxed max-h-40 overflow-y-hidden">
                        <code>{snip.code.split('\n').slice(0, 7).join('\n')}</code>
                        {snip.code.split('\n').length > 7 && (
                          <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-black to-transparent pointer-events-none" />
                        )}
                      </pre>

                      {/* Quick overlay buttons */}
                      <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity flex gap-1 bg-[#050505]/80 p-1 rounded-lg border border-slate-900 backdrop-blur-md">
                        <button 
                          onClick={() => handleCopy(snip.id, snip.code)}
                          className="p-1.5 rounded-md hover:bg-slate-900 text-slate-400 hover:text-white transition-colors"
                          title="Copy Code Snippet"
                        >
                          {copiedId === snip.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                        <button 
                          onClick={() => {
                            setActiveSnippetId(snip.id);
                            setActiveTab('playground');
                          }}
                          className={`p-1.5 rounded-md hover:bg-slate-900 text-slate-400 ${theme.overlayText} transition-colors`}
                          title="Load in Sandbox Playground"
                        >
                          <Play className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Performance Indicators */}
                    <div className="grid grid-cols-3 gap-2 py-2 border-t border-slate-950 text-[10px] font-mono text-slate-500">
                      <div className="flex items-center gap-1.5">
                        <Cpu className="w-3.5 h-3.5 text-slate-600" />
                        <span>Complexity: <strong className="text-slate-400">{snip.performance.complexity}</strong></span>
                      </div>
                      <div className="flex items-center gap-1.5 justify-center">
                        <Zap className="w-3.5 h-3.5 text-slate-600" />
                        <span>Size: <strong className="text-slate-400">{snip.performance.sizeBytes} B</strong></span>
                      </div>
                      <div className="flex items-center gap-1.5 justify-end">
                        <Eye className="w-3.5 h-3.5 text-slate-600" />
                        <span>Views: <strong className="text-slate-400">{snip.views}</strong></span>
                      </div>
                    </div>
                  </div>

                  {/* Footer Controls */}
                  <div className="px-4 py-3 bg-[#070707]/40 border-t border-slate-950 flex items-center justify-between text-xs font-semibold">
                    <div className="flex items-center gap-4">
                      {/* Upvote heart button */}
                      <button 
                        onClick={() => upvoteSnippet(snip.id)}
                        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border transition-all ${
                          snip.isUpvoted 
                            ? 'bg-rose-950/20 border-rose-500/30 text-rose-500' 
                            : 'bg-transparent border-slate-900 text-slate-400 hover:text-rose-400'
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${snip.isUpvoted ? 'fill-rose-500' : ''}`} />
                        <span>{snip.upvotes}</span>
                      </button>

                      {/* Comments Toggle */}
                      <button 
                        onClick={() => setExpandedCommentsId(isCommentsExpanded ? null : snip.id)}
                        className={`flex items-center gap-1.5 text-slate-400 ${theme.overlayText} transition-colors`}
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>{snip.comments.length} Discussion</span>
                        {isCommentsExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      </button>
                    </div>

                    <button 
                      onClick={() => {
                        setActiveSnippetId(snip.id);
                        setActiveTab('playground');
                      }}
                      className={`flex items-center gap-1.5 ${theme.text} ${theme.textHover} transition-colors text-xs`}
                    >
                      <span>Sandbox Code</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>

                  {/* Comments Thread Expansion */}
                  {isCommentsExpanded && (
                    <div className="p-4 bg-[#020202] border-t border-slate-950 flex flex-col gap-3">
                      <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">Live Thread</span>
                      
                      {snip.comments.length === 0 ? (
                        <p className="text-[11px] text-slate-600 italic">No comments posted yet. Start the conversation below!</p>
                      ) : (
                        <div className="flex flex-col gap-2.5 max-h-48 overflow-y-auto pr-1 scrollbar-thin">
                          {snip.comments.map((comment) => (
                            <div key={comment.id} className="flex gap-2.5 items-start text-xs border-b border-slate-950/80 pb-2.5">
                              <img 
                                src={comment.avatar} 
                                alt={comment.author} 
                                className="w-6 h-6 rounded-full border border-slate-900 object-cover"
                                referrerPolicy="no-referrer"
                              />
                              <div className="flex-1">
                                <div className="flex items-center justify-between">
                                  <span className="font-semibold text-slate-300">{comment.author}</span>
                                  <span className="text-[9px] font-mono text-slate-600">{comment.timestamp}</span>
                                </div>
                                <p className="text-slate-400 leading-relaxed mt-0.5">{comment.text}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* New Comment Submission */}
                      <div className="flex gap-2 mt-1">
                        <input 
                          type="text" 
                          placeholder="Add to comment thread..."
                          value={newCommentText}
                          onChange={(e) => setNewCommentText(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && submitComment(snip.id)}
                          className="flex-1 bg-[#080808] border border-slate-900 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/40"
                        />
                        <button 
                          onClick={() => submitComment(snip.id)}
                          className="p-2 rounded-xl bg-cyan-950/20 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10 transition-colors"
                        >
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )
      )}
    </div>
  );
};
