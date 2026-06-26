import { translateBnToBgPhonetic, translateBgToBnPhonetic } from '../src/lib/translator/rule-based/phonetics';
import { RuleBasedTranslator } from '../src/lib/translator/rule-based';

async function runTests() {
  console.log('=== Running Banglish AI Phonetic translation tests ===\n');

  const bnToBgTests = [
    { input: 'হচ্ছেনা', expected: 'hocche na' },
    { input: 'করতেছি', expected: 'kortesi' },
    { input: 'করছি', expected: 'korchi' },
    { input: 'চাচ্ছি', expected: 'chachchi' },
    { input: 'ছিলাম', expected: 'chilam' },
    { input: 'আছি', expected: 'achi' },
    { input: 'যাবো', expected: 'jabo' },
    { input: 'ভাই', expected: 'bhai' },
    { input: 'অনেক', expected: 'onek' },
    { input: 'আজকে', expected: 'ajke' },
    { input: 'কিছু', expected: 'kichu' },
    { input: 'এখন', expected: 'ekhon' },
    { input: 'কেমন', expected: 'kemon' },
    { input: 'ভালো', expected: 'bhalo' },
    { input: 'পাগল', expected: 'pagol' },
    { input: 'কষ্ট', expected: 'kosto' },
    { input: 'মুক্ত', expected: 'mukto' },
    { input: 'শব্দ', expected: 'shobdo' }
  ];

  const translator = new RuleBasedTranslator();
  let passed = 0;

  console.log('Testing Bangla -> Banglish (Phonetics + Dict):');
  for (const t of bnToBgTests) {
    const { translatedText } = await translator.translate(t.input, 'bn-to-bg');
    const isOk = translatedText.toLowerCase().trim() === t.expected.toLowerCase().trim();
    if (isOk) {
      console.log(`✓ [PASS] "${t.input}" -> "${translatedText}"`);
      passed++;
    } else {
      console.log(`✗ [FAIL] "${t.input}" -> expected "${t.expected}", got "${translatedText}"`);
    }
  }

  console.log(`\nResults: Passed ${passed}/${bnToBgTests.length}`);
  
  if (passed === bnToBgTests.length) {
    console.log('\n🎉 ALL PHONETIC TESTS PASSED SUCCESSFULLY!');
  } else {
    console.warn('\n⚠️ Some phonetic tests did not match expected values.');
  }
}

runTests().catch(err => {
  console.error('Error running tests:', err);
  process.exit(1);
});
