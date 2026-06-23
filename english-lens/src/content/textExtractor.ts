export interface WordAtPoint {
  word: string
  sentence: string
  rect: DOMRect
}

export function getWordAtPoint(x: number, y: number): WordAtPoint | null {
  // Получаем позицию курсора в тексте
  const range = document.caretRangeFromPoint(x, y)
  if (!range) return null

  const node = range.startContainer
  if (node.nodeType !== Node.TEXT_NODE) return null

  const text = node.textContent ?? ''
  const offset = range.startOffset

  // Проверяем что под курсором вообще буква
  if (!/[a-zA-Z]/.test(text[offset] ?? '')) return null

  // Расширяем до границ слова
  let start = offset
  let end = offset
  while (start > 0 && /[a-zA-Z'-]/.test(text[start - 1])) start--
  while (end < text.length && /[a-zA-Z'-]/.test(text[end])) end++

  const word = text.slice(start, end)
  if (word.length < 2) return null

  // Получаем предложение — берём текст блочного родителя
  const sentence = getSentenceAround(node as Text, word)

  // Получаем координаты слова для позиционирования тултипа
  const wordRange = document.createRange()
  wordRange.setStart(node, start)
  wordRange.setEnd(node, end)
  const rect = wordRange.getBoundingClientRect()

  return { word, sentence, rect }
}

function getSentenceAround(node: Text, word: string): string {
  // Поднимаемся до блочного элемента
  let el: Node | null = node.parentElement
  while (el && el.parentElement) {
    const display = getComputedStyle(el as Element).display
    if (['block', 'list-item', 'flex', 'grid', 'table-cell'].includes(display)) break
    el = el.parentElement
  }

  const blockText = (el as HTMLElement)?.innerText ?? node.textContent ?? ''

  // Разбиваем на предложения и ищем то, где есть наше слово
  const sentences = blockText.split(/(?<=[.!?])\s+/)
  const match = sentences.find(s => s.includes(word))

  // Берём первые 200 символов чтобы не слать огромный текст в API
  return (match ?? blockText).trim().slice(0, 200)
}