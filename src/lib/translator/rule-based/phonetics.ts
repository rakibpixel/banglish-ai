import { CHAR_MAP_BN_TO_BG, CHAR_MAP_BG_TO_BN } from './character-map';

// Special conjunct rules for Bangla -> Banglish
const SPECIAL_CONJUNCTS: Record<string, string> = {
  'ক্ষ': 'kkh', // Will be overridden to 'kh' at the start of a word
  'জ্ঞ': 'ggo', // Will be overridden to 'gyo' at the start of a word
  'চ্ছ': 'cch',
  'ঞ্ছ': 'nch',
  'ঞ্জ': 'nj',
  'ঞ্চ': 'nch',
  'ত্ত': 'tt',
  'দ্ধ': 'ddh',
  'ন্ধ': 'ndh',
  'ম্প': 'mp',
  'ম্ভ': 'mbh',
  'ষ্ঠ': 'shth',
  'ষ্ট': 'sht',
  'ল্ড': 'ld',
  'ল্ট': 'lt',
  'ন্ত': 'nt',
  'ন্দ': 'nd',
  'ঙ্গ': 'ng',
  'ঙ্ক': 'nk',
  'ঙ্খ': 'nkh',
  'প্ত': 'pt',
  'স্প': 'sp',
  'স্ত': 'st',
  'স্থ': 'sth',
  'স্ব': 'sh',
  'দ্ব': 'd',
  'ল্ল': 'll',
  'প্ল': 'pl',
  'ব্ল': 'bl',
  'গ্ল': 'gl',
  'ক্ল': 'kl',
  'ফ্ল': 'fl',
  'দ্দ্ব': 'dd',
  'ত্ত্ব': 'tt',
};

const BANGLA_NUMBERS: Record<string, string> = {
  '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4',
  '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9'
};

const ENGLISH_NUMBERS_TO_BANGLA: Record<string, string> = {
  '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪',
  '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯'
};

// Check if character is a Bangla consonant
function isBanglaConsonant(char: string): boolean {
  if (!char) return false;
  const code = char.charCodeAt(0);
  // Consonants range in Bangla: ঩ (0x0995) to হ (0x09B9), plus ড়, ঢ়, য়, ৎ
  return (code >= 0x0995 && code <= 0x09B9) || 
         char === 'ড়' || char === 'ঢ়' || char === 'য়' || char === 'ৎ';
}

// Check if character is a Bangla vowel sign (kar)
function isBanglaKar(char: string): boolean {
  if (!char) return false;
  const kars = ['া', 'ি', 'ী', 'ু', 'ূ', 'ৃ', 'ে', 'ৈ', 'ো', 'ৌ'];
  return kars.includes(char);
}

/**
 * Phonetically translates a single Bangla word to Banglish.
 */
