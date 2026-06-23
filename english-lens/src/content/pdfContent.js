import { jsx as _jsx, Fragment as _Fragment } from "react/jsx-runtime";
import { createRoot } from 'react-dom/client';
import { Tooltip } from './Tooltip';
import { getWordAtPoint } from './textExtractor';
const container = document.createElement('div');
container.id = 'english-lens-root';
document.documentElement.appendChild(container);
const root = createRoot(container);
let hoverTimer = null;
let hideTimer = null;
let currentWord = '';
let tooltipVisible = false;
document.addEventListener('mousemove', (e) => {
    if (hoverTimer)
        clearTimeout(hoverTimer);
    const result = getWordAtPoint(e.clientX, e.clientY);
    // Курсор не на слове — запускаем таймер скрытия
    if (!result) {
        scheduleHide();
        return;
    }
    // Курсор на слове — отменяем скрытие
    if (hideTimer)
        clearTimeout(hideTimer);
    // То же слово — ничего не делаем
    if (result.word === currentWord)
        return;
    // Новое слово — ждём паузы перед запросом
    hoverTimer = setTimeout(async () => {
        currentWord = result.word;
        tooltipVisible = true;
        const loadingData = {
            word: result.word,
            wordTranslation: '',
            transcription: '',
            sentence: result.sentence,
            sentenceTranslation: '',
            definitions: [],
            loading: true,
        };
        root.render(_jsx(Tooltip, { data: loadingData, x: result.rect.left, y: result.rect.bottom }));
        const response = await chrome.runtime.sendMessage({
            type: 'TRANSLATE',
            word: result.word,
            sentence: result.sentence,
        });
        root.render(_jsx(Tooltip, { data: response, x: result.rect.left, y: result.rect.bottom }));
    }, 400);
});
function scheduleHide() {
    if (!tooltipVisible)
        return;
    if (hideTimer)
        clearTimeout(hideTimer);
    // Небольшая задержка — чтобы тултип не мигал при движении между словами
    hideTimer = setTimeout(hideTooltip, 300);
}
document.addEventListener('mousedown', hideTooltip);
document.addEventListener('mouseup', async (e) => {
    const selection = window.getSelection();
    const selectedText = selection?.toString().trim();
    // Игнорируем если ничего не выделено или это одно слово (им занимается hover)
    if (!selectedText || !selectedText.includes(' '))
        return;
    // Берём координаты конца выделения для позиционирования тултипа
    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    const loadingData = {
        word: selectedText,
        wordTranslation: '',
        transcription: '',
        sentence: selectedText,
        sentenceTranslation: '',
        definitions: [],
        loading: true,
    };
    currentWord = selectedText;
    tooltipVisible = true;
    root.render(_jsx(Tooltip, { data: loadingData, x: rect.left, y: rect.bottom }));
    const response = await chrome.runtime.sendMessage({
        type: 'TRANSLATE',
        word: selectedText,
        sentence: selectedText,
    });
    root.render(_jsx(Tooltip, { data: response, x: rect.left, y: rect.bottom }));
});
function hideTooltip() {
    if (hideTimer)
        clearTimeout(hideTimer);
    if (hoverTimer)
        clearTimeout(hoverTimer);
    currentWord = '';
    tooltipVisible = false;
    root.render(_jsx(_Fragment, {}));
}
