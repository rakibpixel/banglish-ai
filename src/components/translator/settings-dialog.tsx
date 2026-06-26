import React, { useState } from 'react';
import { Dialog } from '../ui/dialog';
import { Switch } from '../ui/switch';
import { Select } from '../ui/select';
import { EngineConfig, TranslationEngine } from '@/lib/translator/types';
import { Settings, Cpu, Sparkles, Key, Globe, Eye, Type } from 'lucide-react';

export interface SettingsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  config: EngineConfig;
  setConfig: (config: EngineConfig) => void;
}

export function SettingsDialog({ isOpen, onClose, config, setConfig }: SettingsDialogProps) {
  const [activeTab, setActiveTab] = useState<'general' | 'ai'>('general');

  const updateConfig = <K extends keyof EngineConfig>(key: K, value: EngineConfig[K]) => {
    setConfig({
      ...config,
      [key]: value
    });

    // Handle immediate theme application
    if (key === 'theme') {
      const theme = value as string;
      const root = window.document.documentElement;
      if (theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Settings" className="max-w-md">
      {/* Tabs */}
      <div className="flex border-b border-zinc-200 dark:border-zinc-800 mb-6">
        <button
          onClick={() => setActiveTab('general')}
          className={`flex-1 pb-3 text-sm font-semibold flex items-center justify-center gap-2 border-b-2 transition-all cursor-pointer ${
            activeTab === 'general'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
          }`}
        >
          <Settings className="h-4 w-4" />
          General
        </button>
        <button
          onClick={() => setActiveTab('ai')}
          className={`flex-1 pb-3 text-sm font-semibold flex items-center justify-center gap-2 border-b-2 transition-all cursor-pointer ${
            activeTab === 'ai'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
          }`}
        >
          <Cpu className="h-4 w-4" />
          AI Engine Configuration
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === 'general' ? (
        <div className="space-y-6">
          {/* Theme Selection */}
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <label className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-violet-500" />
                Interface Theme
              </label>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Choose appearance style</p>
            </div>
            <div className="w-36">
              <Select
                value={config.theme}
                onChange={(e) => updateConfig('theme', e.target.value as any)}
              >
                <option value="light">Light Mode</option>
                <option value="dark">Dark Mode</option>
                <option value="system">System Theme</option>
              </Select>
            </div>
          </div>

          {/* Font Size Selection */}
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <label className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                <Type className="h-4 w-4 text-indigo-500" />
                Translation Font Size
              </label>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Adjust typing area font sizes</p>
            </div>
            <div className="w-36">
              <Select
                value={config.fontSize}
                onChange={(e) => updateConfig('fontSize', e.target.value as any)}
              >
                <option value="sm">Small</option>
                <option value="md">Medium</option>
                <option value="lg">Large</option>
                <option value="xl">Extra Large</option>
              </Select>
            </div>
          </div>

          {/* Auto Detect Toggle */}
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <label className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                <Globe className="h-4 w-4 text-emerald-500" />
                Enable Auto Detect
              </label>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Detect typing language automatically</p>
            </div>
            <Switch
              checked={config.enableAutoDetect}
              onChange={(checked) => updateConfig('enableAutoDetect', checked)}
            />
          </div>

          {/* Live Translation Toggle */}
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <label className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                <Eye className="h-4 w-4 text-sky-500" />
                Live Translation
              </label>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Translate in real-time as you type</p>
            </div>
            <Switch
              checked={config.enableLiveTranslation}
              onChange={(checked) => updateConfig('enableLiveTranslation', checked)}
            />
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Active AI Provider selection */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
              Translation Engine Mode
            </label>
            <Select
              value={config.engine}
              onChange={(e) => updateConfig('engine', e.target.value as TranslationEngine)}
            >
              <option value="rules">Local Rules Engine (Offline, Free)</option>
              <option value="gemini">Gemini API (Highly Recommended)</option>
              <option value="openai">OpenAI API (GPT-4o-mini)</option>
              <option value="ollama">Ollama (Local Offline LLM)</option>
            </Select>
          </div>

          {config.engine === 'rules' && (
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 text-xs text-zinc-500 dark:text-zinc-400 space-y-1.5">
              <p className="font-semibold text-zinc-800 dark:text-zinc-200">Local Rules Engine details:</p>
              <p>• Runs entirely in your browser offline. No API Key required.</p>
              <p>• Uses dictionary lookup, common phrases, and customized phonetic syllable rules.</p>
              <p>• Fallback to character map for unrecognized words.</p>
            </div>
          )}

          {config.engine === 'gemini' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1">
                  <Key className="h-3 w-3" />
                  Gemini API Key
                </label>
                <input
                  type="password"
                  placeholder="AIzaSy..."
                  value={config.geminiApiKey}
                  onChange={(e) => updateConfig('geminiApiKey', e.target.value)}
                  className="w-full text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                />
                <p className="text-[10px] text-zinc-400 dark:text-zinc-500">
                  Stored locally in your browser. Get key at <a href="https://aistudio.google.com/" target="_blank" rel="noopener noreferrer" className="text-indigo-500 underline">Google AI Studio</a>.
                </p>
              </div>
            </div>
          )}

          {config.engine === 'openai' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1">
                  <Key className="h-3 w-3" />
                  OpenAI API Key
                </label>
                <input
                  type="password"
                  placeholder="sk-..."
                  value={config.openaiApiKey}
                  onChange={(e) => updateConfig('openaiApiKey', e.target.value)}
                  className="w-full text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                />
                <p className="text-[10px] text-zinc-400 dark:text-zinc-500">
                  Stored locally. Get key at <a href="https://platform.openai.com/" target="_blank" rel="noopener noreferrer" className="text-indigo-500 underline">OpenAI Platform</a>.
                </p>
              </div>
            </div>
          )}

          {config.engine === 'ollama' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1">
                  Ollama API URL
                </label>
                <input
                  type="text"
                  placeholder="http://localhost:11434"
                  value={config.ollamaUrl}
                  onChange={(e) => updateConfig('ollamaUrl', e.target.value)}
                  className="w-full text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                />
                <p className="text-[10px] text-zinc-400 dark:text-zinc-500">
                  Requires Ollama running locally. Make sure CORS is enabled by setting environment variable <code className="bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded font-mono text-[9px]">OLLAMA_ORIGINS="*"</code>.
                </p>
              </div>
            </div>
          )}

          {config.engine !== 'rules' && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1">
                Custom System Prompt (Optional)
              </label>
              <textarea
                rows={3}
                placeholder="Customize the LLM's translation tone or style..."
                value={config.customPrompt}
                onChange={(e) => updateConfig('customPrompt', e.target.value)}
                className="w-full text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 px-3.5 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none"
              />
              <p className="text-[10px] text-zinc-400 dark:text-zinc-500">
                Overrides the default AI translator prompts to customize output style (e.g. formal, hyper-slang, regional dialect).
              </p>
            </div>
          )}
        </div>
      )}
    </Dialog>
  );
}
