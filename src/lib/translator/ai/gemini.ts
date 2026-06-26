import { TranslationMode } from '../types';

export async function translateWithGemini(
  text: string,
  mode: TranslationMode,
  apiKey: string,
  customSystemPrompt?: string
): Promise<string> {
  if (!apiKey) {
    throw new Error('Gemini API key is required. Please add it in Settings.');
  }

  const defaultPrompts: Record<TranslationMode, string> = {
    'bn-to-bg': 'Translate the following Bangla text into natural, colloquial Banglish (Bengali phonetically written in the English/Latin alphabet). Write it the way native speakers type Banglish in casual chats (e.g., use "ami bhalo achi" instead of robotic forms). Output ONLY the translated text with no explanation, quotes, or markdown wrappers.',
    'bg-to-bn': 'Translate the following Banglish (Bengali phonetically written in English letters) into standard Bengali script (Bangla). Output ONLY the translated text with no explanation, quotes, or markdown wrappers.',
    'bn-to-en': 'Translate the following Bangla text into natural, grammatically correct English. Output ONLY the translated text with no explanation, quotes, or markdown wrappers.',
    'en-to-bn': 'Translate the following English text into natural Bangla (Bengali script). Output ONLY the translated text with no explanation, quotes, or markdown wrappers.',
    'auto': 'Detect the language (Bangla, English, or Banglish) and translate it to the logical alternative. Output ONLY the translated text with no explanation, quotes, or markdown wrappers.'
  };

  const systemInstruction = customSystemPrompt || defaultPrompts[mode] || defaultPrompts['auto'];

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text }]
          }
        ],
        systemInstruction: {
          parts: [{ text: systemInstruction }]
        },
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 1024
        }
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `API error (${response.status})`);
    }

    const data = await response.json();
    const resultText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!resultText) {
      throw new Error('Invalid response structure received from Gemini API.');
    }

    return resultText.trim();
  } catch (error: any) {
    console.error('Gemini translation error:', error);
    throw new Error(error.message || 'Failed to translate with Gemini');
  }
}
