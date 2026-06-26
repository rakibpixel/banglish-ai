'use client';

import React, { useState, useEffect } from 'react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { EngineConfig, TranslationHistory } from '@/lib/translator/types';
import { TranslatorBox } from '@/components/translator/translator-box';
import { HistoryList } from '@/components/translator/history-list';
import { SettingsDialog } from '@/components/translator/settings-dialog';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Settings, History, Star, Sparkles, BookOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const DEFAULT_CONFIG: EngineConfig = {
  engine: 'rules',
  geminiApiKey: '',
  openaiApiKey: '',
  ollamaUrl: 'http://localhost:11434',
  customPrompt: '',
  theme: 'system',
  fontSize: 'md',
  enableAutoDetect: true,
  enableLiveTranslation: true
};

export default function Home() {
  // Local storage state for settings and history
  const [config, setConfig] = useLocalStorage<EngineConfig>('banglish-ai-config', DEFAULT_CONFIG);
  const [history, setHistory] = useLocalStorage<TranslationHistory[]>('banglish-ai-history', []);
  
  // UI toggles
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHistoryVisible, setIsHistoryVisible] = useState(true);
  const [selectedHistoryItem, setSelectedHistoryItem] = useState<TranslationHistory | null>(null);

  // Sync theme on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const root = window.document.documentElement;
      const theme = config.theme;
      if (theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  }, [config.theme]);

  // History operations
  const handleAddHistory = (newItem: Omit<TranslationHistory, 'id' | 'timestamp' | 'isPinned' | 'isFavorite'>) => {
    // Avoid adding exact duplicate of the last translation
    if (history.length > 0) {
      const last = history[0];
      if (last.input === newItem.input && last.mode === newItem.mode) {
        return; // skip duplicate
      }
    }

    const historyItem: TranslationHistory = {
      ...newItem,
      id: Math.random().toString(36).substring(2, 11),
      timestamp: Date.now(),
      isPinned: false,
      isFavorite: false
    };

    setHistory((prev) => [historyItem, ...prev].slice(0, 50)); // limit to 50 items
  };

  const handleDeleteHistory = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleTogglePin = (id: string) => {
    setHistory((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isPinned: !item.isPinned } : item))
    );
  };

  const handleToggleFavorite = (id: string) => {
    setHistory((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isFavorite: !item.isFavorite } : item))
    );
  };

  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to clear all translation history? Pinned items will be deleted.')) {
      setHistory([]);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden flex flex-col z-10">
      {/* Background Animated Glows */}
      <div className="glow-bg-primary" />
      <div className="glow-bg-secondary" />

      {/* Main Header */}
      <header className="sticky top-0 z-40 bg-white/20 dark:bg-[#0A0A0B]/20 backdrop-blur-xl border-b border-zinc-200/40 dark:border-zinc-800/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 select-none">
            {/* Logo vector */}
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
              <svg viewBox="0 0 100 100" className="h-5 w-5 fill-current">
                <g fill="none" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="36" y1="26" x2="36" y2="74" />
                  <path d="M36,26 C48,26 56,31 56,40 C56,49 46,50 36,50" />
                  <path d="M36,50 C50,50 58,55 58,65 C58,74 48,74 36,74" />
                  <path d="M28,26 L64,26" strokeWidth="6" />
                  <circle cx="71" cy="50" r="4.5" fill="#FFFFFF" stroke="none" />
                </g>
              </svg>
            </div>
            
            <div className="flex flex-col">
              <span className="text-base font-extrabold tracking-tight bg-gradient-to-r from-violet-600 to-indigo-600 dark:from-violet-400 dark:to-indigo-400 bg-clip-text text-transparent">
                Banglish AI
              </span>
              <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest leading-none">
                Smart Translator
              </span>
            </div>
          </div>

          {/* Navigation / Header Actions */}
          <div className="flex items-center gap-2">
            {/* Toggle History Sidepanel */}
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsHistoryVisible(!isHistoryVisible)}
              className={`rounded-xl gap-1.5 h-9 ${
                isHistoryVisible 
                  ? 'bg-zinc-200/80 dark:bg-zinc-800 text-indigo-600 dark:text-indigo-400' 
                  : 'text-zinc-600 dark:text-zinc-300'
              }`}
            >
              <History className="h-4 w-4" />
              <span className="hidden sm:inline">History</span>
            </Button>

            {/* Open Settings Modal */}
            <Button
              variant="secondary"
              size="icon"
              onClick={() => setIsSettingsOpen(true)}
              className="rounded-xl h-9 w-9 text-zinc-600 dark:text-zinc-300"
              title="Settings"
            >
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Workspace Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row gap-6 relative z-10">
        
        {/* Left Side: Translator Input & Output */}
        <div className="flex-1 flex flex-col space-y-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
              Translate seamlessly.
              <Sparkles className="h-6 w-6 text-indigo-500 animate-pulse" />
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 font-medium">
              Bangla ↔ Banglish ↔ English translation using modular dictionaries, natural phonetic rules, or plug-and-play AI.
            </p>
          </div>

          <TranslatorBox
            config={config}
            onAddHistory={handleAddHistory}
            selectedHistoryItem={selectedHistoryItem}
            clearSelectedHistoryItem={() => setSelectedHistoryItem(null)}
          />
        </div>

        {/* Right Side: History / Favorites Panel */}
        <AnimatePresence>
          {isHistoryVisible && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ type: 'spring', duration: 0.4, bounce: 0.1 }}
              className="w-full md:w-[360px] shrink-0"
            >
              <Card className="p-4 h-full flex flex-col gap-4 sticky top-24">
                <div className="flex items-center justify-between pb-2 border-b border-zinc-200/50 dark:border-zinc-800/50">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-indigo-500" />
                    <span className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
                      Recent Translations
                    </span>
                  </div>
                </div>

                <HistoryList
                  history={history}
                  onDelete={handleDeleteHistory}
                  onTogglePin={handleTogglePin}
                  onToggleFavorite={handleToggleFavorite}
                  onClearAll={handleClearHistory}
                  onSelect={setSelectedHistoryItem}
                />
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-zinc-200/30 dark:border-zinc-800/30 text-center text-xs text-zinc-400 dark:text-zinc-500 z-10 relative">
        <p>© {new Date().getFullYear()} Banglish AI. Created with visual excellence and production-ready architecture.</p>
      </footer>

      {/* Settings Modal */}
      <SettingsDialog
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        config={config}
        setConfig={setConfig}
      />
    </div>
  );
}
