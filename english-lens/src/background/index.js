"use strict";
const cache = new Map();
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message.type === 'TRANSLATE') {
        handleTranslate(message.word, message.sentence).then(sendResponse);
        return true;
    }
});
async function handleTranslate(word, sentence) {
    const cacheKey = `${word}:${sentence.slice(0, 50)}`;
    if (cache.has(cacheKey))
        return cache.get(cacheKey);
    const isPhrase = word.includes(' ');
    try {
        const [wordData, sentenceTranslation] = await Promise.all([
            isPhrase ? Promise.resolve({ translation: '', transcription: '', definitions: [] }) : fetchWordData(word),
            googleTranslate(sentence),
        ]);
        const result = {
            word,
            wordTranslation: isPhrase ? sentenceTranslation : wordData.translation,
            transcription: wordData.transcription,
            sentence,
            sentenceTranslation,
            definitions: wordData.definitions,
        };
        cache.set(cacheKey, result);
        return result;
    }
    catch (e) {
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
async function fetchWordData(word) {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=ru&dt=t&dt=bd&dt=rm&q=${encodeURIComponent(word)}`;
    const res = await fetch(url);
    const data = await res.json();
    const translation = data[0]?.[0]?.[0] ?? '—';
    const transcription = data[2] ?? '';
    const definitions = [];
    if (Array.isArray(data[1])) {
        for (const entry of data[1]) {
            const partOfSpeech = entry[0];
            const translations = entry[2].slice(0, 3).map((t) => t[0]);
            definitions.push({ partOfSpeech, translations });
        }
    }
    return { translation, transcription, definitions };
}
async function googleTranslate(text) {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=ru&dt=t&q=${encodeURIComponent(text)}`;
    const res = await fetch(url);
    const data = await res.json();
    return data[0].map((part) => part[0]).join('');
}
