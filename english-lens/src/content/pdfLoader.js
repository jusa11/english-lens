"use strict";
chrome.runtime.onMessage.addListener((message) => {
    if (message.type !== 'LOAD_PDF')
        return;
    const bytes = new Uint8Array(message.bytes);
    // PDF.js ещё может не быть готов — ждём
    const tryLoad = () => {
        if (window.PDFViewerApplication?.initialized) {
            ;
            window.PDFViewerApplication.open({ data: bytes });
        }
        else {
            setTimeout(tryLoad, 200);
        }
    };
    tryLoad();
});
