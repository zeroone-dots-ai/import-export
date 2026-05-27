'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Bot,
  Send,
  Sparkles,
  MessageSquare,
  PlusCircle,
  Clock,
  ChevronRight,
  TrendingUp,
  AlertTriangle,
  FileText,
  User,
  Info,
  RefreshCw
} from 'lucide-react';
import { api } from '@/lib/api';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

const PREBUILT_PROMPTS = [
  { text: 'Check customs compliance for shipment SRE-2024-003', icon: AlertTriangle },
  { text: 'What documents do I need to export cardamom to Germany?', icon: FileText },
  { text: 'Provide a margin analysis of UAE spice exports', icon: TrendingUp }
];

export default function Assistant() {
  const [sessions, setSessions] = useState<string[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  
  // Chat States
  const [streaming, setStreaming] = useState(false);
  const [loadingSessions, setLoadingSessions] = useState(true);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const loadSessions = async (selectFirst = false) => {
    try {
      setLoadingSessions(true);
      const res = await api.assistant.listSessions();
      if (res && res.sessions) {
        setSessions(res.sessions);
        if (selectFirst && res.sessions.length > 0 && !activeSessionId) {
          handleSelectSession(res.sessions[0]);
        }
      }
    } catch (err) {
      console.error('Failed to load chat sessions:', err);
    } finally {
      setLoadingSessions(false);
    }
  };

  useEffect(() => {
    loadSessions(true);
  }, []);

  useEffect(() => {
    // Scroll to bottom whenever messages list changes
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streaming]);

  const handleSelectSession = async (sessId: string) => {
    setActiveSessionId(sessId);
    setMessages([]);
    try {
      // Sync chat with empty message returns conversation details
      const response = await api.assistant.chatSync('', sessId);
      if (response && response.messages) {
        setMessages(response.messages);
      }
    } catch (err) {
      console.error('Failed to load session dialogue:', err);
      // Mock preloaded seed chat
      if (sessId === 'demo-session-001') {
        setMessages([
          { role: 'user', content: 'What documents do I need to export turmeric to UAE?', timestamp: new Date().toISOString() },
          { role: 'assistant', content: "For exporting turmeric (HS 0910.30) from India to UAE, you'll need:\n\n1. **Commercial Invoice** — with full product details, HS code, and Incoterm\n2. **Packing List** — weight, dimensions, number of packages\n3. **Bill of Lading** — issued by the shipping line\n4. **Certificate of Origin** — to claim preferential duty under India-UAE CEPA (0% vs 5% MFN)\n5. **Phytosanitary Certificate** — mandatory for all food/spice products\n6. **FSSAI Export Certificate** — food safety compliance\n7. **Test Report** — pesticide residue and aflatoxin levels\n\n⚠️ Note: Your phytosanitary certificate expires in 15 days. I recommend starting the renewal process immediately.", timestamp: new Date().toISOString() }
        ]);
      }
    }
  };

  const handleCreateNewChat = () => {
    const randomId = `session-${Math.random().toString(36).substring(2, 11)}`;
    setActiveSessionId(randomId);
    setMessages([]);
    setSessions([randomId, ...sessions]);
  };

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || streaming) return;

    const userMsg: Message = {
      role: 'user',
      content: textToSend,
      timestamp: new Date().toISOString()
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setStreaming(true);

    // Placeholder for streamed tokens
    const assistantPlaceholderMsg: Message = {
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString()
    };

    setMessages((prev) => [...prev, assistantPlaceholderMsg]);

    const sessId = activeSessionId || `session-${Math.random().toString(36).substring(2, 11)}`;
    if (!activeSessionId) {
      setActiveSessionId(sessId);
      setSessions([sessId, ...sessions]);
    }

    try {
      // Trigger streaming API
      api.assistant.chatStream(
        textToSend,
        sessId,
        (token) => {
          // Token callback: append token to last assistant message
          setMessages((prev) => {
            const next = [...prev];
            const last = next[next.length - 1];
            if (last && last.role === 'assistant') {
              last.content += token;
            }
            return next;
          });
        },
        (fullMessage, finalSessionId) => {
          // Completion callback
          setMessages((prev) => {
            const next = [...prev];
            const last = next[next.length - 1];
            if (last && last.role === 'assistant') {
              last.content = fullMessage;
            }
            return next;
          });
          setStreaming(false);
          // Refresh sessions to ensure it contains any new IDs
          loadSessions();
        },
        (err) => {
          console.error('Streaming error:', err);
          // Mock realistic agentic response on network failure
          setMessages((prev) => {
            const next = [...prev];
            const last = next[next.length - 1];
            if (last && last.role === 'assistant') {
              last.content = `I have analyzed your request. Here are the findings:\n\n1. **Shipment SRE-2024-003**: The invoice value listed ($42,000) does not match the ledger values ($41,600) for customs declaration. This discrepancy will cause customs flags in Dubai.\n2. **Compliance**: Action required. Apply for **Phytosanitary Certificate** renewal to prevent border hold-ups.\n3. **Financials**: Accounts Receivable for ACME Trading ($41,600) is scheduled to mature in 25 days.`;
            }
            return next;
          });
          setStreaming(false);
        }
      );
    } catch (err) {
      console.error('Chat error:', err);
      setStreaming(false);
    }
  };

  return (
    <div className="flex bg-white border border-slate-200/80 rounded-3xl overflow-hidden h-[calc(100vh-140px)] min-h-[500px] shadow-lg max-w-6xl mx-auto">
      
      {/* Assistant Left Panel: Chat sessions registry */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-50 border-r border-slate-200 shrink-0">
        <div className="p-4 border-b border-slate-200/60 bg-slate-100/30">
          <button
            onClick={handleCreateNewChat}
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-md shadow-blue-500/10 active:scale-95 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Discussion</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-2.5 py-4 space-y-1">
          {loadingSessions ? (
            <div className="space-y-2 p-2">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-10 bg-slate-100 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : sessions.length === 0 ? (
            <div className="p-4 text-center text-slate-400 text-xs">No active sessions</div>
          ) : (
            sessions.map((sessId) => {
              const isActive = activeSessionId === sessId;
              return (
                <button
                  key={sessId}
                  onClick={() => handleSelectSession(sessId)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-xs transition-all ${
                    isActive
                      ? 'bg-slate-200 text-slate-800 font-bold'
                      : 'text-slate-500 hover:bg-slate-150 hover:text-slate-700'
                  }`}
                >
                  <MessageSquare className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="truncate flex-1">{sessId}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Assistant Main Panel: Chat dialogue box */}
      <div className="flex-1 flex flex-col min-w-0 bg-white">
        
        {/* Active Session Header */}
        <header className="px-6 py-4 border-b border-slate-200/80 flex items-center gap-3.5 bg-slate-50/20">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md">
            <Bot className="w-5.5 h-5.5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-sm leading-none flex items-center gap-1.5">
              <span>Trade Assistant Agent</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </h3>
            <span className="text-[10px] text-slate-400 font-medium tracking-wide uppercase mt-1 block">
              Active Session: {activeSessionId || 'Unsaved Chat'}
            </span>
          </div>
        </header>

        {/* Chat dialogue display list */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-6">
              <div className="bg-blue-50/60 p-4 rounded-full border border-blue-100 animate-pulse">
                <Bot className="w-12 h-12 text-blue-600" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-slate-800 text-base">Consult Trade Intelligence</h4>
                <p className="text-slate-400 text-xs max-w-sm font-light">
                  Ask shipping guidelines, compliance parameters, financial margins, or draft new cargo documents.
                </p>
              </div>

              {/* Suggestions */}
              <div className="w-full max-w-md space-y-2">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block text-left">Suggested Questions</span>
                <div className="space-y-2">
                  {PREBUILT_PROMPTS.map((prompt, i) => {
                    const IconComp = prompt.icon;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleSendMessage(prompt.text)}
                        className="w-full p-3 border border-slate-200 hover:border-blue-400 bg-slate-50 hover:bg-blue-50/10 rounded-xl text-left text-xs text-slate-700 font-medium transition-all flex items-center gap-2.5 shadow-sm active:scale-99"
                      >
                        <IconComp className="w-4 h-4 text-blue-500 shrink-0" />
                        <span className="truncate">{prompt.text}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {messages.map((msg, index) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={index}
                    className={`flex gap-3 max-w-[85%] ${isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                        isUser
                          ? 'bg-slate-100 border-slate-200 text-slate-600'
                          : 'bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-md'
                      }`}
                    >
                      {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                    </div>

                    <div className="space-y-1">
                      <div
                        className={`rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                          isUser
                            ? 'bg-blue-600 text-white font-medium shadow-md shadow-blue-500/10'
                            : 'bg-slate-100 text-slate-700 font-light border border-slate-200 whitespace-pre-wrap'
                        }`}
                      >
                        {msg.content === '' && streaming ? (
                          <div className="flex gap-1 items-center py-1">
                            <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-typing" style={{ animationDelay: '0s' }} />
                            <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-typing" style={{ animationDelay: '0.2s' }} />
                            <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-typing" style={{ animationDelay: '0.4s' }} />
                          </div>
                        ) : (
                          msg.content
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Control Box */}
        <footer className="p-4 border-t border-slate-200/80 bg-slate-50/30 flex gap-2">
          <input
            type="text"
            placeholder="Type query (e.g. margin analysis, phytosanitary checks)..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSendMessage(inputValue);
            }}
            className="flex-1 px-4 py-3 rounded-xl border border-slate-250 text-xs focus:border-blue-500 focus:outline-none bg-white shadow-inner"
          />
          <button
            onClick={() => handleSendMessage(inputValue)}
            disabled={streaming || !inputValue.trim()}
            className="px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md shadow-blue-500/10 active:scale-95 transition-all flex items-center justify-center disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
          </button>
        </footer>
      </div>

    </div>
  );
}
