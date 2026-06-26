import { TranslationMode, TranslationEngine, EngineConfig } from './types';
import { RuleBasedTranslator } from './rule-based';
import { translateWithAI } from './ai';
import { detectLanguage, recommendTranslationMode } from './detector';

export class TranslatorEngine {
  private rulesTranslator: RuleBasedTranslator;

  constructor() {
    this.rulesTranslator = new RuleBasedTranslator();
  }

  /**
   * Main translate API. Translates input text using the configured translation settings.
   */
  async translate(
    text: string,
    mode: TranslationMode,
    config: Partial<EngineConfig>
  ): Promise<{
    translatedText: string;
    detectedMode?: TranslationMode;
    engineUsed: TranslationEngine;
    isFallback?: boolean;
    error?: string;
  }> {
    if (!text || !text.trim()) {
      return {
        translatedText: '',
        engineUsed: config.engine || 'rules',
      };
    }

    let activeMode = mode;
    let detectedMode: TranslationMode | undefined;

    // 1. Handle Auto-Detect
    if (mode === 'auto') {
      const sourceLang = detectLanguage(text);
      
      // Map detected language to logical target mode
      if (sourceLang === 'bn') {
        activeMode = 'bn-to-bg'; // Default signature mode
      } else if (sourceLang === 'bg') {
        activeMode = 'bg-to-bn';
      } else {
        activeMode = 'en-to-bn';
      }
      
      detectedMode = activeMode;
    }

    const selectedEngine = config.engine || 'rules';

    // 2. Delegate to Rule-Based if configured
    if (selectedEngine === 'rules') {
      const { translatedText, engineUsed } = await this.rulesTranslator.translate(text, activeMode);
      return {
        translatedText,
        detectedMode,
        engineUsed,
      };
    }

    // 3. Delegate to AI engines with graceful fallback
    try {
      const translatedText = await translateWithAI(text, activeMode, selectedEngine, config);
      return {
        translatedText,
        detectedMode,
        engineUsed: selectedEngine,
      };
    } catch (aiError: any) {
      console.warn(`AI Translation failed (${selectedEngine}), falling back to Rules:`, aiError);
      
      // Execute rule-based fallback
      const { translatedText } = await this.rulesTranslator.translate(text, activeMode);
      
      return {
        translatedText,
        detectedMode,
        engineUsed: 'rules',
        isFallback: true,
        error: aiError.message || 'AI translation failed. Used local rules engine fallback.'
      };
    }
  }
}

// Export single instance for global application use
export const globalTranslator = new TranslatorEngine();
export { detectLanguage, recommendTranslationMode };
