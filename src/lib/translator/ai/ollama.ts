import { TranslationMode } from '../types';

export async function translateWithOllama(
  text: string,
  mode: TranslationMode,
  endpointUrl: string = 'http://localhost:11434',
  customSystemPrompt?: string
): Promise<string> {
  const url = `${endpointUrl.replace(/\/$/, '')}/api/chat`;

  const defaultPrompts: Record<TranslationMode, string> = {
    'bn-to-bg': 'Translate the following Bangla text into natural, colloquial Banglish (Bengali phonetically written in the English/Latin alphabet). Write it the way native speakers type Banglish in casual chats. Output ONLY the translated text with no explanation, quotes, or markdown wrappers.',
    'bg-to-bn': 'Translate the following Banglish (Bengali phonetically written in English letters) into standard Bengali script (Bangla). Output ONLY the translated text with no explanation, quotes, or markdown wrappers.',
    'bn-to-en': 'Translate the following Bangla text into natural, grammatically correct English. Output ONLY the translated text with no explanation, quotes, or markdown wrappers.',
    'en-to-bn': 'Translate the following English text into natural Bangla (Bengali script). Output ONLY the translated text with no explanation, quotes, or markdown wrappers.',
    'auto': 'Detect the language (Bangla, English, or Banglish) and translate it to the logical alternative. Output ONLY the translated text with no explanation, quotes, or markdown wrappers.'
  };

  const systemInstruction = customSystemPrompt || defaultPrompts[mode] || defaultPrompts['auto'];

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'qwen2.5:3b', // recommended lightweight multi-lingual model, or llama3
        messages: [
          { role: 'system', content: systemInstruction },
          { role: 'user', content: text }
        ],
        options: {
          temperature: 0.3
        },
        stream: false
      })
    });

    if (!response.ok) {
      throw new Error(`Ollama connection error (${response.status}). Make sure Ollama is running locally and CORS is enabled.`);
    }

    const data = await response.json();
    const resultText = data.message?.content;

    if (!resultText) {
      throw new Error('Invalid response structure received from Ollama API.');
    }

    return resultText.trim();
  } catch (error: any) {
    console.error('Ollama translation error:', error);
    throw new Error(error.message || 'Failed to connect to local Ollama. Please ensure it is running and accessible.');
  }
}
