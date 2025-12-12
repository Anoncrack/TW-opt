import React, { useState } from 'react';
import { Copy, Wand2, Check, Search } from 'lucide-react';
import { ClassPattern } from '../types';
import { suggestSemanticName } from '../services/geminiService';

interface PatternCardProps {
  pattern: ClassPattern;
}

export const PatternCard: React.FC<PatternCardProps> = ({ pattern }) => {
  const [copied, setCopied] = useState(false);
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [loadingSuggestion, setLoadingSuggestion] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(pattern.originalString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSuggest = async () => {
    setLoadingSuggestion(true);
    const name = await suggestSemanticName(pattern.originalString);
    setSuggestion(name);
    setLoadingSuggestion(false);
  };

  // Determine complexity for a visual badge
  const classCount = pattern.originalString.split(/\s+/).length;
  
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
           <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded border border-blue-400">
             Found {pattern.count} times
           </span>
           <span className="bg-gray-100 text-gray-600 text-xs font-medium px-2.5 py-0.5 rounded border border-gray-300">
             {classCount} classes
           </span>
        </div>
        
        <div className="flex gap-2">
           <button 
             onClick={handleSuggest}
             disabled={loadingSuggestion || !!suggestion}
             className="text-gray-500 hover:text-purple-600 transition-colors p-1"
             title="Ask AI for a class name"
           >
             <Wand2 size={18} className={loadingSuggestion ? "animate-spin" : ""} />
           </button>
           <button 
             onClick={handleCopy}
             className="text-gray-500 hover:text-blue-600 transition-colors p-1"
             title="Copy string to clipboard for Ctrl+F"
           >
             {copied ? <Check size={18} className="text-green-600"/> : <Copy size={18} />}
           </button>
        </div>
      </div>

      <div className="bg-gray-50 p-3 rounded-md border border-gray-200 font-mono text-sm text-gray-700 break-all mb-3 relative group">
        {pattern.originalString}
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
           <div className="flex items-center gap-1 bg-white px-2 py-1 rounded shadow text-xs text-gray-500 pointer-events-none">
             <Search size={12}/> Use Ctrl+F to find
           </div>
        </div>
      </div>

      {suggestion && (
        <div className="mt-2 text-sm flex items-center gap-2 text-purple-700 bg-purple-50 px-3 py-2 rounded border border-purple-200">
          <Wand2 size={14} />
          <span>Suggested abstraction: <strong>.{suggestion}</strong></span>
        </div>
      )}
    </div>
  );
};
