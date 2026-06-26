export type TranslationMode = 'bn-to-bg' | 'bg-to-bn' | 'bn-to-en' | 'en-to-bn' | 'auto';

export type Language = 'bn' | 'bg' | 'en';

export type TranslationEngine = 'rules' | 'gemini' | 'openai' | 'ollama';

export interface EngineConfig {
  engine: TranslationEngine;
  geminiApiKey: string;
  openaiApiKey: string;
  ollamaUrl: string;
  customPrompt: string;
  theme: 'light' | 'dark' | 'system';
  fontSize: 'sm' | 'md' | 'lg' | 'xl';
  enableAutoDetect: boolean;
  enableLiveTranslation: boolean;
}

export interface TranslationHistory {
  id: string;
  timestamp: number;
  input: string;
  output: string;
  mode: TranslationMode;
  detectedLanguage?: Language;
  isPinned: boolean;
  isFavorite: boolean;
}

export interface Translator {
  translate(
    text: string,
    mode: TranslationMode,
    config?: Partial<EngineConfig>
  ): Promise<{
    translatedText: string;
    detectedMode?: TranslationMode;
    engineUsed: TranslationEngine;
  }>;
}
