import { TranslationMode, TranslationEngine } from '../types';
import { BANGLA_TO_BANGLISH, BANGLISH_TO_BANGLA } from './bangla-banglish-dict';
import { BANGLA_TO_ENGLISH, ENGLISH_TO_BANGLA } from './bangla-english-dict';
import { translateBnToBgPhonetic, translateBgToBnPhonetic } from './phonetics';

/**
 * Clean punctuation from a string to prepare for dictionary lookup.
 */
function cleanWord(word: string): string {
  return word.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"'\n]/g, '').trim();
}

/**
 * Rule-Based Translation Engine implementation.
 */
export class RuleBasedTranslator {
  async translate(
    text: string,
    mode: TranslationMode
  ): Promise<{ translatedText: string; engineUsed: TranslationEngine }> {
    if (!text || !text.trim()) {
      return { translatedText: '', engineUsed: 'rules' };
    }

    let result = '';

    switch (mode) {
      case 'bn-to-bg':
        result = this.translateBnToBg(text);
        break;
      case 'bg-to-bn':
        result = this.translateBgToBn(text);
        break;
      case 'bn-to-en':
        result = this.translateBnToEn(text);
        break;
      case 'en-to-bn':
        result = this.translateEnToBn(text);
        break;
      default:
        result = text;
    }

    return {
      translatedText: result,
      engineUsed: 'rules'
    };
  }

  /**
   * Translate Bangla to Banglish using Dictionary + Rules
   */
  private translateBnToBg(text: string): string {
    // 1. Direct dictionary lookup for the entire text (case-insensitive)
    const directMatch = BANGLA_TO_BANGLISH[text.trim()];
    if (directMatch) return directMatch;

    // 2. Word-by-word lookup, using phonetic conversion as fallback
    // Regex splits by spaces and punctuation while keeping the punctuation
    const tokens = text.split(/([^\u0980-\u09FFa-zA-Z0-9]+)/);
    
    return tokens.map(token => {
      if (/[\u0980-\u09FF]/.test(token)) {
        const cleaned = cleanWord(token);
        const dictMatch = BANGLA_TO_BANGLISH[cleaned];
        if (dictMatch) {
          // Re-attach case/punctuation if needed
          return token.replace(cleaned, dictMatch);
        }
        // Fallback to phonetic rules
        return translateBnToBgPhonetic(token);
      }
      return token;
    }).join('');
  }

  /**
   * Translate Banglish to Bangla using Dictionary + Rules
   */
  private translateBgToBn(text: string): string {
    const directMatch = BANGLISH_TO_BANGLA[text.trim().toLowerCase()];
    if (directMatch) return directMatch;

    const tokens = text.split(/([^a-zA-Z0-9]+)/);
    
    return tokens.map(token => {
      if (/^[a-zA-Z0-9]+$/.test(token)) {
        const cleaned = cleanWord(token).toLowerCase();
        const dictMatch = BANGLISH_TO_BANGLA[cleaned];
        if (dictMatch) {
          return dictMatch;
        }
        // Fallback to phonetic rules
        return translateBgToBnPhonetic(token);
      }
      return token;
    }).join('');
  }

  /**
   * Translate Bangla to English using Dictionary + phonetic fallback
   */
  private translateBnToEn(text: string): string {
    const trimmed = text.trim();
    // 1. Check full phrase book dictionary first
    if (BANGLA_TO_ENGLISH[trimmed]) {
      return BANGLA_TO_ENGLISH[trimmed];
    }

    // 2. Tokenize and translate word-by-word, falling back to phonetic transliteration (useful for names/unknown nouns)
    const tokens = text.split(/([^\u0980-\u09FFa-zA-Z0-9]+)/);
    
    return tokens.map(token => {
      if (/[\u0980-\u09FF]/.test(token)) {
        const cleaned = cleanWord(token);
        
        // Dictionary lookup
        if (BANGLA_TO_ENGLISH[cleaned]) {
          return BANGLA_TO_ENGLISH[cleaned].toLowerCase();
        }
        
        // Fallback to Banglish phonetic rules
        return translateBnToBgPhonetic(token);
      }
      return token;
    }).join('');
  }

  /**
   * Translate English to Bangla using Dictionary + phonetic fallback
   */
  private translateEnToBn(text: string): string {
    const trimmed = text.trim().toLowerCase().replace(/[.,?!]/g, '');
    if (ENGLISH_TO_BANGLA[trimmed]) {
      return ENGLISH_TO_BANGLA[trimmed];
    }

    const tokens = text.split(/([^a-zA-Z0-9]+)/);
    
    return tokens.map(token => {
      if (/^[a-zA-Z0-9]+$/.test(token)) {
        const cleaned = cleanWord(token).toLowerCase();
        
        if (ENGLISH_TO_BANGLA[cleaned]) {
          return ENGLISH_TO_BANGLA[cleaned];
        }
        
        // Fallback to phonetic mapping (as if they typed Banglish)
        return translateBgToBnPhonetic(token);
      }
      return token;
    }).join('');
  }
}
