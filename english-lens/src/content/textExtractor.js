export function getWordAtPoint(x, y) {
    // Получаем позицию курсора в тексте
    const range = document.caretRangeFromPoint(x, y);
    if (!range)
        return null;
    const node = range.startContainer;
    if (node.nodeType !== Node.TEXT_NODE)
        return null;
    const text = node.textContent ?? '';
    const offset = range.startOffset;
    // Проверяем что под курсором вообще буква
    if (!/[a-zA-Z]/.test(text[offset] ?? ''))
        return null;
    // Расширяем до границ слова
    let start = offset;
    let end = offset;
    while (start > 0 && /[a-zA-Z'-]/.test(text[start - 1]))
        start--;
    while (end < text.length && /[a-zA-Z'-]/.test(text[end]))
        end++;
    const word = text.slice(start, end);
    if (word.length < 2)
        return null;
    // Получаем предложение — берём текст блочного родителя
    const sentence = getSentenceAround(node, word);
    // Получаем координаты слова для позиционирования тултипа
    const wordRange = document.createRange();
    wordRange.setStart(node, start);
    wordRange.setEnd(node, end);
    const rect = wordRange.getBoundingClientRect();
    return { word, sentence, rect };
}
function getSentenceAround(node, word) {
    // Для PDF берём текст только из самого текстового узла и соседей
    const isPdf = !!document.querySelector('.textLayer');
    if (isPdf) {
        // В PDF собираем текст из соседних span элементов в пределах одного абзаца
        const parent = node.parentElement;
        if (!parent)
            return word;
        // Берём все соседние span'ы рядом
        const siblings = Array.from(parent.parentElement?.children ?? []);
        const parentIndex = siblings.indexOf(parent);
        // Берём несколько элементов вокруг текущего
        const nearby = siblings
            .slice(Math.max(0, parentIndex - 5), parentIndex + 6)
            .map((el) => el.innerText)
            .join(' ')
            .replace(/\s+/g, ' ')
            .trim();
        // Ищем предложение с нашим словом
        const sentences = nearby.split(/(?<=[.!?])\s+/);
        const match = sentences.find((s) => s.includes(word));
        return (match ?? nearby).trim().slice(0, 500);
    }
    // Для обычных страниц — старая логика
    let el = node.parentElement;
    while (el && el.parentElement) {
        const display = getComputedStyle(el).display;
        if (['block', 'list-item', 'flex', 'grid', 'table-cell'].includes(display))
            break;
        el = el.parentElement;
    }
    const blockText = el?.innerText ?? node.textContent ?? '';
    const sentences = blockText.split(/(?<=[.!?])\s+/);
    const match = sentences.find((s) => s.includes(word));
    return (match ?? blockText).trim().slice(0, 500);
}
