import { Language, TranslationMode } from './types';

// Common English stopwords to identify English text
const ENGLISH_WORDS = new Set([
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i', 'it', 'for', 'not', 'on', 'with', 
  'he', 'as', 'you', 'do', 'at', 'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her', 
  'she', 'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what', 'so', 'up', 
  'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me', 'when', 'make', 'can', 'like', 'time', 
  'no', 'just', 'him', 'know', 'take', 'people', 'into', 'year', 'your', 'good', 'some', 'could', 
  'them', 'see', 'other', 'than', 'then', 'now', 'look', 'only', 'come', 'its', 'over', 'think', 
  'also', 'back', 'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well', 'way', 'even', 
  'new', 'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us', 'are', 'is', 'was', 'were'
]);

// Common Banglish words/phrases to identify Banglish text
const BANGLISH_WORDS = new Set([
  'ami', 'tumi', 'she', 'apni', 'amra', 'tomra', 'tora', 'apnara', 'bhai', 'bon', 'ma', 'baba',
  'kemon', 'acho', 'asen', 'bhalo', 'bhalobashi', 'onek', 'khub', 'ajke', 'ekhon', 'kichu',
  'dhonnobad', 'koro', 'korte', 'korchi', 'kortesi', 'korso', 'korben', 'jabo', 'khabo',
  'khabar', 'pani', 'hobe', 'hoise', 'hobe na', 'ase', 'nai', 'achis', 'chilam', 'thako',
  'obossoi', 'parbo', 'parsi', 'kotha', 'bolo', 'taka', 'gari', 'bari', 'shundor', 'pagol',
  'chagol', 'ki', 'na', 'keno', 'kobe', 'kothay', 'kemne', 'kar', 'kake', 'jao', 'khau',
  'asho', 'ashben', 'bosho', 'boshben', 'lekh', 'lekho', 'lekha', 'poro', 'pora', 'ghor',
  'desh', 'manush', 'din', 'raat', 'shokal', 'bikel', 'shondha', 'khushi', 'kosto',
  'rasta', 'bazare', 'bazar', 'dokan', 'boi', 'khat', 'kalam', 'khata', 'chobi', 'gan'
]);

/**
 * Detect the language of a given text.
 * Returns 'bn' (Bangla), 'bg' (Banglish), or 'en' (English).
 */
export function detectLanguage(text: string): Language {
  const trimmed = text.trim();
  if (!trimmed) return 'en';

  // 1. Check for Bangla characters (Unicode range \u0980 to \u09FF)
  const banglaCharCount = (trimmed.match(/[\u0980-\u09FF]/g) || []).length;
  const totalLetters = (trimmed.match(/[a-zA-Z\u0980-\u09FF]/g) || []).length;

  if (totalLetters > 0 && (banglaCharCount / totalLetters) > 0.15) {
    return 'bn';
  }
  if (banglaCharCount > 0 && totalLetters === 0) {
    return 'bn';
  }

  // 2. Clean text and tokenize to check English vs. Banglish
  const words = trimmed.toLowerCase()
    .replace(/[^\w\s\u0980-\u09FF]/g, '') // remove punctuation
    .split(/\s+/);

  let englishScore = 0;
  let banglishScore = 0;

  for (const word of words) {
    if (ENGLISH_WORDS.has(word)) englishScore++;
    if (BANGLISH_WORDS.has(word)) banglishScore++;
  }

  // If there's a clear winner in score, return it
  if (englishScore > banglishScore) return 'en';
  if (banglishScore > englishScore) return 'bg';

  // Heuristics for cases with no dictionary overlap:
  // Banglish phonetic endings (e.g., -esi, -so, -bi, -bo, -te, -chi, -ni, -en, -ta, -ra)
  const hasBanglishPatterns = words.some(word => 
    /^[a-z]+(esi|so|bi|bo|te|chi|ni|en|ta|ra|da|di|er|ar|or|ay|oy)$/.test(word) ||
    word === 'ki' || word === 'na' || word === 'o' || word === 'e'
  );

  if (hasBanglishPatterns) {
    return 'bg';
  }

  return 'en';
}

/**
 * Recommends a translation mode based on the detected source language.
 */
export function recommendTranslationMode(text: string): TranslationMode {
  const detected = detectLanguage(text);
  
  switch (detected) {
    case 'bn':
      // Bangla source: user likely wants Bangla -> Banglish or Bangla -> English.
      // Default to Bangla -> Banglish as it's the signature feature.
      return 'bn-to-bg';
    case 'bg':
      return 'bg-to-bn';
    case 'en':
    default:
      return 'en-to-bn';
  }
}
