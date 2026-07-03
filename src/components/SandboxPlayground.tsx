import React, { useState, useEffect } from 'react';
import { useSnippetStore } from '../store';
import { 
  Terminal as TermIcon, 
  Play, 
  Trash2, 
  Sliders, 
  Code2, 
  Layers, 
  Sparkles, 
  MousePointer, 
  CircleDot,
  GitBranch,
  Database,
  Palette,
  Check,
  Flame,
  FileCode,
  Copy,
  Zap,
  RefreshCw,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';

export const SandboxPlayground: React.FC = () => {
  const { 
    snippets,
    blueprints,
    activeSnippetId,
    activeBlueprintId,
    activeBlueprintFileIndex,
    setActiveBlueprintFileIndex,
    playgroundCode, 
    setPlaygroundCode, 
    playgroundLanguage, 
    setPlaygroundLanguage,
    terminalOutput,
    isRunningCode,
    runCodeSimulated,
    clearTerminal,
    addToast
  } = useSnippetStore();

  const [stressFactor, setStressFactor] = useState(1);
  const [lineCount, setLineCount] = useState(1);

  // New features based on snippets.live Product definition
  const [activeSpecTab, setActiveSpecTab] = useState<'diagnostics' | 'blueprint' | 'tailwind'>('diagnostics');
  const [injectError, setInjectError] = useState(false);
  const [terminalMode, setTerminalMode] = useState<'compile' | 'git'>('compile');
  const [hasCompileError, setHasCompileError] = useState(false);
  const [isFixing, setIsFixing] = useState(false);
  const [copiedText, setCopiedText] = useState<'blueprint' | 'tailwind' | null>(null);

  // Custom Git Terminal State
  const [gitLogs, setGitLogs] = useState<string[]>([
    '[SYSTEM] Git Bash shell initialized.',
    '[SYSTEM] Bound to origin: https://github.com/snippets/live.git'
  ]);

  const getLanguageAccent = (lang: string) => {
    switch (lang.toLowerCase()) {
      case 'typescript': return {
        accent: 'blue',
        border: 'border-blue-500/20',
        activeBorder: 'border-blue-500/30 shadow-lg shadow-blue-500/5',
        text: 'text-blue-400',
        bg: 'bg-blue-950/20',
        accentClass: 'accent-blue-500',
        buttonGrad: 'from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white shadow-blue-500/10',
        pingColor: 'bg-blue-400',
        iconColor: 'text-blue-400'
      };
      case 'javascript': return {
        accent: 'yellow',
        border: 'border-yellow-500/20',
        activeBorder: 'border-yellow-500/30 shadow-lg shadow-yellow-500/5',
        text: 'text-yellow-400',
        bg: 'bg-yellow-950/20',
        accentClass: 'accent-yellow-500',
        buttonGrad: 'from-yellow-500 to-amber-500 hover:from-yellow-400 hover:to-amber-400 text-black shadow-yellow-500/10',
        pingColor: 'bg-yellow-400',
        iconColor: 'text-yellow-400'
      };
      case 'python': return {
        accent: 'teal',
        border: 'border-teal-500/20',
        activeBorder: 'border-teal-500/30 shadow-lg shadow-teal-500/5',
        text: 'text-teal-400',
        bg: 'bg-teal-950/20',
        accentClass: 'accent-teal-500',
        buttonGrad: 'from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-black shadow-teal-500/10',
        pingColor: 'bg-teal-400',
        iconColor: 'text-teal-400'
      };
      case 'rust': return {
        accent: 'orange',
        border: 'border-orange-500/20',
        activeBorder: 'border-orange-500/30 shadow-lg shadow-orange-500/5',
        text: 'text-orange-400',
        bg: 'bg-orange-950/20',
        accentClass: 'accent-orange-500',
        buttonGrad: 'from-orange-500 to-red-500 hover:from-orange-400 hover:to-red-400 text-white shadow-orange-500/10',
        pingColor: 'bg-orange-400',
        iconColor: 'text-orange-400'
      };
      case 'css': return {
        accent: 'pink',
        border: 'border-pink-500/20',
        activeBorder: 'border-pink-500/30 shadow-lg shadow-pink-500/5',
        text: 'text-pink-400',
        bg: 'bg-pink-950/20',
        accentClass: 'accent-pink-500',
        buttonGrad: 'from-pink-500 to-rose-500 hover:from-pink-400 hover:to-rose-400 text-white shadow-pink-500/10',
        pingColor: 'bg-pink-400',
        iconColor: 'text-pink-400'
      };
      default: return {
        accent: 'cyan',
        border: 'border-cyan-500/20',
        activeBorder: 'border-cyan-500/30 shadow-lg shadow-cyan-500/5',
        text: 'text-cyan-400',
        bg: 'bg-cyan-950/20',
        accentClass: 'accent-cyan-500',
        buttonGrad: 'from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-black shadow-cyan-500/10',
        pingColor: 'bg-cyan-400',
        iconColor: 'text-cyan-400'
      };
    }
  };

  const accent = getLanguageAccent(playgroundLanguage);

  // Sync active snippet code when component loads
  useEffect(() => {
    const lines = playgroundCode.split('\n').length;
    setLineCount(Math.max(lines, 1));
  }, [playgroundCode]);

  const handleCodeChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setPlaygroundCode(val);
    const lines = val.split('\n').length;
    setLineCount(Math.max(lines, 1));
  };

  const executeSandbox = () => {
    if (injectError) {
      setHasCompileError(true);
      addToast('Critical Compilation Error Detected!', 'warning');
      
      // Manually trigger error outputs in the store
      const initialLogs = [
        `[BUILD] Compiling playground sandbox with Target: ${playgroundLanguage.toUpperCase()}...`,
        `[SYSTEM] Booting secure isolated hypervisor...`,
        `[ERROR] RED COLOR TEXT Syntax break detected in Active Workspace!`,
        `[ERROR] ReferenceError: isAllowed is not defined in App.tsx:42`,
        `[ERROR] Compilation failed. 1 layout break, 0 warnings.`
      ];
      // Append logs to terminal
      useSnippetStore.setState((state) => ({
        terminalOutput: [...state.terminalOutput, ...initialLogs]
      }));
    } else {
      setHasCompileError(false);
      runCodeSimulated();
      addToast(`Initiating Sandbox VM (Stress factor: ${stressFactor}x)`, 'info');
    }
  };

  // Safe Fix-It Loop Implementation
  const applyAIHotfix = () => {
    setIsFixing(true);
    addToast('Contacting Gemini prompt-caching pipeline (90% cost reduction)...', 'info');
    
    setTimeout(() => {
      // Fix code by adding isAllowed rate limit mock check if it is missing
      const fixPattern = `\n\n// AI INJECTED HOTFIX: Rate Limiting validation\nexport const isAllowed = (client: string): boolean => {\n  console.log("[SYSTEM] checking rate bounds for client:", client);\n  return true;\n};\n`;
      
      if (!playgroundCode.includes('isAllowed')) {
        setPlaygroundCode(playgroundCode + fixPattern);
      }
      
      // Append healing messages to terminal
      const healingLogs = [
        `[SYSTEM] Hotfix requested on Gemini cost-optimized logical engine...`,
        `[SYSTEM] Trapping error context: "ReferenceError: isAllowed is not defined"`,
        `[AI REPAIR] Applying atomic hotfix repair block to ${playgroundLanguage === 'typescript' ? 'App.tsx' : 'app.js'}...`,
        `[AI REPAIR] Injected rate limit verification interceptor 'isAllowed(client)'`,
        `[SUCCESS] Compilation re-triggered... green status code 0.`,
        `[SUCCESS] VM online & sandbox running perfectly.`
      ];
      
      useSnippetStore.setState((state) => ({
        terminalOutput: [...state.terminalOutput, ...healingLogs]
      }));
      
      setHasCompileError(false);
      setInjectError(false);
      setIsFixing(false);
      addToast('Sandbox Hotfix applied successfully!', 'success');
    }, 1500);
  };

  // Git Bash Action logs generator
  const runGitBashCommand = (cmd: 'clone' | 'checkout' | 'commit' | 'push') => {
    let newLogs: string[] = [];
    switch (cmd) {
      case 'clone':
        newLogs = [
          `[GIT] git clone https://github.com/snippets/live.git`,
          `[GIT] Cloning into 'snippets-live-runtime'...`,
          `[GIT] remote: Enumerating objects: 124, done.`,
          `[GIT] remote: Counting objects: 100% (124/124), done.`,
          `[GIT] Receiving objects: 100% (124/124), 84.12 KiB | 2.10 MiB/s, done.`,
          `[SUCCESS] Clone complete. Isolated multi-file repository imported successfully.`
        ];
        break;
      case 'checkout':
        newLogs = [
          `[GIT] git checkout -b dev-sandbox-patch-1`,
          `[SYSTEM] Switched to a new branch 'dev-sandbox-patch-1'`,
          `[SYSTEM] Ready for staging files in drive-thru testing loop.`
        ];
        break;
      case 'commit':
        newLogs = [
          `[GIT] git commit -am "hotfix: resolve isAllowed rate-limit"`,
          `[GIT] [dev-sandbox-patch-1 4b3d7a9] hotfix: resolve isAllowed rate-limit`,
          `[GIT]  1 file changed, 6 insertions(+), 1 deletion(-)`
        ];
        break;
      case 'push':
        newLogs = [
          `[GIT] git push origin dev-sandbox-patch-1`,
          `[GIT] Enumerating objects: 5, done.`,
          `[GIT] Writing objects: 100% (3/3), 415 bytes | 415.00 KiB/s, done.`,
          `[SUCCESS] Change-set pushed successfully to origin/dev-sandbox-patch-1!`
        ];
        break;
    }
    setGitLogs((prev) => [...prev, ...newLogs]);
    addToast(`Git Command Completed`, 'success');
  };

  // Multi-File Code Blueprint Schema Definition
  const blueprintSchema = {
    "$schema": "https://json-schema.org/draft/2020-12/schema",
    "title": "MultiFileCodeBlueprint",
    "description": "Grouped component tree represents cohesive multi-file blueprints (frontend, backend API endpoint, and middleware).",
    "type": "object",
    "required": ["id", "title", "files", "entrypoint"],
    "properties": {
      "id": { "type": "string", "format": "uuid" },
      "title": { "type": "string" },
      "description": { "type": "string" },
      "entrypoint": { "type": "string", "default": "src/App.tsx" },
      "files": {
        "type": "array",
        "items": {
          "type": "object",
          "required": ["path", "content", "language"],
          "properties": {
            "path": { "type": "string", "example": "src/middleware/rateLimit.ts" },
            "content": { "type": "string" },
            "language": { "type": "string", "enum": ["typescript", "javascript", "python", "rust"] }
          }
        }
      },
      "env": {
        "type": "object",
        "additionalProperties": { "type": "string" }
      }
    }
  };

  // Tailwind Extensions definition
  const tailwindExtensions = `// tailwind.config.js - Custom High-Contrast Language Hue Systems
module.exports = {
  theme: {
    extend: {
      colors: {
        brand: {
          red: {
            active: '#FF3B30',      // Crimson
            idle: 'rgba(255, 59, 48, 0.15)',
            border: 'rgba(255, 59, 48, 0.3)'
          },
          blue: {
            active: '#00D2FF',     // Neon Sky-Blue
            idle: 'rgba(0, 210, 255, 0.15)',
            border: 'rgba(0, 210, 255, 0.3)'
          },
          orange: {
            active: '#FF9500',   // Burnt Amber
            idle: 'rgba(255, 149, 0, 0.15)',
            border: 'rgba(255, 149, 0, 0.3)'
          },
          green: {
            active: '#34C759',    // Electric Lime Green
            idle: 'rgba(52, 199, 89, 0.15)',
            border: 'rgba(52, 199, 89, 0.3)'
          }
        }
      }
    }
  }
}`;

  const copyToClipboard = (text: string, type: 'blueprint' | 'tailwind') => {
    navigator.clipboard.writeText(text);
    setCopiedText(type);
    addToast(`${type === 'blueprint' ? 'JSON Blueprint Schema' : 'Tailwind Config Extensions'} copied!`, 'copy');
    setTimeout(() => setCopiedText(null), 2000);
  };

  return (
    <div id="playground-container" className="flex-1 p-6 overflow-y-auto scrollbar-thin flex flex-col gap-5 select-none bg-[#030303]/40">
      
      {/* Sandbox Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-sans font-semibold tracking-tight text-white flex items-center gap-2">
            Interactive Code Sandbox
            <span className={`w-2.5 h-2.5 rounded-full ${accent.pingColor} animate-ping`} />
          </h2>
          <p className="text-xs text-slate-500 mt-1">Write, compile, and performance-test code snippets directly in a high-fidelity isolated browser sandbox.</p>
        </div>
        
        {/* Active Session Info */}
        <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl border border-slate-900 bg-black/40">
          <CircleDot className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-[10px] font-mono text-slate-300">Port 3000 Node Sandbox</span>
        </div>
      </div>

      {/* Editor & Control layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 flex-1 min-h-[480px]">
        
        {/* Editor Block (Occupies 2 columns) */}
        <div className={`lg:col-span-2 flex flex-col rounded-2xl border ${accent.activeBorder} bg-[#050505]/75 overflow-hidden shadow-2xl transition-all duration-300`}>
          
          {/* Editor Header controls */}
          <div className="px-4 py-3 border-b border-slate-950 bg-[#020202] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Code2 className={`w-4 h-4 ${accent.text}`} />
              <span className="text-xs font-semibold text-slate-300">Live Workspace Editor</span>
            </div>

            <div className="flex items-center gap-2">
              {/* Language Picker */}
              <select 
                value={playgroundLanguage}
                onChange={(e) => setPlaygroundLanguage(e.target.value)}
                className="bg-[#0c0c0c] border border-slate-900 rounded-lg px-2.5 py-1 text-[11px] font-mono text-slate-300 focus:outline-none focus:border-cyan-500/40"
              >
                <option value="typescript">TypeScript (TS)</option>
                <option value="javascript">JavaScript (JS)</option>
                <option value="python">Python (Py)</option>
                <option value="rust">Rust (Rs)</option>
                <option value="css">CSS stylesheet</option>
              </select>

              {/* Reset button */}
              <button 
                onClick={() => {
                  const active = snippets.find(s => s.id === activeSnippetId);
                  if (active) {
                    setPlaygroundCode(active.code);
                    addToast('Reset editor to original snippet.', 'info');
                  }
                }}
                className="text-[10px] font-mono text-slate-500 hover:text-white transition-colors px-2 py-1 hover:bg-slate-900 rounded-md border border-transparent hover:border-slate-800"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Multi-file Blueprint file tabs if active */}
          {activeBlueprintId && blueprints.find(b => b.id === activeBlueprintId) && (
            <div className="flex bg-[#070707] border-b border-slate-950 px-4 py-2 gap-1.5 overflow-x-auto scrollbar-none select-none shrink-0">
              {blueprints.find(b => b.id === activeBlueprintId)?.files.map((file, idx) => {
                const isFileActive = activeBlueprintFileIndex === idx;
                return (
                  <button
                    key={file.path}
                    onClick={() => {
                      setActiveBlueprintFileIndex(idx);
                      addToast(`Switched editor file: ${file.path}`, 'info');
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-mono transition-all duration-200 cursor-pointer border ${
                      isFileActive 
                        ? 'bg-brand-orange-dark/15 text-brand-orange-bright border-brand-orange/30 font-semibold shadow-md shadow-brand-orange/5' 
                        : 'text-slate-500 hover:text-slate-300 border-transparent hover:bg-slate-900/40'
                    }`}
                  >
                    <FileCode className={`w-3.5 h-3.5 ${isFileActive ? 'text-brand-orange' : 'text-slate-600'}`} />
                    <span>{file.path}</span>
                    {file.path === blueprints.find(b => b.id === activeBlueprintId)?.entryPoint && (
                      <span className="text-[8px] px-1 rounded bg-brand-orange-dark/20 text-brand-orange border border-brand-orange/20">entry</span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* IDE Content */}
          <div className="flex-1 flex overflow-hidden font-mono text-xs relative min-h-[300px]">
            {/* Gutter Line Numbers */}
            <div className="w-11 bg-black/40 border-r border-slate-950/80 p-3 flex flex-col text-right select-none text-slate-700 leading-normal font-mono">
              {Array.from({ length: lineCount }).map((_, index) => (
                <div key={index} className="h-[21px]">{index + 1}</div>
              ))}
            </div>

            {/* Input area */}
            <textarea
              value={playgroundCode}
              onChange={handleCodeChange}
              spellCheck="false"
              className="flex-1 p-3 bg-transparent text-slate-300 placeholder-slate-800 outline-none resize-none leading-normal font-mono text-xs scrollbar-thin select-text whitespace-pre overflow-x-auto"
              placeholder="// Write or edit your high-performance code snippet here..."
            />

            {/* AI Fixing Overlays / Scanning animation */}
            {isFixing && (
              <div className="absolute inset-0 bg-black/85 backdrop-blur-sm flex flex-col items-center justify-center gap-3">
                <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
                <div className="text-center">
                  <span className="text-xs font-sans text-white font-semibold block">Gemini Ingesting Compile Context...</span>
                  <span className="text-[10px] font-mono text-slate-500">Atomic repairs in progress • Prompt Caching Active</span>
                </div>
              </div>
            )}

            {/* Active Multiplayer cursors indicator */}
            <div className="absolute right-4 bottom-4 flex gap-1.5 p-1 px-2.5 rounded-lg bg-[#0a0a0a]/90 border border-slate-900 backdrop-blur-md text-[9px] font-mono text-slate-500 items-center select-none shadow-xl">
              <MousePointer className={`w-3 h-3 ${accent.text}`} />
              <span>Multiplayer Session (2 Active cursors)</span>
            </div>
          </div>
        </div>

        {/* Sandbox Simulation Sliders & Interactive Product Blueprints Spec Panel */}
        <div className="flex flex-col gap-4">
          
          {/* Performance Calibration */}
          <div className="p-4 bg-[#050505]/60 border border-slate-900 rounded-2xl flex flex-col gap-3">
            <h3 className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-slate-500" />
              <span>Sandbox Settings</span>
            </h3>

            {/* Stress Slider */}
            <div className="flex flex-col gap-1.5 py-1">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                <span>Concurrency Stress Factor:</span>
                <span className={`${accent.text} font-bold`}>{stressFactor}x</span>
              </div>
              <input 
                type="range" 
                min="1" 
                max="10" 
                step="1"
                value={stressFactor}
                onChange={(e) => setStressFactor(parseInt(e.target.value))}
                className={`w-full ${accent.accentClass} bg-[#0c0c0c] border border-slate-900 rounded-lg appearance-none h-1.5`}
              />
              <p className="text-[9px] text-slate-600 font-mono italic">Increase stress factor to test parallel worker capabilities and monitor CPU throttling.</p>
            </div>

            {/* Fail-it Injection Simulator Toggle */}
            <div className="flex items-center justify-between py-2 border-t border-slate-950/80 mt-1">
              <div className="flex flex-col">
                <span className="text-xs text-slate-300 font-semibold flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-rose-500" />
                  <span>Synthetic Error Injection</span>
                </span>
                <span className="text-[9px] font-mono text-slate-500">Triggers compilation failure logs</span>
              </div>
              <button 
                onClick={() => {
                  setInjectError(!injectError);
                  addToast(injectError ? 'Error Injection Disengaged' : 'Error Injection Engaged! Hit compile to trigger.', 'info');
                }}
                className={`w-12 h-6 rounded-full p-1 transition-all duration-300 ${injectError ? 'bg-rose-500/30 border border-rose-500/50' : 'bg-slate-950 border border-slate-800'}`}
              >
                <div className={`w-3.5 h-3.5 rounded-full transition-all duration-300 ${injectError ? 'translate-x-6 bg-rose-400' : 'bg-slate-700'}`} />
              </button>
            </div>

            <div className="flex flex-col gap-2 border-t border-slate-950/80 pt-3">
              <button
                onClick={executeSandbox}
                disabled={isRunningCode || isFixing}
                className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-xs transition-all shadow-lg cursor-pointer ${
                  isRunningCode 
                    ? 'bg-slate-950 text-slate-500 border border-slate-900 cursor-not-allowed' 
                    : `bg-gradient-to-tr ${accent.buttonGrad}`
                }`}
              >
                <Play className="w-3.5 h-3.5" />
                <span>{isRunningCode ? 'Compiling sandbox threads...' : 'Run Code Sandbox'}</span>
              </button>
            </div>
          </div>

          {/* Blueprint Specs Tab Container */}
          <div className="p-4 bg-[#050505]/60 border border-slate-900 rounded-2xl flex-1 flex flex-col min-h-[240px] overflow-hidden">
            
            {/* Spec Tab headers */}
            <div className="flex border-b border-slate-950 p-1 bg-[#020202] rounded-xl border border-slate-900 mb-3 gap-0.5 shrink-0">
              <button
                onClick={() => setActiveSpecTab('diagnostics')}
                className={`flex-1 py-1 px-2 rounded-lg text-[10px] font-semibold font-mono tracking-tight transition-all ${
                  activeSpecTab === 'diagnostics' 
                    ? 'bg-slate-900 text-white border border-slate-800' 
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                Diagnostics
              </button>
              <button
                onClick={() => setActiveSpecTab('blueprint')}
                className={`flex-1 py-1 px-2 rounded-lg text-[10px] font-semibold font-mono tracking-tight transition-all ${
                  activeSpecTab === 'blueprint' 
                    ? 'bg-slate-900 text-white border border-slate-800' 
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                JSON Schema
              </button>
              <button
                onClick={() => setActiveSpecTab('tailwind')}
                className={`flex-1 py-1 px-2 rounded-lg text-[10px] font-semibold font-mono tracking-tight transition-all ${
                  activeSpecTab === 'tailwind' 
                    ? 'bg-slate-900 text-white border border-slate-800' 
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                Tailwind.js
              </button>
            </div>

            {/* Spec Tab Contents */}
            <div className="flex-1 overflow-y-auto scrollbar-thin flex flex-col">
              
              {activeSpecTab === 'diagnostics' && (
                <div className="flex flex-col gap-2.5 text-[11px] font-mono text-slate-500">
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-0.5 flex items-center gap-1.5">
                    <CircleDot className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Sandbox Diagnostics</span>
                  </span>
                  
                  <div className="flex items-center justify-between">
                    <span>Hypervisor Engine:</span>
                    <span className="text-slate-300">V8 secure sandbox</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Memory Bounds:</span>
                    <span className="text-slate-300">512MB RAM cap</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Virtual CPU cores:</span>
                    <span className="text-slate-300">Intel Xeon vCPU</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>SSL Certification:</span>
                    <span className="text-emerald-400">ECDSA secured</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Public Routing:</span>
                    <span className="text-blue-400">gRPC streaming</span>
                  </div>

                  <div className="p-2 bg-slate-950 border border-slate-900/60 rounded-xl mt-2 flex flex-col gap-1.5">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Model Caching Policy</span>
                    <p className="text-[10px] text-slate-600 leading-normal font-sans">
                      Public code utilities ingest schema caching to slash API invocation costs by 85–90% on subsequent parallel runs.
                    </p>
                  </div>
                </div>
              )}

              {activeSpecTab === 'blueprint' && (
                <div className="flex-1 flex flex-col gap-2 relative">
                  <div className="flex items-center justify-between shrink-0">
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Database className="w-3.5 h-3.5 text-blue-400" />
                      <span>Blueprint JSON Schema</span>
                    </span>
                    <button
                      onClick={() => copyToClipboard(JSON.stringify(blueprintSchema, null, 2), 'blueprint')}
                      className="p-1 hover:bg-slate-900 text-slate-500 hover:text-white rounded-md transition-colors"
                      title="Copy schema JSON"
                    >
                      {copiedText === 'blueprint' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <div className="flex-1 p-2.5 bg-black/60 border border-slate-900 rounded-xl font-mono text-[9px] text-slate-400 overflow-x-auto whitespace-pre max-h-[170px] select-all">
                    {JSON.stringify(blueprintSchema, null, 2)}
                  </div>
                </div>
              )}

              {activeSpecTab === 'tailwind' && (
                <div className="flex-1 flex flex-col gap-2 relative">
                  <div className="flex items-center justify-between shrink-0">
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Palette className="w-3.5 h-3.5 text-orange-400" />
                      <span>Language Hues Config</span>
                    </span>
                    <button
                      onClick={() => copyToClipboard(tailwindExtensions, 'tailwind')}
                      className="p-1 hover:bg-slate-900 text-slate-500 hover:text-white rounded-md transition-colors"
                      title="Copy config snippets"
                    >
                      {copiedText === 'tailwind' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <div className="flex-1 p-2.5 bg-black/60 border border-slate-900 rounded-xl font-mono text-[9px] text-slate-400 overflow-x-auto whitespace-pre max-h-[170px] select-all">
                    {tailwindExtensions}
                  </div>
                </div>
              )}

            </div>
          </div>

        </div>
      </div>

      {/* Real-time AI Hotfix Banner for Safe Fix-it Loop */}
      {hasCompileError && (
        <div className="p-4 bg-rose-950/20 border border-rose-500/20 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in shadow-lg shadow-rose-950/15">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-rose-500/10 border border-rose-500/20 rounded-xl mt-0.5 shrink-0">
              <AlertTriangle className="w-4 h-4 text-rose-500 animate-pulse" />
            </div>
            <div>
              <span className="text-xs font-sans font-semibold text-white block">AI Copilot Diagnostics: 1 Compilation Failure Detected</span>
              <p className="text-[11px] text-slate-400 mt-0.5 font-mono leading-relaxed">
                ReferenceError: <span className="text-rose-400">isAllowed</span> is not defined. It seems the rate-limiting verification interceptor is missing in the primary blueprint.
              </p>
            </div>
          </div>
          <button 
            onClick={applyAIHotfix}
            disabled={isFixing}
            className="px-4 py-2.5 bg-gradient-to-tr from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-cyan-500/10 hover:shadow-cyan-500/20 flex items-center justify-center gap-1.5 shrink-0 transition-all cursor-pointer self-end sm:self-center"
          >
            <Zap className="w-3.5 h-3.5 animate-bounce" />
            <span>Apply Atomic Hotfix (90% off)</span>
          </button>
        </div>
      )}

      {/* Terminal Block with Mode Toggles */}
      <div className="rounded-2xl border border-slate-900 bg-[#020202] flex flex-col overflow-hidden min-h-[180px] max-h-[240px]">
        
        {/* Terminal Header & Toggles */}
        <div className="px-4 py-2.5 bg-black border-b border-slate-950 flex items-center justify-between">
          <div className="flex items-center gap-3">
            
            {/* Compile mode toggle */}
            <button
              onClick={() => {
                setTerminalMode('compile');
                addToast('Switched terminal to Compilation Console', 'info');
              }}
              className={`flex items-center gap-1.5 py-1 px-2.5 rounded-lg text-[10px] font-mono font-bold tracking-wider transition-all ${
                terminalMode === 'compile'
                  ? 'bg-slate-950 border border-slate-900 text-emerald-400'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <TermIcon className="w-3 h-3" />
              <span>COMPILE CONSOLE</span>
            </button>

            {/* Git bash mode toggle */}
            <button
              onClick={() => {
                setTerminalMode('git');
                addToast('Switched terminal to Git Bash Shell', 'info');
              }}
              className={`flex items-center gap-1.5 py-1 px-2.5 rounded-lg text-[10px] font-mono font-bold tracking-wider transition-all ${
                terminalMode === 'git'
                  ? 'bg-slate-950 border border-slate-900 text-blue-400'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <GitBranch className="w-3 h-3" />
              <span>GIT BASH SHELL</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {terminalMode === 'git' && (
              <div className="flex gap-1">
                <button 
                  onClick={() => runGitBashCommand('clone')} 
                  className="px-2 py-0.5 rounded bg-slate-950 hover:bg-slate-900 border border-slate-900 text-[9px] font-mono text-slate-400 hover:text-white"
                >
                  git clone
                </button>
                <button 
                  onClick={() => runGitBashCommand('checkout')} 
                  className="px-2 py-0.5 rounded bg-slate-950 hover:bg-slate-900 border border-slate-900 text-[9px] font-mono text-slate-400 hover:text-white"
                >
                  git checkout -b
                </button>
                <button 
                  onClick={() => runGitBashCommand('commit')} 
                  className="px-2 py-0.5 rounded bg-slate-950 hover:bg-slate-900 border border-slate-900 text-[9px] font-mono text-slate-400 hover:text-white"
                >
                  git commit
                </button>
                <button 
                  onClick={() => runGitBashCommand('push')} 
                  className="px-2 py-0.5 rounded bg-slate-950 hover:bg-slate-900 border border-slate-900 text-[9px] font-mono text-slate-400 hover:text-white animate-pulse"
                >
                  git push
                </button>
              </div>
            )}
            
            <button
              onClick={() => {
                if (terminalMode === 'compile') {
                  clearTerminal();
                } else {
                  setGitLogs([
                    '[SYSTEM] Git Bash shell wiped.',
                    '[SYSTEM] Bound to origin: https://github.com/snippets/live.git'
                  ]);
                  addToast('Git Terminal Log Wiped', 'info');
                }
              }}
              className="text-slate-600 hover:text-rose-400 transition-colors p-1 rounded hover:bg-slate-950"
              title="Wipe Logs"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Console outputs */}
        <div className="p-4 flex-1 overflow-y-auto font-mono text-[11px] leading-relaxed flex flex-col gap-1.5 scrollbar-thin">
          
          {terminalMode === 'compile' ? (
            // Compilation mode display
            terminalOutput.map((log, i) => {
              let logColor = 'text-emerald-400/90';
              if (log.startsWith('[SYSTEM]')) logColor = 'text-blue-400';
              if (log.startsWith('[BUILD]')) logColor = 'text-amber-500';
              if (log.startsWith('[ERROR]')) logColor = 'text-rose-500 font-semibold';
              if (log.startsWith('[SUCCESS]')) logColor = 'text-emerald-400 font-semibold';
              if (log.startsWith('[BENCHMARK]')) logColor = 'text-purple-400';
              if (log.startsWith('[AI HOTFIX]') || log.startsWith('[AI REPAIR]')) logColor = 'text-cyan-400 font-semibold';

              return (
                <div key={i} className={`flex items-start gap-1 ${logColor}`}>
                  <span className="text-slate-700 select-none">&gt;</span>
                  <span className="break-all">{log}</span>
                </div>
              );
            })
          ) : (
            // Git mode display
            gitLogs.map((log, i) => {
              let logColor = 'text-blue-300';
              if (log.startsWith('[SYSTEM]')) logColor = 'text-slate-500';
              if (log.startsWith('[SUCCESS]')) logColor = 'text-emerald-400 font-semibold';
              
              return (
                <div key={i} className={`flex items-start gap-1 ${logColor}`}>
                  <span className="text-slate-700 select-none">$</span>
                  <span className="break-all">{log}</span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
