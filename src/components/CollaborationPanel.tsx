import React, { useState, useRef, useEffect } from 'react';
import { useSnippetStore } from '../store';
import { Send, Users, Star, Award, Sparkles, Terminal, FileText } from 'lucide-react';

export const CollaborationPanel: React.FC = () => {
  const { chats, sendChatMessage, authors, addToast } = useSnippetStore();
  const [typedMessage, setTypedMessage] = useState('');
  const [scratchpadText, setScratchpadText] = useState(
`### Snippets.live Markdown Preview
*Draft documentation or take notes here!*

- **O(1)** Complexity matches
- Swapping to \`Redis\` yields 150k rps
- Run code directly on Sandbox ⚡`
  );
  const [activeSideTab, setActiveSideTab] = useState<'chat' | 'authors' | 'docs'>('chat');
  
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chats, activeSideTab]);

  const handleSendMessage = () => {
    if (!typedMessage.trim()) return;
    sendChatMessage(typedMessage.trim(), 'DevYou', 'React');
    setTypedMessage('');
    addToast('Message posted to developer sync.', 'success');
  };

  return (
    <div id="collab-panel-container" className="w-80 border-l border-slate-900 bg-[#191919] flex flex-col h-full overflow-hidden select-none">
      
      {/* Side Panel Headers */}
      <div className="flex border-b border-slate-900 p-2 gap-1 bg-[#020202]">
        <button
          onClick={() => setActiveSideTab('chat')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all ${
            activeSideTab === 'chat' 
              ? 'bg-slate-900 text-white border border-slate-800' 
              : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Chat</span>
        </button>
        <button
          onClick={() => setActiveSideTab('authors')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all ${
            activeSideTab === 'authors' 
              ? 'bg-slate-900 text-white border border-slate-800' 
              : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          <span>Creators</span>
        </button>
        <button
          onClick={() => setActiveSideTab('docs')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all ${
            activeSideTab === 'docs' 
              ? 'bg-slate-900 text-white border border-slate-800' 
              : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Scratch</span>
        </button>
      </div>

      {/* Main Panel Content Area */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 scrollbar-thin">
        {activeSideTab === 'chat' && (
          <div className="flex flex-col h-full overflow-hidden">
            <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-3 scrollbar-thin">
              {chats.map((chat) => (
                <div key={chat.id} className="flex gap-2.5 items-start text-xs bg-[#080808]/40 border border-slate-950 p-2.5 rounded-xl hover:border-slate-900/40 transition-colors">
                  <img 
                    src={chat.avatar} 
                    alt={chat.sender} 
                    className="w-6 h-6 rounded-full border border-slate-900 object-cover mt-0.5"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1">
                        <span className="font-semibold text-slate-300 truncate max-w-[100px]">{chat.sender}</span>
                        {chat.languageBadge && (
                          <span className="text-[8px] font-mono font-bold bg-slate-950 border border-slate-900 text-cyan-400 px-1 rounded">
                            {chat.languageBadge}
                          </span>
                        )}
                      </div>
                      <span className="text-[9px] font-mono text-slate-600 shrink-0">{chat.timestamp}</span>
                    </div>
                    <p className="text-slate-400 leading-relaxed mt-1 text-xs break-words">{chat.message}</p>
                  </div>
                </div>
              ))}
              <div ref={chatBottomRef} />
            </div>

            {/* Chat Input */}
            <div className="flex gap-2 mt-4 pt-3 border-t border-slate-950">
              <input
                type="text"
                placeholder="Message active developers..."
                value={typedMessage}
                onChange={(e) => setTypedMessage(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                className="flex-1 bg-[#0a0a0a] border border-slate-900 rounded-xl px-3 py-2.5 text-xs text-slate-300 placeholder-slate-600 focus:outline-none focus:border-cyan-500/40"
              />
              <button 
                onClick={handleSendMessage}
                className="p-2.5 rounded-xl bg-cyan-950/20 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10 transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {activeSideTab === 'authors' && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between text-[10px] font-mono font-bold text-slate-500 tracking-wider uppercase mb-1">
              <span>Trending Authors</span>
              <span className="text-cyan-500">Weekly Stars</span>
            </div>
            
            {authors.map((author) => (
              <div key={author.name} className="flex items-center justify-between p-3 bg-[#080808]/50 border border-slate-950 hover:border-slate-900 rounded-xl transition-all group">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative shrink-0">
                    <img 
                      src={author.avatar} 
                      alt={author.name} 
                      className="w-8 h-8 rounded-full border border-slate-900 object-cover"
                      referrerPolicy="no-referrer"
                    />
                    {author.isLive && (
                      <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-cyan-400 border border-black animate-pulse" title="Active on Playground" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-semibold text-slate-300 truncate block group-hover:text-cyan-400 transition-colors">{author.name}</span>
                    <span className="text-[10px] text-slate-500 font-mono">{author.snippetsCount} Published</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 bg-cyan-950/20 border border-cyan-500/10 px-2 py-1 rounded-lg shrink-0">
                  <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                  <span className="text-[10px] font-mono text-cyan-400 font-bold">{author.totalStars}</span>
                </div>
              </div>
            ))}

            <div className="p-3 border border-dashed border-slate-900 rounded-xl bg-[#030303]/40 flex items-center gap-2 mt-2">
              <Sparkles className="w-4 h-4 text-cyan-500 shrink-0" />
              <p className="text-[10px] text-slate-500 font-sans leading-relaxed">Top authors gain verification badges and receive automatic priority rankings inside workspace searches.</p>
            </div>
          </div>
        )}

        {activeSideTab === 'docs' && (
          <div className="flex flex-col h-full gap-3">
            <span className="text-[10px] font-mono font-bold text-slate-500 tracking-wider uppercase">Interactive Scratchpad</span>
            <textarea
              value={scratchpadText}
              onChange={(e) => setScratchpadText(e.target.value)}
              className="flex-1 w-full bg-[#030303] border border-slate-900 rounded-xl p-3 text-[11px] font-mono text-slate-400 placeholder-slate-700 resize-none focus:outline-none focus:border-slate-800 scrollbar-thin h-64"
              placeholder="Paste rich markdown notes here..."
            />
            
            {/* Live Render Output */}
            <div className="p-3.5 bg-[#080808]/50 border border-slate-950 rounded-xl flex flex-col gap-1.5">
              <div className="flex items-center gap-1 text-[9px] font-mono text-slate-500">
                <Terminal className="w-3 h-3" />
                <span>Doc Render Preview</span>
              </div>
              <div className="text-[11px] text-slate-300 leading-relaxed font-sans prose prose-invert">
                {scratchpadText.split('\n').map((line, idx) => {
                  if (line.startsWith('### ')) {
                    return <h3 key={idx} className="font-bold text-slate-100 text-xs mt-1">{line.replace('### ', '')}</h3>;
                  }
                  if (line.startsWith('- ')) {
                    return <li key={idx} className="list-disc ml-3 text-slate-400">{line.replace('- ', '')}</li>;
                  }
                  return <p key={idx}>{line}</p>;
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
