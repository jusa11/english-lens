import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createRoot } from 'react-dom/client';
async function savePdfToIndexedDB(base64) {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('english-lens', 1);
        request.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains('pdfs')) {
                db.createObjectStore('pdfs');
            }
        };
        request.onsuccess = (e) => {
            const db = e.target.result;
            const tx = db.transaction('pdfs', 'readwrite');
            tx.objectStore('pdfs').put(base64, 'pending');
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        };
        request.onerror = () => reject(request.error);
    });
}
function Popup() {
    function openPdf() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.pdf';
        input.onchange = async () => {
            const file = input.files?.[0];
            if (!file)
                return;
            const reader = new FileReader();
            reader.onload = async () => {
                const base64 = reader.result;
                await savePdfToIndexedDB(base64);
                const viewerUrl = chrome.runtime.getURL('pdfjs/web/viewer.html');
                chrome.tabs.create({ url: viewerUrl });
            };
            reader.readAsDataURL(file);
        };
        input.click();
    }
    return (_jsxs("div", { style: {
            width: 260,
            padding: '16px',
            fontFamily: 'system-ui, sans-serif',
            background: '#1e1e2e',
            color: '#cdd6f4',
        }, children: [_jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }, children: [_jsx("span", { style: { fontSize: 20 }, children: "\uD83D\uDCD6" }), _jsx("span", { style: { fontWeight: 700, fontSize: 16 }, children: "English Lens" })] }), _jsx("button", { onClick: openPdf, style: {
                    width: '100%',
                    padding: '10px',
                    background: '#cba6f7',
                    color: '#1e1e2e',
                    border: 'none',
                    borderRadius: 8,
                    fontWeight: 700,
                    fontSize: 13,
                    cursor: 'pointer',
                }, children: "\uD83D\uDCC4 Open PDF" }), _jsx("div", { style: { marginTop: 12, fontSize: 11, color: '#6c7086', textAlign: 'center' }, children: "Hover over any English word to translate" })] }));
}
createRoot(document.getElementById('root')).render(_jsx(Popup, {}));
