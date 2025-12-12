import React, { useState, useEffect, useMemo } from 'react';
import { Upload, Trash2, Code, Zap, AlertCircle, Check } from 'lucide-react';
import { analyzeCode } from './utils/parser';
import { ClassPattern, SortOption } from './types';
import { PatternCard } from './components/PatternCard';

const MIN_OCCURRENCES_DEFAULT = 4;

export default function App() {
  const [code, setCode] = useState('');
  const [patterns, setPatterns] = useState<ClassPattern[]>([]);
  const [threshold, setThreshold] = useState(MIN_OCCURRENCES_DEFAULT);
  const [sortOption, setSortOption] = useState<SortOption>(SortOption.COUNT_DESC);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (!code) {
      setPatterns([]);
      return;
    }
    const results = analyzeCode(code, threshold);
    setPatterns(results);
  }, [code, threshold]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setCode((event.target?.result as string) || '');
      };
      reader.readAsText(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setCode((event.target?.result as string) || '');
      };
      reader.readAsText(file);
    }
  };

  const sortedPatterns = useMemo(() => {
    return [...patterns].sort((a, b) => {
      if (sortOption === SortOption.COUNT_DESC) {
        return b.count - a.count;
      }
      if (sortOption === SortOption.LENGTH_DESC) {
        return b.normalizedString.length - a.normalizedString.length;
      }
      return 0;
    });
  }, [patterns, sortOption]);

  const totalOptimizable = useMemo(() => {
    return patterns.reduce((acc, curr) => acc + (curr.count * curr.originalString.length), 0);
  }, [patterns]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg text-white">
              <Code size={20} />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-indigo-600">
              Tailwind Optimizer
            </h1>
          </div>
          <div className="flex items-center gap-4 text-sm text-gray-500">
             <span>v1.0.0</span>
             <a href="#" className="hover:text-blue-600 transition-colors">Documentation</a>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 sm:p-6 lg:p-8 gap-6 flex flex-col lg:flex-row">
        
        {/* Left Column: Input */}
        <div className="flex-1 flex flex-col gap-4 min-h-[500px]">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col h-full">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-semibold text-lg flex items-center gap-2">
                <Code size={18} className="text-gray-400"/> Source Code
              </h2>
              <div className="flex gap-2">
                <label className="cursor-pointer text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-md transition-colors flex items-center gap-2">
                  <Upload size={14} />
                  Load File
                  <input type="file" className="hidden" accept=".js,.jsx,.ts,.tsx,.html" onChange={handleFileUpload} />
                </label>
                {code && (
                  <button 
                    onClick={() => setCode('')}
                    className="text-sm bg-red-50 hover:bg-red-100 text-red-600 px-3 py-1.5 rounded-md transition-colors flex items-center gap-2"
                  >
                    <Trash2 size={14} />
                    Clear
                  </button>
                )}
              </div>
            </div>
            
            <div 
              className={`flex-1 relative rounded-lg border-2 border-dashed transition-colors ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'}`}
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
            >
              <textarea
                className="w-full h-full p-4 bg-transparent resize-none focus:outline-none font-mono text-sm leading-relaxed"
                placeholder="Paste your React/HTML code here, or drag & drop a file..."
                value={code}
                onChange={(e) => setCode(e.target.value)}
                spellCheck={false}
              />
            </div>
            
            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-gray-600">
               <div className="flex items-center gap-2">
                  <span>Threshold (min repeats):</span>
                  <input 
                    type="number" 
                    min="2" 
                    max="20"
                    value={threshold}
                    onChange={(e) => setThreshold(Math.max(2, parseInt(e.target.value) || 2))}
                    className="w-16 border border-gray-300 rounded px-2 py-1 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
               </div>
               <div className="text-gray-400">|</div>
               <div>
                  Characters: {code.length.toLocaleString()}
               </div>
            </div>
          </div>
        </div>

        {/* Right Column: Analysis */}
        <div className="flex-1 flex flex-col gap-4">
           <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 h-full overflow-hidden flex flex-col">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="font-semibold text-lg flex items-center gap-2">
                    <Zap size={18} className="text-yellow-500"/> Optimization Candidates
                  </h2>
                  <p className="text-xs text-gray-500 mt-1">
                    Patterns found repeating {threshold}+ times
                  </p>
                </div>
                
                <div className="flex items-center gap-2">
                   <select 
                     className="text-sm border-gray-300 border rounded-md px-2 py-1.5 focus:ring-2 focus:ring-blue-500 focus:outline-none bg-gray-50"
                     value={sortOption}
                     onChange={(e) => setSortOption(e.target.value as SortOption)}
                   >
                     <option value={SortOption.COUNT_DESC}>Sort by: Frequency</option>
                     <option value={SortOption.LENGTH_DESC}>Sort by: Length</option>
                   </select>
                </div>
              </div>

              {code.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-8 text-center">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <Code size={24} />
                  </div>
                  <p>Paste code or upload a file to start analyzing.</p>
                </div>
              ) : patterns.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-gray-500 p-8 text-center">
                   <div className="w-16 h-16 bg-green-50 text-green-500 rounded-full flex items-center justify-center mb-4">
                    <Check size={24} />
                  </div>
                  <p className="font-medium text-gray-800">No repeated patterns found.</p>
                  <p className="text-sm mt-2">Try lowering the threshold or pasting more code.</p>
                </div>
              ) : (
                <>
                  <div className="mb-4 bg-blue-50 text-blue-800 px-4 py-3 rounded-lg text-sm flex items-start gap-3">
                    <AlertCircle className="shrink-0 mt-0.5" size={16} />
                    <div>
                      Found <strong>{patterns.length}</strong> repeated class groups. 
                      Refactoring these could save approx. <strong>{totalOptimizable.toLocaleString()}</strong> characters.
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
                    {sortedPatterns.map((pattern) => (
                      <PatternCard key={pattern.id} pattern={pattern} />
                    ))}
                  </div>
                </>
              )}
           </div>
        </div>
      </main>
    </div>
  );
}