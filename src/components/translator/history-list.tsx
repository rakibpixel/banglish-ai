import React, { useState } from 'react';
import { TranslationHistory } from '@/lib/translator/types';
import { Button } from '../ui/button';
import { Search, Trash2, Pin, Star, Copy, Check, StarOff } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export interface HistoryListProps {
  history: TranslationHistory[];
  onDelete: (id: string) => void;
  onTogglePin: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onClearAll: () => void;
  onSelect: (item: TranslationHistory) => void;
}

export function HistoryList({
  history,
  onDelete,
  onTogglePin,
  onToggleFavorite,
  onClearAll,
  onSelect
}: HistoryListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'favorites'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Filter and search history items
  const filteredItems = history
    .filter((item) => {
      // 1. Filter by mode (All vs Favorites)
      if (filterMode === 'favorites' && !item.isFavorite) return false;
      
      // 2. Filter by search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        return (
          item.input.toLowerCase().includes(query) ||
          item.output.toLowerCase().includes(query)
        );
      }
      return true;
    })
    // Sort logic: Pinned first, then newest first
    .sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return b.timestamp - a.timestamp;
    });

  const handleCopy = (e: React.MouseEvent, id: string, text: string) => {
    e.stopPropagation(); // Prevent trigger click selecting the item
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const getModeLabel = (mode: string) => {
    switch (mode) {
      case 'bn-to-bg': return 'Bangla → Banglish';
      case 'bg-to-bn': return 'Banglish → Bangla';
      case 'bn-to-en': return 'Bangla → English';
      case 'en-to-bn': return 'English → Bangla';
      default: return 'Translate';
    }
  };

  return (
    <div className="space-y-4">
      {/* Controls Header */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center">
        {/* Toggle between All and Favorites */}
        <div className="inline-flex p-1 bg-zinc-100 dark:bg-zinc-800 rounded-xl border border-zinc-200/20 dark:border-zinc-700/20">
          <button
            onClick={() => setFilterMode('all')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              filterMode === 'all'
                ? 'bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-50 shadow-sm'
                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
            }`}
          >
            All History
          </button>
          <button
            onClick={() => setFilterMode('favorites')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1 cursor-pointer ${
              filterMode === 'favorites'
                ? 'bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-50 shadow-sm'
                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
            }`}
          >
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            Favorites
          </button>
        </div>

        {/* Clear All button */}
        {history.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearAll}
            className="text-red-500 hover:text-red-600 hover:bg-red-50/50 dark:hover:bg-red-950/20 text-xs gap-1.5 rounded-xl border border-transparent hover:border-red-200/50 dark:hover:border-red-900/50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear All
          </Button>
        )}
      </div>

      {/* Search Input */}
      {history.length > 0 && (
        <div className="relative">
          <input
            type="text"
            placeholder="Search translation history..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs rounded-xl border border-zinc-200/60 dark:border-zinc-800/60 bg-white/30 dark:bg-zinc-900/30 px-3.5 py-2 pl-9 text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500 pointer-events-none" />
        </div>
      )}

      {/* Empty State */}
      {filteredItems.length === 0 && (
        <div className="p-8 text-center border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white/20 dark:bg-zinc-900/10">
          <p className="text-sm text-zinc-500 dark:text-zinc-400 font-medium">
            {searchQuery
              ? "No translations match your search."
              : filterMode === 'favorites'
              ? "You haven't bookmarked any translations yet."
              : "No translation history yet."}
          </p>
        </div>
      )}

      {/* History Items List */}
      <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
        <AnimatePresence mode="popLayout">
          {filteredItems.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
              onClick={() => onSelect(item)}
              className={`group relative p-4 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col gap-2 ${
                item.isPinned
                  ? 'bg-indigo-50/20 dark:bg-indigo-950/10 border-indigo-200/80 dark:border-indigo-900/50 shadow-sm shadow-indigo-100/10'
                  : 'bg-white/40 dark:bg-zinc-900/20 border-zinc-200/50 dark:border-zinc-800/50 hover:bg-white/70 dark:hover:bg-zinc-900/40 hover:border-zinc-300 dark:hover:border-zinc-700'
              }`}
            >
              {/* Card Header (Mode and Action Buttons) */}
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-indigo-500 dark:text-indigo-400 uppercase tracking-wider">
                  {getModeLabel(item.mode)}
                </span>
                
                {/* Actions Panel */}
                <div className="flex items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                  {/* Pin button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onTogglePin(item.id);
                    }}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800 ${
                      item.isPinned ? 'text-indigo-600 dark:text-indigo-400' : 'text-zinc-400 dark:text-zinc-500'
                    }`}
                  >
                    <Pin className={`h-3.5 w-3.5 ${item.isPinned ? 'fill-indigo-500/20' : ''}`} />
                  </button>

                  {/* Favorite button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(item.id);
                    }}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800 ${
                      item.isFavorite ? 'text-amber-500' : 'text-zinc-400 dark:text-zinc-500'
                    }`}
                  >
                    <Star className={`h-3.5 w-3.5 ${item.isFavorite ? 'fill-amber-400' : ''}`} />
                  </button>

                  {/* Copy output button */}
                  <button
                    onClick={(e) => handleCopy(e, item.id, item.output)}
                    className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors cursor-pointer"
                  >
                    {copiedId === item.id ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>

                  {/* Delete button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(item.id);
                    }}
                    className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-zinc-400 dark:text-zinc-500 hover:text-red-500 dark:hover:text-red-400 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Text contents */}
              <div className="space-y-1 pr-10">
                <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 line-clamp-2">
                  {item.input}
                </p>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2 font-medium">
                  {item.output}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
