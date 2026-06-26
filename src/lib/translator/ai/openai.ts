import { TranslationMode } from '../types';

export async function translateWithOpenAI(
  text: string,
  mode: TranslationMode,
  apiKey: string,
  customSystemPrompt?: string
): Promise<string> {
  if (!apiKey) {
    throw new Error('OpenAI API key is required. Please add it in Settings.');
  }

  const defaultPrompts: Record<TranslationMode, string> = {
    'bn-to-bg': 'Translate the following Bangla text into natural, colloquial Banglish (Bengali phonetically written in the English/Latin alphabet). Write it the way native speakers type Banglish in casual chats. Output ONLY the translated text with no explanation, quotes, or markdown wrappers.',
    'bg-to-bn': 'Translate the following Banglish (Bengali phonetically written in English letters) into standard Bengali script (Bangla). Output ONLY the translated text with no explanation, quotes, or markdown wrappers.',
    'bn-to-en': 'Translate the following Bangla text into natural, grammatically correct English. Output ONLY the translated text with no explanation, quotes, or markdown wrappers.',
    'en-to-bn': 'Translate the following English text into natural Bangla (Bengali script). Output ONLY the translated text with no explanation, quotes, or markdown wrappers.',
    'auto': 'Detect the language (Bangla, English, or Banglish) and translate it to the logical alternative. Output ONLY the translated text with no explanation, quotes, or markdown wrappers.'
  };

  const systemInstruction = customSystemPrompt || defaultPrompts[mode] || defaultPrompts['auto'];

  const url = 'https://api.openai.com/v1/chat/completions';

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemInstruction },
          { role: 'user', content: text }
        ],
        temperature: 0.3,
        max_tokens: 1024
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `API error (${response.status})`);
    }

    const data = await response.json();
    const resultText = data.choices?.[0]?.message?.content;

    if (!resultText) {
      throw new Error('Invalid response structure received from OpenAI API.');
    }

    return resultText.trim();
  } catch (error: any) {
    console.error('OpenAI translation error:', error);
    throw new Error(error.message || 'Failed to translate with OpenAI');
  }
}
