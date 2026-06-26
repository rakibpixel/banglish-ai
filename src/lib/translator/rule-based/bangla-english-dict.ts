// Phrase/Word pairs for basic Bangla <-> English translations without AI.
const PHRASE_PAIRS: [string, string][] = [
  // Common Conversational Phrases
  ['কেমন আছেন', 'How are you?'],
  ['কেমন আছো', 'How are you?'],
  ['কেমন আছিস', 'How are you?'],
  ['আমি ভালো আছি', 'I am fine.'],
  ['আমি ভালো', 'I am fine.'],
  ['ধন্যবাদ', 'Thank you.'],
  ['অনেক ধন্যবাদ', 'Thank you very much.'],
  ['স্বাগতম', 'Welcome.'],
  ['শুভ সকাল', 'Good morning.'],
  ['শুভ রাত্রি', 'Good night.'],
  ['ঠিক আছে', 'Alright / Okay.'],
  ['আমার নাম', 'My name is'],
  ['আমি তোমাকে ভালোবাসি', 'I love you.'],
  ['আমি ভাত খাই', 'I eat rice.'],
  ['তুমি কেমন আছো', 'How are you?'],
  
  // Single Words - Pronouns
  ['আমি', 'I'],
  ['তুমি', 'you'],
  ['আপনি', 'you'],
  ['তোমরা', 'you all'],
  ['আমরা', 'we'],
  ['সে', 'he/she'],
  ['তারা', 'they'],
  ['আমার', 'my'],
  ['তোমার', 'your'],
  ['আপনার', 'your'],
  ['আমাদের', 'our'],
  
  // Single Words - Nouns / Verbs / Adjectives
  ['নাম', 'name'],
  ['ভাত', 'rice'],
  ['পানি', 'water'],
  ['খাবার', 'food'],
  ['বাড়ি', 'house'],
  ['গাড়ি', 'car'],
  ['টাকা', 'money'],
  ['রাস্তা', 'road'],
  ['বই', 'book'],
  ['কলম', 'pen'],
  ['দেশ', 'country'],
  ['দিন', 'day'],
  ['রাত', 'night'],
  ['সময়', 'time'],
  ['কাজ', 'work'],
  ['কথা', 'speech / talk'],
  ['ভালো', 'good'],
  ['খারাপ', 'bad'],
  ['সুন্দর', 'beautiful'],
  ['চমৎকার', 'excellent'],
  ['দারুণ', 'awesome'],
  ['খুব', 'very'],
  ['অনেক', 'many / much'],
  ['কিছু', 'some'],
  ['এখন', 'now'],
  ['আজ', 'today'],
  ['কাল', 'tomorrow / yesterday'],
  
  // Questions
  ['কি', 'what'],
  ['কী', 'what'],
  ['কেন', 'why'],
  ['কোথায়', 'where'],
  ['কখন', 'when'],
  ['কে', 'who'],
  ['কেমন', 'how'],
  ['কবে', 'when'],
  ['না', 'no'],
  ['হ্যাঁ', 'yes'],
];

export const BANGLA_TO_ENGLISH: Record<string, string> = {};
export const ENGLISH_TO_BANGLA: Record<string, string> = {};

PHRASE_PAIRS.forEach(([bangla, english]) => {
  const enLower = english.toLowerCase().replace(/[.,?!]/g, '');
  
  BANGLA_TO_ENGLISH[bangla] = english;
  
  if (!ENGLISH_TO_BANGLA[enLower]) {
    ENGLISH_TO_BANGLA[enLower] = bangla;
  }
  
  // Also map with exact casing
  const enClean = english.replace(/[.,?!]/g, '');
  if (!ENGLISH_TO_BANGLA[enClean]) {
    ENGLISH_TO_BANGLA[enClean] = bangla;
  }
});
