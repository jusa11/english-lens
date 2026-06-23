interface Definition {
  partOfSpeech: string;
  translations: string[];
}

export interface TooltipData {
  word: string;
  wordTranslation: string;
  transcription: string;
  sentence: string;
  sentenceTranslation: string;
  definitions: Definition[];
  loading?: boolean;
}

interface Props {
  data: TooltipData;
  x: number;
  y: number;
}

const POS_COLORS: Record<string, string> = {
  noun: '#89b4fa',
  verb: '#a6e3a1',
  adjective: '#f9e2af',
  adverb: '#fab387',
  pronoun: '#cba6f7',
  preposition: '#89dceb',
  conjunction: '#f38ba8',
};

const s = {
  wrap: {
    position: 'fixed' as const,
    zIndex: 2147483647,
    width: 340,
    background: '#1e1e2e',
    color: '#cdd6f4',
    borderRadius: 12,
    padding: '14px 16px',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    fontSize: 13,
    lineHeight: 1.5,
    boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
    border: '1px solid #313244',
    userSelect: 'none' as const,
  },
  label: {
    fontSize: 10,
    color: '#6c7086',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.8px',
    marginBottom: 3,
    fontWeight: 600,
  },
  divider: {
    borderTop: '1px solid #313244',
    margin: '10px 0',
  },
};

function speak(text: string) {
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = 0.9;
  window.speechSynthesis.speak(utterance);
}

export function Tooltip({ data, x, y }: Props) {
  const TOOLTIP_HEIGHT = 220;
  const spaceBelow = window.innerHeight - y;
  const top = spaceBelow > TOOLTIP_HEIGHT ? y + 10 : y - TOOLTIP_HEIGHT - 30;
  const left = Math.min(x, window.innerWidth - 356);

  const wrapStyle = { ...s.wrap, left, top };

  if (data.loading) {
    return (
      <div style={wrapStyle}>
        <div style={{ color: '#45475a', fontSize: 13 }}>
          Looking up <b style={{ color: '#6c7086' }}>{data.word}</b>...
        </div>
      </div>
    );
  }

  return (
    <div style={wrapStyle}>
      {/* Шапка: слово + транскрипция + перевод + кнопка */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 22, fontWeight: 700, color: '#cba6f7' }}>{data.word}</span>
        {data.transcription && <span style={{ fontSize: 12, color: '#6c7086' }}>[{data.transcription}]</span>}
        <span style={{ fontSize: 16, color: '#89dceb', fontStyle: 'italic', flex: 1 }}>{data.wordTranslation}</span>

        {/* Кнопка произношения */}
        <button
          onClick={() => speak(data.word)}
          title="Pronounce"
          style={{
            background: 'none',
            border: '1px solid #45475a',
            borderRadius: 6,
            color: '#6c7086',
            cursor: 'pointer',
            fontSize: 14,
            padding: '2px 6px',
            lineHeight: 1.4,
            transition: 'all 0.15s',
          }}
          onMouseEnter={(e) => {
            (e.target as HTMLButtonElement).style.color = '#cba6f7';
            (e.target as HTMLButtonElement).style.borderColor = '#cba6f7';
          }}
          onMouseLeave={(e) => {
            (e.target as HTMLButtonElement).style.color = '#6c7086';
            (e.target as HTMLButtonElement).style.borderColor = '#45475a';
          }}
        >
          🔊
        </button>
      </div>

      {data.definitions.length > 0 && (
        <>
          <div style={s.divider} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            {data.definitions.map((def) => (
              <div key={def.partOfSpeech} style={{ display: 'flex', gap: 8, alignItems: 'baseline' }}>
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    color: POS_COLORS[def.partOfSpeech] ?? '#6c7086',
                    minWidth: 70,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}
                >
                  {def.partOfSpeech}
                </span>
                <span style={{ color: '#bac2de' }}>{def.translations.join(', ')}</span>
              </div>
            ))}
          </div>
        </>
      )}

      <div style={s.divider} />

      <div style={{ marginBottom: 8 }}>
        <div style={s.label}>Sentence</div>
        <div style={{ color: '#bac2de', fontSize: 13 }}>{data.sentence}</div>
      </div>

      <div>
        <div style={s.label}>Translation</div>
        <div style={{ color: '#a6e3a1', fontSize: 13 }}>{data.sentenceTranslation}</div>
      </div>
    </div>
  );
}
