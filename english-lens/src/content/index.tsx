import { createRoot, Root } from 'react-dom/client';
import { Tooltip, TooltipData } from './Tooltip';
import { getWordAtPoint } from './textExtractor';

const container = document.createElement('div');
container.id = 'english-lens-root';
document.documentElement.appendChild(container);
const root: Root = createRoot(container);

let hoverTimer: ReturnType<typeof setTimeout> | null = null;
let hideTimer: ReturnType<typeof setTimeout> | null = null;
let currentWord = '';
let tooltipVisible = false;

// Отменяем скрытие когда курсор на тултипе
container.addEventListener('mouseenter', () => {
  if (hideTimer) clearTimeout(hideTimer);
});

container.addEventListener('mouseleave', () => {
  scheduleHide();
});

document.addEventListener('mousemove', (e) => {
  if (hoverTimer) clearTimeout(hoverTimer);

  // Если курсор на тултипе — ничего не делаем
  if (e.target === container || container.contains(e.target as Node)) return;

  const result = getWordAtPoint(e.clientX, e.clientY);

  if (!result) {
    scheduleHide();
    return;
  }

  if (hideTimer) clearTimeout(hideTimer);
  if (result.word === currentWord) return;

  hoverTimer = setTimeout(async () => {
    currentWord = result.word;
    tooltipVisible = true;

    const loadingData: TooltipData = {
      word: result.word,
      wordTranslation: '',
      transcription: '',
      sentence: result.sentence,
      sentenceTranslation: '',
      definitions: [],
      loading: true,
    };

    root.render(<Tooltip data={loadingData} x={result.rect.left} y={result.rect.bottom} />);

    const response = await sendTranslateMessage(result.word, result.sentence);
    if (!response) return;

    root.render(<Tooltip data={response} x={result.rect.left} y={result.rect.bottom} />);
  }, 400);
});

function scheduleHide() {
  if (!tooltipVisible) return;
  if (hideTimer) clearTimeout(hideTimer);
  hideTimer = setTimeout(hideTooltip, 300);
}

document.addEventListener('mousedown', (e) => {
  if (container.contains(e.target as Node)) return;
  hideTooltip();
});

document.addEventListener('mouseup', async (e) => {
  const selection = window.getSelection();
  const selectedText = selection?.toString().trim();
  if (!selectedText || !selectedText.includes(' ')) return;

  const range = selection!.getRangeAt(0);
  const rect = range.getBoundingClientRect();

  const loadingData: TooltipData = {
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
  root.render(<Tooltip data={loadingData} x={rect.left} y={rect.bottom} />);

  const response = await sendTranslateMessage(selectedText, selectedText);
  if (!response) return;

  root.render(<Tooltip data={response} x={rect.left} y={rect.bottom} />);
});

function hideTooltip() {
  if (hideTimer) clearTimeout(hideTimer);
  if (hoverTimer) clearTimeout(hoverTimer);
  currentWord = '';
  tooltipVisible = false;
  root.render(<></>);
}

async function sendTranslateMessage(word: string, sentence: string) {
  try {
    return await chrome.runtime.sendMessage({
      type: 'TRANSLATE',
      word,
      sentence,
    });
  } catch (e) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    try {
      return await chrome.runtime.sendMessage({
        type: 'TRANSLATE',
        word,
        sentence,
      });
    } catch {
      return null;
    }
  }
}
