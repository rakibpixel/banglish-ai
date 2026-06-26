import React, { useState, useEffect, useRef } from 'react';
import { TranslationMode, EngineConfig, TranslationHistory, Language } from '@/lib/translator/types';
import { globalTranslator, detectLanguage, recommendTranslationMode } from '@/lib/translator/engine';
import { useDebounce } from '@/hooks/use-debounce';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import {
  ArrowRightLeft, Copy, Check, Trash2, Volume2, Sparkles, AlertCircle,
  FileText, Share2, Clipboard, ArrowRight, CornerDownLeft, Loader2
} from 'lucide-react';
import { KeyboardShortcutsInfo } from './keyboard-shortcuts-info';

export interface TranslatorBoxProps {
  config: EngineConfig;
  onAddHistory: (item: Omit<TranslationHistory, 'id' | 'timestamp' | 'isPinned' | 'isFavorite'>) => void;
  selectedHistoryItem: TranslationHistory | null;
  clearSelectedHistoryItem: () => void;
}

export function TranslatorBox({
  config,
  onAddHistory,
  selectedHistoryItem,
  clearSelectedHistoryItem
}: TranslatorBoxProps) {
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  
  // Options
  const [sourceLang, setSourceLang] = useState<Language | 'auto'>('auto');
  const [targetLang, setTargetLang] = useState<Language>('bg');
  
  // Status states
  const [isLoading, setIsLoading] = useState(false);
  const [copiedInput, setCopiedInput] = useState(false);
  const [copiedOutput, setCopiedOutput] = useState(false);
  const [detectedSourceLang, setDetectedSourceLang] = useState<Language | null>(null);
  const [isFallbackUsed, setIsFallbackUsed] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Debounced input for live translation
  const debouncedInputText = useDebounce(inputText, 400);

  // Handle selected history item click
  useEffect(() => {
    if (selectedHistoryItem) {
      setInputText(selectedHistoryItem.input);
      setOutputText(selectedHistoryItem.output);
      
      const mode = selectedHistoryItem.mode;
      const [src, tgt] = mode.split('-to-') as [Language, Language];
      setSourceLang(src);
      setTargetLang(tgt);
      
      clearSelectedHistoryItem();
      // Focus textarea
      inputRef.current?.focus();
    }
  }, [selectedHistoryItem, clearSelectedHistoryItem]);

  // Determine translation mode
  const getActiveMode = (src: Language | 'auto', tgt: Language, currentText: string): TranslationMode => {
    if (src === 'auto') {
      const detected = currentText.trim() ? detectLanguage(currentText) : 'bn';
      // If detected source matches target, choose a logical alternative target
      let resolvedTgt = tgt;
      if (detected === tgt) {
        resolvedTgt = tgt === 'bn' ? 'bg' : 'bn';
      }
      return `${detected}-to-${resolvedTgt}` as TranslationMode;
    }
    return `${src}-to-${tgt}` as TranslationMode;
  };

  // Run translation
  const performTranslation = async (textToTranslate: string, force = false) => {
    if (!textToTranslate || !textToTranslate.trim()) {
      setOutputText('');
      setErrorMessage(null);
      setIsFallbackUsed(false);
      return;
    }

    // Determine mode
    const mode = getActiveMode(sourceLang, targetLang, textToTranslate);

    setIsLoading(true);
    setErrorMessage(null);
    setIsFallbackUsed(false);

    try {
      const response = await globalTranslator.translate(textToTranslate, mode, config);
      
      setOutputText(response.translatedText);
      setIsFallbackUsed(!!response.isFallback);
      if (response.error) {
        setErrorMessage(response.error);
      }

      // Add to history if it's a manual translation, or if it has finished loading and is not empty
      if (response.translatedText && !force) {
        const finalMode = response.detectedMode || mode;

        onAddHistory({
          input: textToTranslate.trim(),
          output: response.translatedText.trim(),
          mode: finalMode,
          detectedLanguage: detectedSourceLang || undefined
        });
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'An unexpected error occurred during translation.');
    } finally {
      setIsLoading(false);
    }
  };

  // Real-time language detection
  useEffect(() => {
    if (!inputText.trim()) {
      setDetectedSourceLang(null);
      return;
    }
    const detected = detectLanguage(inputText);
    setDetectedSourceLang(detected);
  }, [inputText]);

  // Live translation trigger
  useEffect(() => {
    if (config.enableLiveTranslation && debouncedInputText.trim()) {
      performTranslation(debouncedInputText, true);
    }
  }, [debouncedInputText, sourceLang, targetLang, config.enableLiveTranslation]);

  // Keyboard Shortcuts Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl + Enter to Translate
      if (e.ctrlKey && e.key === 'Enter') {
        e.preventDefault();
        performTranslation(inputText);
      }
      // Ctrl + Shift + C to Copy output
      if (e.ctrlKey && e.shiftKey && e.key === 'C') {
        e.preventDefault();
        if (outputText) {
          navigator.clipboard.writeText(outputText);
          setCopiedOutput(true);
          setTimeout(() => setCopiedOutput(false), 1500);
        }
      }
      // Esc to Clear
      if (e.key === 'Escape') {
        if (inputText) {
          e.preventDefault();
          handleClear();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [inputText, outputText, sourceLang, targetLang, config]);

  const handleClear = () => {
    setInputText('');
    setOutputText('');
    setErrorMessage(null);
    setIsFallbackUsed(false);
    inputRef.current?.focus();
  };

  const handleCopyInput = () => {
    if (!inputText) return;
    navigator.clipboard.writeText(inputText);
    setCopiedInput(true);
    setTimeout(() => setCopiedInput(false), 1500);
  };

  const handleCopyOutput = () => {
    if (!outputText) return;
    navigator.clipboard.writeText(outputText);
    setCopiedOutput(true);
    setTimeout(() => setCopiedOutput(false), 1500);
  };

  const handlePasteInput = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setInputText(text);
        inputRef.current?.focus();
      }
    } catch (err) {
      console.warn('Failed to read clipboard:', err);
    }
  };

  const handleSwap = () => {
    // If source is auto, we resolve it first
    const currentSrc = sourceLang === 'auto' ? (detectedSourceLang || 'bn') : sourceLang;
    const currentTgt = targetLang;

    // We can swap if they are different
    if (currentSrc !== currentTgt) {
      setSourceLang(currentTgt);
      setTargetLang(currentSrc as Language);
      setInputText(outputText);
      setOutputText(inputText);
    }
  };

  const handleDownloadTxt = () => {
    if (!outputText) return;
    const element = document.createElement("a");
    const file = new Blob([outputText], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = "banglish-ai-translation.txt";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleShare = async () => {
    if (!outputText) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Banglish AI Translation',
          text: outputText,
        });
      } catch (err) {
        console.warn('Error sharing content:', err);
      }
    } else {
      // Fallback: Copy Link / Output
      handleCopyOutput();
    }
  };

  // Get active text size class
  const getTextSizeClass = () => {
    switch (config.fontSize) {
      case 'sm': return 'text-sm';
      case 'lg': return 'text-lg';
      case 'xl': return 'text-xl';
      case 'md':
      default:
        return 'text-base';
    }
  };

  // Word/Character counts
  const charCount = inputText.length;
  const wordCount = inputText.trim() ? inputText.trim().split(/\s+/).length : 0;

  // Language display names
  const getLanguageName = (lang: string) => {
    switch (lang) {
      case 'bn': return 'Bangla';
      case 'bg': return 'Banglish';
      case 'en': return 'English';
      case 'auto': return 'Auto Detect';
      default: return lang;
    }
  };

  // Check if auto-detect suggests a mode switch
  const showAutoDetectSuggestion = 
    sourceLang === 'auto' && 
    detectedSourceLang && 
    inputText.trim().length > 2;

  return (
    <div className="space-y-6">
      {/* Language Selector Bar */}
      <div className="flex items-center justify-between gap-2 bg-white/40 dark:bg-zinc-900/40 p-2 rounded-2xl border border-zinc-200/50 dark:border-zinc-800/50 backdrop-blur-md">
        {/* Source Language */}
        <div className="flex-1 max-w-[200px]">
          <select
            value={sourceLang}
            onChange={(e) => setSourceLang(e.target.value as any)}
            className="w-full bg-transparent border-0 text-sm font-bold text-zinc-800 dark:text-zinc-200 focus:ring-0 focus:outline-none px-2 py-1.5 rounded-xl hover:bg-zinc-100/50 dark:hover:bg-zinc-800/50 cursor-pointer"
          >
            <option value="auto">Auto Detect ({detectedSourceLang ? getLanguageName(detectedSourceLang) : 'Detecting...'})</option>
            <option value="bn">Bangla</option>
            <option value="bg">Banglish</option>
            <option value="en">English</option>
          </select>
        </div>

        {/* Swap Button */}
        <Button
          variant="ghost"
          size="icon"
          onClick={handleSwap}
          disabled={sourceLang === 'auto'}
          className="rounded-full h-9 w-9 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-800/50 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 transition-transform duration-300 hover:rotate-180 disabled:opacity-30 disabled:pointer-events-none"
        >
          <ArrowRightLeft className="h-4 w-4" />
        </Button>

        {/* Target Language */}
        <div className="flex-1 max-w-[200px] text-right">
          <select
            value={targetLang}
            onChange={(e) => setTargetLang(e.target.value as Language)}
            className="w-full bg-transparent border-0 text-sm font-bold text-zinc-800 dark:text-zinc-200 focus:ring-0 focus:outline-none px-2 py-1.5 rounded-xl hover:bg-zinc-100/50 dark:hover:bg-zinc-800/50 text-right cursor-pointer"
          >
            <option value="bg">Banglish</option>
            <option value="bn">Bangla</option>
            <option value="en">English</option>
          </select>
        </div>
      </div>

      {/* Auto Detect Recommendation Alert */}
      {showAutoDetectSuggestion && (
        <div className="p-3.5 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-700 dark:text-indigo-300 flex items-center justify-between gap-3 animate-fade-in">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-indigo-500 shrink-0" />
            <span>
              Detected language: <strong>{getLanguageName(detectedSourceLang!)}</strong>. 
              Translating to: <strong>{getLanguageName(targetLang)}</strong>.
            </span>
          </div>
          <span className="text-[10px] font-bold text-indigo-500 dark:text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full border border-indigo-500/20 uppercase tracking-wider shrink-0">
            Auto Active
          </span>
        </div>
      )}

      {/* Textareas Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Input Textarea Card */}
        <Card className="flex flex-col relative overflow-hidden group">
          <div className="p-4 flex-1 flex flex-col min-h-[220px] md:min-h-[300px]">
            <textarea
              ref={inputRef}
              placeholder={
                sourceLang === 'bn' 
                  ? 'এখানে বাংলা লিখুন...' 
                  : sourceLang === 'bg'
                  ? 'Ekhane banglish likhun...'
                  : 'Type English here...'
              }
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className={`w-full flex-1 bg-transparent border-0 focus:ring-0 focus:outline-none resize-none text-zinc-800 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-600 ${getTextSizeClass()}`}
            />
          </div>
          
          {/* Input Actions Footer */}
          <div className="p-3 bg-zinc-50/50 dark:bg-zinc-950/20 border-t border-zinc-100/80 dark:border-zinc-800/80 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Button variant="ghost" size="icon" onClick={handlePasteInput} className="rounded-xl h-8 w-8 text-zinc-500" title="Paste text">
                <Clipboard className="h-4 w-4" />
              </Button>
              {inputText && (
                <>
                  <Button variant="ghost" size="icon" onClick={handleCopyInput} className="rounded-xl h-8 w-8 text-zinc-500" title="Copy input">
                    {copiedInput ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                  </Button>
                  <Button variant="ghost" size="icon" onClick={handleClear} className="rounded-xl h-8 w-8 text-red-400 hover:text-red-500" title="Clear text">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </>
              )}
            </div>
            
            {/* Character & Word counter */}
            <div className="text-[10px] text-zinc-400 dark:text-zinc-500 font-semibold tracking-wider">
              {charCount} CHARS / {wordCount} WORDS
            </div>
          </div>
        </Card>

        {/* Output Textarea Card */}
        <Card className="flex flex-col relative overflow-hidden bg-zinc-50/30 dark:bg-zinc-950/5">
          <div className="p-4 flex-1 flex flex-col min-h-[220px] md:min-h-[300px]">
            {isLoading ? (
              <div className="flex-1 flex flex-col items-center justify-center text-zinc-400 dark:text-zinc-500 gap-3">
                <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
                <span className="text-xs font-semibold">Translating using {config.engine.toUpperCase()} AI...</span>
              </div>
            ) : (
              <textarea
                readOnly
                placeholder="Translation will appear here..."
                value={outputText}
                className={`w-full flex-1 bg-transparent border-0 focus:ring-0 focus:outline-none resize-none text-zinc-800 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-600 font-medium ${getTextSizeClass()}`}
              />
            )}
          </div>

          {/* Output Actions Footer */}
          <div className="p-3 bg-zinc-50/50 dark:bg-zinc-950/20 border-t border-zinc-100/80 dark:border-zinc-800/80 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              {outputText && (
                <>
                  <Button variant="ghost" size="icon" onClick={handleCopyOutput} className="rounded-xl h-8 w-8 text-zinc-500" title="Copy output">
                    {copiedOutput ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                  </Button>
                  <Button variant="ghost" size="icon" onClick={handleDownloadTxt} className="rounded-xl h-8 w-8 text-zinc-500" title="Download Text File">
                    <FileText className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={handleShare} className="rounded-xl h-8 w-8 text-zinc-500" title="Share translation">
                    <Share2 className="h-4 w-4" />
                  </Button>
                </>
              )}
            </div>

            {/* Active Engine Badge */}
            <div className="flex items-center gap-1">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                isFallbackUsed 
                  ? 'bg-amber-500/10 text-amber-600 border-amber-500/20' 
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 border-zinc-200/50 dark:border-zinc-800'
              }`}>
                {isFallbackUsed ? 'Rules Fallback' : `${config.engine.toUpperCase()} Engine`}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Error Banner */}
      {errorMessage && (
        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-700 dark:text-amber-300 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-amber-500 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Translate Action Button (only visible if live translation is disabled) */}
      {!config.enableLiveTranslation && (
        <div className="flex justify-end">
          <Button
            onClick={() => performTranslation(inputText)}
            disabled={isLoading || !inputText.trim()}
            className="w-full sm:w-auto min-w-[150px] gap-2 rounded-xl text-sm"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Translating...
              </>
            ) : (
              <>
                Translate
                <CornerDownLeft className="h-3.5 w-3.5 opacity-60" />
              </>
            )}
          </Button>
        </div>
      )}

      {/* Keyboard shortcuts info panel */}
      <KeyboardShortcutsInfo />
    </div>
  );
}
