import React, { useState, useEffect, useRef } from "react";
import { Send, Bot, User, Sparkles, Check, HelpCircle, Mic } from "lucide-react";
import { useStore } from "../store";
import { motion, AnimatePresence } from "motion/react";
import VoiceVisualizer from "./VoiceVisualizer";

export default function BotTab() {
  const { themeColor, coinsBalance } = useStore();
  const [messages, setMessages] = useState([
    {
      id: "greet-1",
      sender: "bot",
      message: "👋 Greetings, Pioneer! I am **Utube AI Assist**, your Gemini-powered media concierge.\n\nI can analyze our 4K video pipelines, recommend synchronized lyrics tracks, or describe the 5-tier affiliate payouts structure for you!\n\nHere are some popular topics to explore:",
      suggestions: [
        "What lists of music are active?",
        "Explain the 5-Tier commissions",
        "How do I install the mobile PWA?",
        "Recommend a space flight documentary"
      ]
    }
  ]);

  const [inputVal, setInputVal] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showVoiceBotVisualizer, setShowVoiceBotVisualizer] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleVoiceInput = () => {
    setShowVoiceBotVisualizer(true);
  };

  const handleSendQuery = async (queryText: string) => {
    if (!queryText.trim()) return;

    const userMsg = {
      id: `usr-${Date.now()}`,
      sender: "user",
      message: queryText,
      suggestions: []
    };

    setMessages(prev => [...prev, userMsg]);
    setInputVal("");
    setIsTyping(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg].map(m => ({ sender: m.sender, content: m.message }))
        })
      });

      const data = await response.json();
      setIsTyping(false);

      if (response.ok) {
        setMessages(prev => [...prev, {
          id: `bot-${Date.now()}`,
          sender: "bot",
          message: data.content,
          suggestions: [
            "Explain the 5-Tier commissions",
            "What lists of music are active?"
          ]
        }]);
      } else {
        setMessages(prev => [...prev, {
          id: `err-${Date.now()}`,
          sender: "bot",
          message: `❌ Failed to query central AI hubs. Using offline caches.\n\n*Details: ${data.error || "Server response error"}*`,
          suggestions: []
        }]);
      }
    } catch (err: any) {
      setIsTyping(false);
      setMessages(prev => [...prev, {
        id: `err-${Date.now()}`,
        sender: "bot",
        message: `🤖 **Utube AI Helper (Offline Mode)**\n\n- Try double-clicking to heart-splash a **Vertical Short** video.\n- Claim free affiliate commissions in the **Studio Dashboard**.\n- Explore synced music lyrics by playing *Midnight Drive* on the **Music App**!\n\n*(Express Server reported offline fallback)*`,
        suggestions: []
      }]);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-2 text-white space-y-6">
      
      {/* HEADER CARD */}
      <div className="bg-zinc-900/60 p-4 rounded-2xl border border-white/5 backdrop-blur-sm flex justify-between items-start flex-wrap gap-3">
        <div>
          <h2 className="text-base font-heading font-bold text-white flex items-center gap-2">
            <Bot className="w-5 h-5" style={{ color: themeColor }} />
            Pioneer Gemini Helper AI
          </h2>
          <p className="text-[11px] text-zinc-400 mt-1">
            Talk naturally to receive streaming recommendations, explain structural commissions, or query platform parameters.
          </p>
        </div>
        <span className="text-[10px] font-mono bg-white/5 text-zinc-300 px-2 py-1 rounded">
          MODEL: GEMINI-2.5-FLASH
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Playbook index */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-zinc-90 w bg-black/45 p-4 rounded-2xl border border-white/5 flex flex-col justify-between h-full">
            <div className="space-y-3">
              <span className="text-[10px] font-mono tracking-wider text-zinc-400 font-bold block uppercase">Interactive Quick Guides</span>
              <p className="text-[11px] text-zinc-500 leading-relaxed">
                Our chatbot leverages server-side prompts to guide you perfectly across Utube Media's layouts and elements.
              </p>

              <div className="space-y-2">
                {[
                  "Are there any spaceships documentary?",
                  "Give me the 5-Tier percentage list",
                  "Explain how PWA offline cache works"
                ].map((sug) => (
                  <button
                    key={sug}
                    onClick={() => handleSendQuery(sug)}
                    className="w-full text-left p-2.5 rounded-xl bg-zinc-900 border border-white/5 hover:border-white/12 transition-all text-xs font-medium text-zinc-400 hover:text-white cursor-pointer"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 bg-zinc-900/40 border border-white/5 rounded-xl text-[9px] text-zinc-500 mt-4 leading-normal">
              Refill coins in the Coin Store using loyalty points anytime to buy exclusive creator emotes!
            </div>
          </div>
        </div>

        {/* Chat window panel */}
        <div className="lg:col-span-8 flex flex-col justify-between bg-zinc-900/60 border border-white/5 rounded-2xl min-h-[460px] overflow-hidden">
          
          <div className="px-4 py-3 border-b border-white/5 bg-zinc-950/40 flex items-center justify-between text-xs font-mono text-zinc-500">
            <span>GEMINI CORE CONNECTION</span>
            <span>BALANCE: {coinsBalance} PTS</span>
          </div>

          {/* Messages body stream */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[320px] scrollbar-none font-sans text-xs">
            {messages.map((m) => {
              const isBg = m.sender === "bot";
              return (
                <div key={m.id} className={`flex gap-3 max-w-[85%] ${isBg ? "mr-auto" : "ml-auto flex-row-reverse"}`}>
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center border shrink-0 ${isBg ? 'bg-zinc-800 border-white/10' : 'bg-pink-500 text-black'}`} style={{ backgroundColor: !isBg ? themeColor : undefined, color: !isBg ? '#000' : undefined }}>
                    {isBg ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>

                  <div className="space-y-2">
                    <div className={`p-3.5 rounded-2xl border font-sans leading-relaxed select-text ${isBg ? 'bg-zinc-950/40 border-white/5 text-zinc-300 rounded-tl-none' : 'bg-zinc-900 border-white/5 text-white rounded-tr-none'}`}>
                      {m.message.split("\n").map((line, idx) => {
                        let text = line;
                        let isHead = false;
                        if (line.startsWith("###") || line.startsWith("##")) {
                          isHead = true;
                          text = line.replace(/###|##/g, "").trim();
                        }
                        
                        return (
                          <p key={idx} className={`${isHead ? 'font-heading font-bold text-white text-xs mt-2 mb-1' : 'mb-1.5 [&:last-child]:mb-0'}`}>
                            {line.includes("**") ? (
                              <span dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                            ) : text}
                          </p>
                        );
                      })}
                    </div>

                    {/* Suggestions list */}
                    {isBg && m.suggestions && m.suggestions.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {m.suggestions.map((sug) => (
                          <button
                            key={sug}
                            onClick={() => handleSendQuery(sug)}
                            className="px-2.5 py-1 rounded-full border border-white/5 bg-zinc-900 text-[10px] text-zinc-400 hover:text-white"
                          >
                            {sug}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex gap-3 max-w-[85%] mr-auto">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center border bg-zinc-800 border-white/10 shrink-0">
                  <Bot className="w-4 h-4 animate-pulse" />
                </div>
                <div className="p-3 bg-zinc-950/40 border border-white/5 text-zinc-400 rounded-2xl rounded-tl-none text-xs flex gap-1">
                  <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }}></span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Submission Input box */}
          <div className="p-3 border-t border-white/5 bg-zinc-950/40 flex gap-2 items-center">
            <div className="relative flex-grow">
              <input 
                type="text" 
                placeholder="Ask anything about 4K loops, PWA, or affiliate trees..."
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSendQuery(inputVal);
                }}
                className="w-full bg-zinc-900 border border-white/5 rounded-xl pl-3 pr-10 py-2.5 text-xs text-white outline-none focus:border-white/20 transition-all font-sans"
              />
              <button
                type="button"
                onClick={handleVoiceInput}
                className={`absolute right-2.5 top-2 p-1 rounded-lg transition-all ${
                  showVoiceBotVisualizer 
                    ? 'text-rose-400 bg-rose-500/10 animate-pulse' 
                    : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5'
                }`}
                title="Voice Input (Speech API)"
              >
                <Mic className="w-4 h-4" />
              </button>
            </div>
            <button 
              onClick={() => handleSendQuery(inputVal)}
              className="p-2 py-2 rounded-xl font-semibold text-xs text-black cursor-pointer h-9 shrink-0 flex items-center justify-center"
              style={{ backgroundColor: themeColor }}
            >
              Send
            </button>
          </div>

        </div>

      </div>

      <VoiceVisualizer
        isOpen={showVoiceBotVisualizer}
        onClose={() => setShowVoiceBotVisualizer(false)}
        onTranscript={(text) => {
          setInputVal(text);
          useStore.getState().addToast(`Captured voice query: "${text}"`, "success");
        }}
        title="Bot Voice Assistant"
      />

    </div>
  );
}
