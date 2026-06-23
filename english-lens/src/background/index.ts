const cache = new Map<string, TranslationResult>();

interface Definition {
  partOfSpeech: string;
  translations: string[];
}

interface TranslationResult {
  word: string;
  wordTranslation: string;
  transcription: string;
  sentence: string;
  sentenceTranslation: string;
  definitions: Definition[];
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'TRANSLATE') {
    handleTranslate(message.word, message.sentence).then(sendResponse);
    return true;
  }
});

async function handleTranslate(word: string, sentence: string): Promise<TranslationResult> {
  const cacheKey = `${word}:${sentence.slice(0, 50)}`;
  if (cache.has(cacheKey)) return cache.get(cacheKey)!;

  const isPhrase = word.includes(' ');

  try {
    const [wordData, sentenceTranslation] = await Promise.all([
      isPhrase ? Promise.resolve({ translation: '', transcription: '', definitions: [] }) : fetchWordData(word),
      googleTranslate(sentence),
    ]);

    const result: TranslationResult = {
      word,
      wordTranslation: isPhrase ? sentenceTranslation : wordData.translation,
      transcription: wordData.transcription,
      sentence,
      sentenceTranslation,
      definitions: wordData.definitions,
    };

    cache.set(cacheKey, result);
    return result;
  } catch (e) {
    return {
      word,
      wordTranslation: '—',
      transcription: '',
      sentence,
      sentenceTranslation: '—',
      definitions: [],
    };
  }
}

async function fetchWordData(word: string) {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=ru&dt=t&dt=bd&dt=rm&q=${encodeURIComponent(word)}`;
  const res = await fetch(url);
  const data = await res.json();

  const translation = data[0]?.[0]?.[0] ?? '—';
  const transcription = data[2] ?? '';

  const definitions: Definition[] = [];
  if (Array.isArray(data[1])) {
    for (const entry of data[1]) {
      const partOfSpeech = entry[0] as string;
      const translations = (entry[2] as [string][]).slice(0, 3).map((t: [string]) => t[0]);
      definitions.push({ partOfSpeech, translations });
    }
  }

  return { translation, transcription, definitions };
}

async function googleTranslate(text: string): Promise<string> {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=ru&dt=t&q=${encodeURIComponent(text)}`;
  const res = await fetch(url);
  const data = await res.json();
  return data[0].map((part: [string]) => part[0]).join('');
}
