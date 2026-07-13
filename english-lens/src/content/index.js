import { jsx as _jsx, Fragment as _Fragment } from "react/jsx-runtime";
import { createRoot } from 'react-dom/client';
import { Tooltip } from './Tooltip';
import { getWordAtPoint } from './textExtractor';
const container = document.createElement('div');
container.id = 'english-lens-root';
document.documentElement.appendChild(container);
const root = createRoot(container);
let currentWord = '';
// Отменяем скрытие когда курсор на тултипе
container.addEventListener('mouseenter', () => {
    // просто не даём событию mousedown закрыть тултип
});
document.addEventListener('mouseup', async (e) => {
    // Если клик на тултипе — не закрываем
    if (container.contains(e.target))
        return;
    const selection = window.getSelection();
    const selectedText = selection?.toString().trim();
    // Одно слово
    if (selectedText && !selectedText.includes(' ')) {
        const result = getWordAtPoint(e.clientX, e.clientY);
        if (!result)
            return;
        const rect = selection.getRangeAt(0).getBoundingClientRect();
        currentWord = result.word;
        const loadingData = {
            word: result.word,
            wordTranslation: '',
            transcription: '',
            sentence: result.sentence,
            sentenceTranslation: '',
            definitions: [],
            loading: true,
        };
        root.render(_jsx(Tooltip, { data: loadingData, x: rect.left, y: rect.bottom }));
        const response = await sendTranslateMessage(result.word, result.sentence);
        if (!response)
            return;
        root.render(_jsx(Tooltip, { data: response, x: rect.left, y: rect.bottom }));
        return;
    }
    // Фраза
    if (selectedText && selectedText.includes(' ')) {
        const rect = selection.getRangeAt(0).getBoundingClientRect();
        currentWord = selectedText;
        const loadingData = {
            word: selectedText,
            wordTranslation: '',
            transcription: '',
            sentence: selectedText,
            sentenceTranslation: '',
            definitions: [],
            loading: true,
        };
        root.render(_jsx(Tooltip, { data: loadingData, x: rect.left, y: rect.bottom }));
        const response = await sendTranslateMessage(selectedText, selectedText);
        if (!response)
            return;
        root.render(_jsx(Tooltip, { data: response, x: rect.left, y: rect.bottom }));
        return;
    }
    // Ничего не выделено — скрываем
    hideTooltip();
});
document.addEventListener('mousedown', (e) => {
    if (container.contains(e.target))
        return;
    hideTooltip();
});
function hideTooltip() {
    currentWord = '';
    root.render(_jsx(_Fragment, {}));
}
async function sendTranslateMessage(word, sentence) {
    try {
        return await chrome.runtime.sendMessage({
            type: 'TRANSLATE',
            word,
            sentence,
        });
    }
    catch (e) {
        await new Promise((resolve) => setTimeout(resolve, 500));
        try {
            return await chrome.runtime.sendMessage({
                type: 'TRANSLATE',
                word,
                sentence,
            });
        }
        catch {
            return null;
        }
    }
}
