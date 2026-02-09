
import React, { useState, useEffect, useRef } from 'react';
import { ContextItem, AgentResponse, AgentStatus } from './types';
import { queryAgent } from './services/geminiService';
import ContextManager from './components/ContextManager';
import ConfidenceMeter from './components/ConfidenceMeter';
import StepIndicator from './components/StepIndicator';

const DEFAULT_CONTEXT: ContextItem[] = [
  { id: '1', title: 'Email #4', content: 'Customer support says the RMA for order #9921 is pending approval from logistics.', type: 'email' },
  { id: '2', title: 'Email #7', content: 'Logistics reports a delay: "Parts for the return unit are out of stock. Estimated restock in 2 weeks."', type: 'email' },
  { id: '3', title: 'Email #12', content: 'Warehouse manager confirms the unit was physically received but the inventory system hasn\'t updated.', type: 'email' }
];

const App: React.FC = () => {
  const [context, setContext] = useState<ContextItem[]>(DEFAULT_CONTEXT);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<AgentStatus>(AgentStatus.IDLE);
  const [agentOutput, setAgentOutput] = useState<AgentResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [chatHistory, setChatHistory] = useState<{q: string, a: AgentResponse}[]>([]);

  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, status]);

  const handleRunAgent = async () => {
    if (!query.trim() || status !== AgentStatus.IDLE) return;
    
    setError(null);
    setStatus(AgentStatus.DRAFTING);
    
    // Simulated steps for visualization effect before the real response lands
    // The API gives us all three at once usually, but we want to show the 'thinking'
    try {
      // Small fake delay to allow UI to show drafting state
      await new Promise(r => setTimeout(r, 800));
      setStatus(AgentStatus.CRITIQUING);
      await new Promise(r => setTimeout(r, 800));
      setStatus(AgentStatus.REFINING);
      
      const result = await queryAgent(query, context);
      
      setAgentOutput(result);
      setChatHistory(prev => [...prev, { q: query, a: result }]);
      setQuery('');
      setStatus(AgentStatus.COMPLETED);
      
      // Reset to idle after a few seconds
      setTimeout(() => setStatus(AgentStatus.IDLE), 2000);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred while querying the agent.");
      setStatus(AgentStatus.ERROR);
      setTimeout(() => setStatus(AgentStatus.IDLE), 3000);
    }
  };

  const addContextItem = (item: ContextItem) => {
    setContext(prev => [item, ...prev]);
  };

  const removeContextItem = (id: string) => {
    setContext(prev => prev.filter(i => i.id !== id));
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 text-slate-900 overflow-hidden">
      {/* Sidebar - Context / Knowledge Base */}
      <aside className="w-80 border-r border-slate-200 bg-white p-6 hidden lg:flex flex-col shadow-sm">
        <ContextManager 
          items={context} 
          onAdd={addContextItem} 
          onRemove={removeContextItem} 
        />
        <div className="mt-auto pt-6 border-t border-slate-100 text-[10px] text-slate-400 text-center uppercase tracking-widest font-bold">
          Veritas AI Agent Engine v1.2
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Header */}
        <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-8 glass-effect sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-indigo-200 shadow-lg">
              V
            </div>
            <div>
              <h1 className="font-bold text-slate-800 leading-tight">Veritas AI</h1>
              <p className="text-[10px] text-green-600 font-bold uppercase tracking-wider">Hallucination Neutralizer Mode</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {status !== AgentStatus.IDLE && <StepIndicator status={status} />}
          </div>
        </header>

        {/* Chat / Result Display */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:20px_20px]">
          {chatHistory.length === 0 && status === AgentStatus.IDLE && (
            <div className="h-full flex flex-col items-center justify-center max-w-2xl mx-auto text-center space-y-6">
              <div className="bg-indigo-50 p-6 rounded-3xl border border-indigo-100 shadow-sm">
                <svg className="w-16 h-16 text-indigo-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04M12 21.472c-2.433 0-4.668-.897-6.382-2.384M12 21.472a11.956 11.956 0 006.382-2.384M12 21.472V11" />
                </svg>
                <h2 className="text-2xl font-bold text-slate-800">Ask Veritas Anything</h2>
                <p className="text-slate-500 mt-2">
                  Veritas analyzes your Knowledge Base, drafts an answer, critiques itself for inaccuracies, and then delivers a refined response with evidence.
                </p>
              </div>
              
              <div className="grid grid-cols-2 gap-4 w-full text-left">
                <button 
                  onClick={() => setQuery("Why was this RMA delayed?")}
                  className="bg-white p-4 rounded-2xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50 transition-all group"
                >
                  <p className="text-xs font-bold text-indigo-600 mb-1 group-hover:translate-x-1 transition-transform">PROMPT</p>
                  <p className="text-sm font-medium text-slate-700">"Why was this RMA delayed?"</p>
                </button>
                <button 
                  onClick={() => setQuery("Is the unit lost in the system?")}
                  className="bg-white p-4 rounded-2xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50 transition-all group"
                >
                  <p className="text-xs font-bold text-indigo-600 mb-1 group-hover:translate-x-1 transition-transform">PROMPT</p>
                  <p className="text-sm font-medium text-slate-700">"Is the unit lost in the system?"</p>
                </button>
              </div>
            </div>
          )}

          {chatHistory.map((item, idx) => (
            <div key={idx} className="space-y-6 animate-in fade-in slide-in-from-bottom-6 duration-500">
              {/* Question */}
              <div className="flex justify-end">
                <div className="bg-slate-800 text-white px-6 py-4 rounded-3xl rounded-tr-none max-w-[80%] shadow-lg">
                  <p className="text-sm">{item.q}</p>
                </div>
              </div>

              {/* Agent Breakdown Card */}
              <div className="max-w-[90%] space-y-4">
                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col md:flex-row">
                  {/* Left Column - Meta & Evidence */}
                  <div className="w-full md:w-64 bg-slate-50 border-r border-slate-200 p-6 flex flex-col gap-6">
                    <ConfidenceMeter score={item.a.confidence} />
                    
                    <div>
                      <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Cited Evidence</h4>
                      <div className="flex flex-wrap gap-2">
                        {item.a.evidence.map((ev, i) => (
                          <span key={i} className="px-2 py-1 bg-white border border-slate-200 rounded-lg text-[10px] font-bold text-indigo-600 shadow-sm">
                            {ev}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-auto">
                      <div className="flex items-center gap-2 p-2 bg-green-50 rounded-xl border border-green-100">
                        <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04M12 21.472c-2.433 0-4.668-.897-6.382-2.384M12 21.472a11.956 11.956 0 006.382-2.384M12 21.472V11" /></svg>
                        <span className="text-[10px] font-bold text-green-700 uppercase">Verified Response</span>
                      </div>
                    </div>
                  </div>

                  {/* Right Column - Content */}
                  <div className="flex-1 p-6 space-y-6">
                    <div>
                      <h3 className="text-lg font-bold text-slate-800 mb-2">Final Answer</h3>
                      <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap">
                        {item.a.finalAnswer}
                      </p>
                    </div>

                    {/* Collapsible Details */}
                    <details className="group border-t border-slate-100 pt-4">
                      <summary className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-400 uppercase tracking-widest hover:text-indigo-600 transition-colors list-none">
                        <svg className="w-4 h-4 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                        Self-Correction Process
                      </summary>
                      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                          <h5 className="text-[10px] font-bold text-slate-400 uppercase mb-2">Initial Draft</h5>
                          <p className="text-xs text-slate-500 italic">"{item.a.draft}"</p>
                        </div>
                        <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100">
                          <h5 className="text-[10px] font-bold text-amber-600 uppercase mb-2">The Critique</h5>
                          <p className="text-xs text-amber-700 font-medium leading-relaxed">"{item.a.critique}"</p>
                        </div>
                      </div>
                      <div className="mt-4 p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100">
                        <h5 className="text-[10px] font-bold text-indigo-400 uppercase mb-2">Logic Chain</h5>
                        <ul className="space-y-1">
                          {item.a.reasoningChain.map((step, sIdx) => (
                            <li key={sIdx} className="text-[11px] text-indigo-700 flex items-start gap-2">
                              <span className="opacity-50">•</span>
                              {step}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </details>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {status !== AgentStatus.IDLE && status !== AgentStatus.COMPLETED && (
             <div className="flex justify-start animate-pulse">
                <div className="bg-white border border-slate-200 p-6 rounded-3xl rounded-tl-none shadow-sm flex items-center gap-3">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                  <span className="text-sm font-medium text-slate-400">
                    Veritas is {status.toLowerCase()}...
                  </span>
                </div>
             </div>
          )}

          {error && (
            <div className="bg-red-50 text-red-700 p-4 rounded-2xl border border-red-100 flex items-center gap-3 text-sm">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
              {error}
            </div>
          )}

          <div ref={chatEndRef} className="h-4" />
        </div>

        {/* Input Dock */}
        <div className="p-6 bg-white border-t border-slate-200 sticky bottom-0 z-10 glass-effect">
          <div className="max-w-4xl mx-auto flex gap-3">
            <input 
              type="text" 
              placeholder="Ask about your data (e.g. 'Why was the order delayed?')"
              className="flex-1 bg-slate-100 border-2 border-transparent focus:border-indigo-500 focus:bg-white rounded-2xl px-6 py-4 outline-none transition-all shadow-inner text-slate-800"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleRunAgent()}
              disabled={status !== AgentStatus.IDLE}
            />
            <button 
              onClick={handleRunAgent}
              disabled={!query.trim() || status !== AgentStatus.IDLE}
              className={`px-8 rounded-2xl font-bold flex items-center gap-2 transition-all ${
                !query.trim() || status !== AgentStatus.IDLE 
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200 hover:-translate-y-0.5'
              }`}
            >
              <span>Veritas, Execute</span>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            </button>
          </div>
          <p className="text-[10px] text-slate-400 text-center mt-3 uppercase tracking-widest font-bold">
            Self-Correction Logic Engine Active • Using Gemini 3 Pro
          </p>
        </div>
      </main>

      {/* Mobile Context Overlay Toggle (Simplified for this demo) */}
      <button className="lg:hidden fixed bottom-24 right-6 w-14 h-14 bg-white border border-slate-200 rounded-full shadow-2xl flex items-center justify-center text-indigo-600 z-50">
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
      </button>
    </div>
  );
};

export default App;
