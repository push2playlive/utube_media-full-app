import React, { useState } from 'react';
import { useSnippetStore } from '../store';
import { 
  Sparkles, 
  HelpCircle, 
  Zap, 
  RefreshCw, 
  Lock, 
  Terminal, 
  Code,
  FileSearch,
  BookOpen,
  LayoutGrid
} from 'lucide-react';

export const AISidebar: React.FC = () => {
  const { 
    snippets, 
    activeSnippetId,
    isAnalyzing,
    isRefactoring,
    aiAnalysis,
    aiRefactoring,
    setAIResult,
    setLoadingState,
    addToast
  } = useSnippetStore();

  const [activeAITab, setActiveAITab] = useState<'explain' | 'refactor'>('explain');

  const activeSnippet = snippets.find(s => s.id === activeSnippetId);

  const fetchAIExplanation = async () => {
    if (!activeSnippet) {
      addToast('Please select a code snippet first.', 'warning');
      return;
    }
    
    setLoadingState('analysis', true);
    setAIResult('analysis', null);
    addToast('Contacting Gemini 3.5 logical model...', 'info');

    try {
      const response = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: activeSnippet.code,
          language: activeSnippet.language,
          title: activeSnippet.title
        })
      });

      if (!response.ok) throw new Error('Explain request failed');
      const data = await response.json();
      setAIResult('analysis', data.explanation);
      addToast('Explanation loaded successfully.', 'success');
    } catch (e: any) {
      console.error(e);
      setAIResult('analysis', `### Execution Failed\n\nCould not fetch logic review. Ensure your network is online.`);
      addToast('Failed to contact logic node.', 'warning');
    } finally {
      setLoadingState('analysis', false);
    }
  };

  const fetchAIRefactor = async () => {
    if (!activeSnippet) {
      addToast('Please select a code snippet first.', 'warning');
      return;
    }

    setLoadingState('refactoring', true);
    setAIResult('refactoring', null);
    addToast('Generating optimized alternatives with Gemini...', 'info');

    try {
      const response = await fetch('/api/refactor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: activeSnippet.code,
          language: activeSnippet.language,
          title: activeSnippet.title
        })
      });

      if (!response.ok) throw new Error('Refactor request failed');
      const data = await response.json();
      setAIResult('refactoring', data.refactored);
      addToast('Optimization options generated successfully.', 'success');
    } catch (e: any) {
      console.error(e);
      setAIResult('refactoring', `### Refactoring Interrupted\n\nFailed to connect to the Gemini server endpoint.`);
      addToast('Failed to connect to refactor server.', 'warning');
    } finally {
      setLoadingState('refactoring', false);
    }
  };

  return (
    <div id="ai-assistant-panel" className="w-80 border-r border-slate-900 bg-[#191919] p-5 flex flex-col gap-5 h-full overflow-y-auto scrollbar-thin select-none">
      
      {/* Panel Header */}
      <div className="flex items-center gap-2 pb-1.5 border-b border-slate-950">
        <div className="p-1 rounded-lg bg-cyan-950/40 border border-cyan-500/20">
          <Sparkles className="w-4 h-4 text-cyan-400" />
        </div>
        <div>
          <span className="font-sans font-semibold text-white text-xs block">AI Copilot Assistant</span>
          <span className="text-[10px] font-mono text-slate-500 uppercase">Gemini 3.5 Intelligence</span>
        </div>
      </div>

      {activeSnippet ? (
        <div className="flex flex-col gap-4">
          
          {/* Active Snippet Overview card */}
          <div className="p-3 bg-slate-950 border border-slate-900 rounded-xl">
            <span className="text-[9px] font-mono text-cyan-400/80 tracking-wider uppercase font-semibold">Active Snippet Selection</span>
            <span className="text-xs font-semibold text-slate-200 block truncate mt-0.5">{activeSnippet.title}</span>
            <span className="text-[10px] font-mono text-slate-500 capitalize">{activeSnippet.language} • {activeSnippet.difficulty}</span>
          </div>

          {/* Assistant Action Toggles */}
          <div className="flex border-b border-slate-950 p-1 gap-1 bg-[#020202] rounded-xl border border-slate-900/60">
            <button
              onClick={() => setActiveAITab('explain')}
              className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${
                activeAITab === 'explain' 
                  ? 'bg-slate-900 text-white' 
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Logic Explain</span>
            </button>
            <button
              onClick={() => setActiveAITab('refactor')}
              className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${
                activeAITab === 'refactor' 
                  ? 'bg-slate-900 text-white' 
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Refactor & Opt</span>
            </button>
          </div>

          {/* Dynamic Panel view */}
          {activeAITab === 'explain' ? (
            <div className="flex flex-col gap-4">
              <button
                onClick={fetchAIExplanation}
                disabled={isAnalyzing}
                className="w-full py-2.5 rounded-xl text-xs font-semibold bg-cyan-950/20 hover:bg-cyan-950/40 text-cyan-400 border border-cyan-500/30 flex items-center justify-center gap-2 hover:border-cyan-500/50 transition-all duration-200 cursor-pointer"
              >
                <HelpCircle className="w-4 h-4 animate-pulse" />
                <span>{isAnalyzing ? 'Analyzing code sequence...' : 'Explain This Code'}</span>
              </button>

              {/* Skeleton or Output analysis */}
              {isAnalyzing && (
                <div className="flex flex-col gap-2.5 py-4">
                  <div className="h-4 bg-slate-900 rounded w-3/4 animate-pulse" />
                  <div className="h-3 bg-slate-950 rounded w-full animate-pulse" />
                  <div className="h-3 bg-slate-950 rounded w-5/6 animate-pulse" />
                  <div className="h-3 bg-slate-950 rounded w-full animate-pulse" />
                  <div className="h-3 bg-slate-950 rounded w-2/3 animate-pulse" />
                </div>
              )}

              {aiAnalysis ? (
                <div className="p-3.5 bg-black/40 border border-slate-950 rounded-xl max-h-[360px] overflow-y-auto scrollbar-thin text-xs text-slate-300 leading-relaxed font-sans flex flex-col gap-2 prose prose-invert select-text select-all">
                  {aiAnalysis.split('\n').map((line, idx) => {
                    if (line.startsWith('### ')) {
                      return <h4 key={idx} className="font-semibold text-slate-100 text-xs mt-2 border-b border-slate-950/80 pb-1">{line.replace('### ', '')}</h4>;
                    }
                    if (line.startsWith('- ')) {
                      return <li key={idx} className="list-disc ml-3 text-slate-400">{line.replace('- ', '')}</li>;
                    }
                    return <p key={idx}>{line}</p>;
                  })}
                </div>
              ) : (
                !isAnalyzing && (
                  <p className="text-[11px] text-slate-500 text-center py-6 leading-relaxed italic">Click **Explain This Code** to query Gemini 3.5 for step-by-step logic and time-complexity breakdowns.</p>
                )
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <button
                onClick={fetchAIRefactor}
                disabled={isRefactoring}
                className="w-full py-2.5 rounded-xl text-xs font-semibold bg-emerald-950/20 hover:bg-emerald-950/40 text-emerald-400 border border-emerald-500/30 flex items-center justify-center gap-2 hover:border-emerald-500/50 transition-all duration-200 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4 animate-spin-slow" />
                <span>{isRefactoring ? 'Generating alternatives...' : 'Optimize Code'}</span>
              </button>

              {/* Skeleton loader */}
              {isRefactoring && (
                <div className="flex flex-col gap-2.5 py-4">
                  <div className="h-4 bg-slate-900 rounded w-1/2 animate-pulse" />
                  <div className="h-3 bg-slate-950 rounded w-full animate-pulse" />
                  <div className="h-3 bg-slate-950 rounded w-full animate-pulse" />
                  <div className="h-3 bg-slate-950 rounded w-4/5 animate-pulse" />
                </div>
              )}

              {aiRefactoring ? (
                <div className="p-3.5 bg-black/40 border border-slate-950 rounded-xl max-h-[360px] overflow-y-auto scrollbar-thin text-xs text-slate-300 leading-relaxed font-sans flex flex-col gap-2 prose prose-invert select-text select-all">
                  {aiRefactoring.split('\n').map((line, idx) => {
                    if (line.startsWith('### ')) {
                      return <h4 key={idx} className="font-semibold text-slate-100 text-xs mt-2 border-b border-slate-950/80 pb-1">{line.replace('### ', '')}</h4>;
                    }
                    if (line.startsWith('```')) {
                      return null; // Suppress raw tick blocks in visual rendering
                    }
                    if (line.startsWith('- ')) {
                      return <li key={idx} className="list-disc ml-3 text-slate-400">{line.replace('- ', '')}</li>;
                    }
                    return <p key={idx}>{line}</p>;
                  })}
                </div>
              ) : (
                !isRefactoring && (
                  <p className="text-[11px] text-slate-500 text-center py-6 leading-relaxed italic">Click **Optimize Code** to generate alternative code structures designed to reduce memory usage and increase parallel execution speed.</p>
                )
              )}
            </div>
          )}

        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center p-6 border border-dashed border-slate-900 rounded-2xl">
          <Lock className="w-8 h-8 text-slate-700 mb-2" />
          <p className="text-xs text-slate-500 leading-relaxed">No snippet selected. Click any snippet title inside your grid workspace to activate the Gemini assistant.</p>
        </div>
      )}

    </div>
  );
};