export function translateWordBnToBg(word: string): string {
  if (!word) return '';

  // Handle numbers
  let mappedWord = '';
  let isNumber = true;
  for (const char of word) {
    if (BANGLA_NUMBERS[char] !== undefined) {
      mappedWord += BANGLA_NUMBERS[char];
    } else {
      isNumber = false;
      break;
    }
  }
  if (isNumber) return mappedWord;

  let result = '';
  let i = 0;
  const len = word.length;

  while (i < len) {
    const char = word[i];

    // Check for 3-character sequences (consonant + hasant + consonant)
    if (i + 2 < len && word[i + 1] === '্') {
      const conjunct = char + '্' + word[i + 2];
      
      // Special conjunct mapping
      if (SPECIAL_CONJUNCTS[conjunct]) {
        let mapped = SPECIAL_CONJUNCTS[conjunct];
        // Special case: start of word
        if (i === 0) {
          if (conjunct === 'ক্ষ') mapped = 'kh';
          if (conjunct === 'জ্ঞ') mapped = 'gyo';
        }
        
        // Check if followed by kar
        if (i + 3 < len && isBanglaKar(word[i + 3])) {
          const kar = word[i + 3];
          result += mapped + (CHAR_MAP_BN_TO_BG[kar] || '');
          i += 4;
        } else {
          // If at the start or end of the word, add inherent 'o' for conjunct
          const endsWithVowelO = /([tds]|dh|th|sh)$/i.test(mapped);
          if (i === 0) {
            result += mapped + 'o';
          } else if (i + 3 === len && endsWithVowelO) {
            result += mapped + 'o';
          } else {
            result += mapped;
          }
          i += 3;
        }
        continue;
      }
      
      // Default conjunct fallback: merge the two consonants
      const c1 = CHAR_MAP_BN_TO_BG[char] || '';
      const c2Char = word[i + 2];
      const c2 = c2Char === 'য' ? 'y' : (CHAR_MAP_BN_TO_BG[c2Char] || '');
      const merged = c1 + c2;

      if (i + 3 < len && isBanglaKar(word[i + 3])) {
        const kar = word[i + 3];
        result += merged + (CHAR_MAP_BN_TO_BG[kar] || '');
        i += 4;
      } else {
        const endsWithVowelO = /([tds]|dh|th|sh)$/i.test(merged);
        if (i === 0) {
          result += merged + 'o';
        } else if (i + 3 === len && endsWithVowelO) {
          result += merged + 'o';
        } else {
          result += merged;
        }
        i += 3;
      }
      continue;
    }

    // Handle single characters
    // 1. Independent Vowels
    if (CHAR_MAP_BN_TO_BG[char] && !isBanglaConsonant(char) && !isBanglaKar(char) && char !== '্') {
      result += CHAR_MAP_BN_TO_BG[char];
      i++;
      continue;
    }

    // 2. Consonants
    if (isBanglaConsonant(char)) {
      const baseEnglish = CHAR_MAP_BN_TO_BG[char] || '';
      
      // Check if followed by a kar (vowel sign)
      if (i + 1 < len && isBanglaKar(word[i + 1])) {
        const kar = word[i + 1];
        let karEnglish = CHAR_MAP_BN_TO_BG[kar] || '';
        
        // Fine-tune vowel sounds
        if (kar === 'ি' || kar === 'ী') karEnglish = 'i';
        if (kar === 'ু' || kar === 'ূ') karEnglish = 'u';
        
        result += baseEnglish + karEnglish;
        i += 2;
      } 
      // Check if followed by hasant (handled in conjuncts, but if it is terminal or standalone)
      else if (i + 1 < len && word[i + 1] === '্') {
        result += baseEnglish;
        i += 2;
      }
      // Consonant with no following vowel sign/hasant (inherent vowel checks)
      else {
        result += baseEnglish;
        
        const isLastChar = (i + 1 === len);
        const isFirstChar = (i === 0);
        
        if (isFirstChar && len > 1) {
          // First letter gets inherent 'o' (e.g. 'sob', 'kotha', 'korchi')
          result += 'o';
        } else if (!isLastChar) {
          // Middle letter: gets 'o' if followed by a terminal consonant with no kar
          const nextChar = word[i + 1];
          const isNextLast = (i + 2 === len);
          const isNextNextKar = (i + 2 < len && isBanglaKar(word[i + 2]));
          
          if (isBanglaConsonant(nextChar) && isNextLast && !isNextNextKar) {
            result += 'o';
          }
        }
        i++;
      }
      continue;
    }

    // 3. Modifiers or unhandled characters (like spaces/punctuation/symbols)
    if (CHAR_MAP_BN_TO_BG[char] !== undefined) {
      result += CHAR_MAP_BN_TO_BG[char];
    } else {
      result += char;
    }
    i++;
  }

  // Post-processing adjustments for natural pronunciation
  let postProcessed = result
    // Fix repeating vowels
    .replace(/aa+/g, 'a')
    .replace(/oo+/g, 'o')
    .replace(/ee+/g, 'e')
    // Normalise 'sh' vs 's' for স / শ
    .replace(/s([aeiou])/g, 's$1'); // standardise

  return postProcessed;
}

/**
 * Phonetically translates full Bangla text to Banglish.
 */
export function translateBnToBgPhonetic(text: string): string {
  // Regex to split text by words while keeping delimiters (spaces, punctuation)
  const tokens = text.split(/([^\u0980-\u09FFa-zA-Z0-9]+)/);
  return tokens.map(token => {
    // If token is Bangla, translate it phonetically
    if (/[\u0980-\u09FF]/.test(token)) {
      return translateWordBnToBg(token);
    }
    return token;
  }).join('');
}

/**
 * Phonetically translates a single Banglish word back to Bangla.
 */
