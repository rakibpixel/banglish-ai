// Primary word list for Bangla <-> Banglish dictionary translation.
// Feel free to extend this list with thousands of entries.
const DICTIONARY_PAIRS: [string, string][] = [
  // User examples
  ['হচ্ছেনা', 'hocche na'],
  ['করতেছি', 'kortesi'],
  ['করছি', 'korchi'],
  ['চাচ্ছি', 'chachchi'],
  ['ছিলাম', 'chilam'],
  ['আছি', 'achi'],
  ['যাবো', 'jabo'],
  ['দেই', 'dei'],
  ['ভাই', 'bhai'],
  ['অনেক', 'onek'],
  ['আজকে', 'ajke'],
  ['কিছু', 'kichu'],
  ['এখন', 'ekhon'],
  ['পারবো', 'parbo'],
  ['ধন্যবাদ', 'dhonnobad'],
  
  // Pronouns
  ['আমি', 'ami'],
  ['তূমি', 'tumi'], // commonly misspelled
  ['তুমি', 'tumi'],
  ['সে', 'she'],
  ['আমরা', 'amra'],
  ['তোমরা', 'tomra'],
  ['আপনারা', 'apnara'],
  ['তারা', 'tara'],
  ['তিনি', 'tini'],
  ['আপনি', 'apni'],
  ['tora', 'tora'], // reverse mapping handles this but we define here
  ['তোরা', 'tora'],
  ['ওরা', 'ora'],
  ['এরা', 'era'],
  
  // Common Verbs
  ['করুন', 'korun'],
  ['করো', 'koro'],
  ['করছি', 'korchi'],
  ['করেছি', 'korechi'],
  ['করবো', 'korbo'],
  ['খাই', 'khai'],
  ['খাও', 'khao'],
  ['খান', 'khan'],
  ['খাচ্ছে', 'khacche'],
  ['খাচ্ছি', 'khachchi'],
  ['খাবো', 'khabo'],
  ['যাই', 'jai'],
  ['যাও', 'jao'],
  ['যান', 'zan'],
  ['যাচ্ছি', 'jachchi'],
  ['গিয়েছিলাম', 'giyechilam'],
  ['আসি', 'ashi'],
  ['আসুন', 'ashun'],
  ['আসো', 'asho'],
  ['আসছি', 'ashchi'],
  ['বলুন', 'bolun'],
  ['বলো', 'bolo'],
  ['বলছি', 'bolchi'],
  ['বলেছি', 'bolechi'],
  ['বলবো', 'bolbo'],
  ['পড়ো', 'poro'],
  ['পড়ুন', 'porun'],
  ['লিখুন', 'likhun'],
  ['লেখো', 'lekho'],
  ['দেখো', 'dekho'],
  ['দেখুন', 'dekhun'],
  ['শুনুন', 'shunun'],
  ['শোনো', 'shono'],
  ['হবে', 'hobe'],
  ['হয়েছে', 'hoyese'],
  
  // Nouns & Common Words
  ['ভালো', 'bhalo'],
  ['খারাপ', 'kharap'],
  ['সুন্দর', 'shundor'],
  ['চমৎকার', 'chomokkar'],
  ['দারুণ', 'darun'],
  ['কেমন', 'kemon'],
  ['কোথায়', 'kothay'],
  ['কখন', 'kokhon'],
  ['কি', 'ki'],
  ['কী', 'ki'],
  ['কেন', 'keno'],
  ['কে', 'ke'],
  ['কার', 'kar'],
  ['কিভাবে', 'kibhabe'],
  ['কেমনে', 'kemne'],
  ['কবে', 'kobe'],
  ['না', 'na'],
  ['হ্যাঁ', 'ha'],
  ['অবশ্যই', 'obossoi'],
  
  // Relations
  ['মা', 'ma'],
  ['বাবা', 'baba'],
  ['বোন', 'bon'],
  ['দাদা', 'dada'],
  ['দাদী', 'dadi'],
  ['নানা', 'nana'],
  ['নানী', 'nani'],
  ['বন্ধু', 'bondhu'],
  ['মানুষ', 'manush'],
  
  // Everyday objects
  ['ভাত', 'bhat'],
  ['পানি', 'pani'],
  ['খাবার', 'khabar'],
  ['বাড়ি', 'bari'],
  ['গাড়ি', 'gari'],
  ['টাকা', 'taka'],
  ['রাস্তা', 'rasta'],
  ['বই', 'boi'],
  ['কলম', 'kolom'],
  ['দেশ', 'desh'],
  ['দিন', 'din'],
  ['রাত', 'raat'],
  ['সকাল', 'shokal'],
  ['সন্ধ্যা', 'shondha'],
  ['সময়', 'somoy'],
  ['কাজ', 'kaj'],
  ['কথা', 'kotha'],
  ['শরীর', 'shorir'],
  ['মন', 'mon'],
  ['খুশি', 'khushi'],
  ['কষ্ট', 'kosto'],
  ['ভালোবাসা', 'bhalobasha'],
  ['আজ', 'aj'],
  ['কাল', 'kal'],
  ['গতকাল', 'gotokal'],
  ['আগামীকাল', 'agamikal'],
];

// Dictionary lookups
export const BANGLA_TO_BANGLISH: Record<string, string> = {};
export const BANGLISH_TO_BANGLA: Record<string, string> = {};

// Initialize dictionaries
DICTIONARY_PAIRS.forEach(([bangla, banglish]) => {
  // Normalize keys to lowercase for Banglish lookup
  const bgLower = banglish.toLowerCase();
  
  // Populate maps
  BANGLA_TO_BANGLISH[bangla] = banglish;
  
  // For Banglish -> Bangla, we map both lowercase and standard cases.
  // Avoid overwriting if a mapping already exists.
  if (!BANGLISH_TO_BANGLA[bgLower]) {
    BANGLISH_TO_BANGLA[bgLower] = bangla;
  }
  if (!BANGLISH_TO_BANGLA[banglish]) {
    BANGLISH_TO_BANGLA[banglish] = bangla;
  }
});

// Add extra synonyms/spellings for common Banglish terms
const BANGLISH_OVERRIDE_PAIRS: [string, string][] = [
  ['bhalo', 'ভালো'],
  ['valobashi', 'ভালোবাসি'],
  ['valobasi', 'ভালোবাসি'],
  ['bhalobashi', 'ভালোবাসা'],
  ['korso', 'করছ'],
  ['korsos', 'করছিস'],
  ['hobe', 'হবে'],
  ['habe', 'হবে'],
  ['ase', 'আছে'],
  ['ache', 'আছে'],
  ['nai', 'নাই'],
  ['nei', 'নেই'],
  ['naki', 'নাকি'],
  ['kemne', 'কেমনে'],
  ['kothay', 'কোথায়'],
  ['kutay', 'কোথায়'],
  ['dhonnobad', 'ধন্যবাদ'],
  ['thnx', 'ধন্যবাদ'],
  ['thanks', 'ধন্যবাদ'],
  ['plz', 'দয়া করে'],
  ['please', 'দয়া করে'],
];

BANGLISH_OVERRIDE_PAIRS.forEach(([bg, bn]) => {
  BANGLISH_TO_BANGLA[bg.toLowerCase()] = bn;
});
