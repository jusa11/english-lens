import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
const POS_COLORS = {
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
        position: 'fixed',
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
        userSelect: 'none',
    },
    label: {
        fontSize: 10,
        color: '#6c7086',
        textTransform: 'uppercase',
        letterSpacing: '0.8px',
        marginBottom: 3,
        fontWeight: 600,
    },
    divider: {
        borderTop: '1px solid #313244',
        margin: '10px 0',
    },
};
function speak(text) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
}
export function Tooltip({ data, x, y }) {
    const TOOLTIP_HEIGHT = 220;
    const spaceBelow = window.innerHeight - y;
    const top = spaceBelow > TOOLTIP_HEIGHT ? y + 10 : y - TOOLTIP_HEIGHT - 30;
    const left = Math.min(x, window.innerWidth - 356);
    const wrapStyle = { ...s.wrap, left, top };
    if (data.loading) {
        return (_jsx("div", { style: wrapStyle, children: _jsxs("div", { style: { color: '#45475a', fontSize: 13 }, children: ["Looking up ", _jsx("b", { style: { color: '#6c7086' }, children: data.word }), "..."] }) }));
    }
    return (_jsxs("div", { style: wrapStyle, children: [_jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }, children: [_jsx("span", { style: { fontSize: 22, fontWeight: 700, color: '#cba6f7' }, children: data.word }), data.transcription && _jsxs("span", { style: { fontSize: 12, color: '#6c7086' }, children: ["[", data.transcription, "]"] }), _jsx("span", { style: { fontSize: 16, color: '#89dceb', fontStyle: 'italic', flex: 1 }, children: data.wordTranslation }), _jsx("button", { onClick: () => speak(data.word), title: "Pronounce", style: {
                            background: 'none',
                            border: '1px solid #45475a',
                            borderRadius: 6,
                            color: '#6c7086',
                            cursor: 'pointer',
                            fontSize: 14,
                            padding: '2px 6px',
                            lineHeight: 1.4,
                            transition: 'all 0.15s',
                        }, onMouseEnter: (e) => {
                            e.target.style.color = '#cba6f7';
                            e.target.style.borderColor = '#cba6f7';
                        }, onMouseLeave: (e) => {
                            e.target.style.color = '#6c7086';
                            e.target.style.borderColor = '#45475a';
                        }, children: "\uD83D\uDD0A" })] }), data.definitions.length > 0 && (_jsxs(_Fragment, { children: [_jsx("div", { style: s.divider }), _jsx("div", { style: { display: 'flex', flexDirection: 'column', gap: 5 }, children: data.definitions.map((def) => (_jsxs("div", { style: { display: 'flex', gap: 8, alignItems: 'baseline' }, children: [_jsx("span", { style: {
                                        fontSize: 10,
                                        fontWeight: 700,
                                        color: POS_COLORS[def.partOfSpeech] ?? '#6c7086',
                                        minWidth: 70,
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.5px',
                                    }, children: def.partOfSpeech }), _jsx("span", { style: { color: '#bac2de' }, children: def.translations.join(', ') })] }, def.partOfSpeech))) })] })), _jsx("div", { style: s.divider }), _jsxs("div", { style: { marginBottom: 8 }, children: [_jsx("div", { style: s.label, children: "Sentence" }), _jsx("div", { style: { color: '#bac2de', fontSize: 13 }, children: data.sentence })] }), _jsxs("div", { children: [_jsx("div", { style: s.label, children: "Translation" }), _jsx("div", { style: { color: '#a6e3a1', fontSize: 13 }, children: data.sentenceTranslation })] })] }));
}