export function translateWordBgToBn(word: string): string {
  if (!word) return '';

  const lower = word.toLowerCase();

  // Handle numbers
  let mappedWord = '';
  let isNumber = true;
  for (const char of lower) {
    if (ENGLISH_NUMBERS_TO_BANGLA[char] !== undefined) {
      mappedWord += ENGLISH_NUMBERS_TO_BANGLA[char];
    } else {
      isNumber = false;
      break;
    }
  }
  if (isNumber) return mappedWord;

  let result = '';
  let i = 0;
  const len = lower.length;

  const phoneticsBgToBn: [string, string][] = [
    // Multi-char sequences
    ['kkh', 'ক্ষ'],
    ['cch', 'চ্ছ'],
    ['nch', 'ঞ্চ'],
    ['nch', 'ঞ্ছ'],
    ['ggy', 'জ্ঞ'],
    ['ddh', 'দ্ধ'],
    ['ndh', 'ন্ধ'],
    ['mbh', 'ম্ভ'],
    ['sth', 'স্থ'],
    ['sht', 'ষ্ট'],
    ['kh', 'খ'],
    ['gh', 'ঘ'],
    ['ch', 'চ'], // sometimes maps to ছ, but default to চ
    ['jh', 'ঝ'],
    ['th', 'থ'],
    ['dh', 'ধ'],
    ['bh', 'ভ'],
    ['sh', 'শ'],
    ['ph', 'ফ'],
    ['ng', 'ং'],
    
    // Single chars
    ['a', 'া'],
    ['b', 'ব'],
    ['c', 'চ'],
    ['d', 'দ'],
    ['e', 'ে'],
    ['f', 'ফ'],
    ['g', 'গ'],
    ['h', 'হ'],
    ['i', 'ি'],
    ['j', 'জ'],
    ['k', 'ক'],
    ['l', 'ল'],
    ['m', 'ম'],
    ['n', 'ন'],
    ['o', 'ো'],
    ['p', 'প'],
    ['r', 'র'],
    ['s', 'স'],
    ['t', 'ত'],
    ['u', 'ু'],
    ['v', 'ভ'],
    ['w', 'ও'],
    ['y', 'য়'],
    ['z', 'জ'],
  ];

  while (i < len) {
    let matched = false;

    // Try matching multi-char sequences first
    for (const [key, value] of phoneticsBgToBn) {
      if (lower.startsWith(key, i)) {
        const isVowel = ['a', 'e', 'i', 'o', 'u'].includes(key);
        
        if (isVowel) {
          // If vowel is at start of word, use independent vowel
          if (i === 0) {
            const independentVowels: Record<string, string> = {
              'a': 'আ', 'e': 'এ', 'i': 'ই', 'o': 'ও', 'u': 'উ'
            };
            result += independentVowels[key] || value;
          } else {
            // Vowel in middle: use Kar
            result += value;
          }
        } else {
          // Consonant
          result += value;
        }
        
        i += key.length;
        matched = true;
        break;
      }
    }

    if (!matched) {
      // Fallback
      const char = lower[i];
      result += CHAR_MAP_BG_TO_BN[char] || char;
      i++;
    }
  }

  // Adjustments: In Bangla script, a Kar sign (like ে, ি, ো) belongs to the consonant,
  // but in Unicode string order:
  // - ি (kar-i), ু (kar-u), া (kar-a) etc. are stored AFTER the consonant.
  // - ে (kar-e), ো (kar-o) are stored AFTER the consonant in modern Unicode, and the renderer draws it before.
  // So the logical order is always Consonant + Kar. Our parser produces exactly Consonant + Kar!
  
  // However, we need to clean up double vowel kars, e.g. 'াি' or 'াো'.
  // And if two consonants meet without a vowel, we should insert a hasant '্' to make a conjunct,
  // unless the second consonant starts a new syllable or is at the end.
  // For colloquial transliteration, we can leave them adjacent, but inserting a hasant is more accurate.
  // Let's keep it simple and clean up illegal kar combinations.
  let cleaned = result
    .replace(/াা/g, 'া')
    .replace(/িি/g, 'ি')
    .replace(/োো/g, 'ো')
    .replace(/ুু/g, 'ু')
    .replace(/েে/g, 'ে');

  return cleaned;
}

/**
 * Phonetically translates full Banglish text to Bangla.
 */
export function translateBgToBnPhonetic(text: string): string {
  const tokens = text.split(/([^a-zA-Z0-9]+)/);
  return tokens.map(token => {
    if (/^[a-zA-Z0-9]+$/.test(token)) {
      return translateWordBgToBn(token);
    }
    return token;
  }).join('');
}
