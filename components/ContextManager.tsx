
import React, { useState } from 'react';
import { ContextItem } from '../types';

interface ContextManagerProps {
  items: ContextItem[];
  onAdd: (item: ContextItem) => void;
  onRemove: (id: string) => void;
}

const ContextManager: React.FC<ContextManagerProps> = ({ items, onAdd, onRemove }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newType, setNewType] = useState<ContextItem['type']>('document');

  const handleAdd = () => {
    if (!newTitle || !newContent) return;
    onAdd({
      id: Math.random().toString(36).substr(2, 9),
      title: newTitle,
      content: newContent,
      type: newType
    });
    setNewTitle('');
    setNewContent('');
    setIsAdding(false);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          Knowledge Base
        </h2>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="p-1 hover:bg-slate-100 rounded-full transition-colors text-indigo-600"
        >
          {isAdding ? (
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
          )}
        </button>
      </div>

      <div className="space-y-3 overflow-y-auto pr-2 flex-grow custom-scrollbar">
        {isAdding && (
          <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100 mb-4 animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="space-y-3">
              <input 
                type="text" 
                placeholder="Title (e.g. Email #12)"
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
              />
              <select 
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none"
                value={newType}
                onChange={(e) => setNewType(e.target.value as ContextItem['type'])}
              >
                <option value="email">Email</option>
                <option value="log">System Log</option>
                <option value="document">Document</option>
                <option value="note">Note</option>
              </select>
              <textarea 
                placeholder="Paste content here..."
                rows={4}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
              />
              <button 
                onClick={handleAdd}
                className="w-full bg-indigo-600 text-white font-semibold py-2 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
              >
                Add to Context
              </button>
            </div>
          </div>
        )}

        {items.length === 0 && !isAdding && (
          <div className="text-center py-10 opacity-40">
            <p className="text-sm">No context added yet.</p>
            <p className="text-xs">Add emails or logs to help Veritas answer accurately.</p>
          </div>
        )}

        {items.map((item) => (
          <div key={item.id} className="group bg-white border border-slate-200 p-3 rounded-xl hover:shadow-md transition-all relative">
            <button 
              onClick={() => onRemove(item.id)}
              className="absolute -top-2 -right-2 bg-red-100 text-red-600 p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-200"
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            <div className="flex items-center gap-2 mb-1">
              <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${
                item.type === 'email' ? 'bg-blue-100 text-blue-700' : 
                item.type === 'log' ? 'bg-orange-100 text-orange-700' : 
                'bg-slate-100 text-slate-700'
              }`}>
                {item.type}
              </span>
              <h3 className="text-sm font-semibold text-slate-700 truncate">{item.title}</h3>
            </div>
            <p className="text-xs text-slate-500 line-clamp-2 italic">"{item.content}"</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ContextManager;
