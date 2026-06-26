import { TranslationMode, TranslationEngine, EngineConfig } from '../types';
import { translateWithGemini } from './gemini';
import { translateWithOpenAI } from './openai';
import { translateWithOllama } from './ollama';

/**
 * Coordinate AI-based translation requests.
 */
export async function translateWithAI(
  text: string,
  mode: TranslationMode,
  engine: Exclude<TranslationEngine, 'rules'>,
  config: Partial<EngineConfig>
): Promise<string> {
  switch (engine) {
    case 'gemini':
      return translateWithGemini(
        text,
        mode,
        config.geminiApiKey || '',
        config.customPrompt
      );
    case 'openai':
      return translateWithOpenAI(
        text,
        mode,
        config.openaiApiKey || '',
        config.customPrompt
      );
    case 'ollama':
      return translateWithOllama(
        text,
        mode,
        config.ollamaUrl || 'http://localhost:11434',
        config.customPrompt
      );
    default:
      throw new Error(`Unsupported AI engine: ${engine}`);
  }
}
