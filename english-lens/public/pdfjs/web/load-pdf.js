const script = document.createElement('script');
script.type = 'module';
script.src = chrome.runtime.getURL('assets/index.tsx.js');
document.head.appendChild(script);

window.addEventListener('load', () => {
  setTimeout(() => {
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
      const store = tx.objectStore('pdfs');
      const getRequest = store.get('pending');

      getRequest.onsuccess = () => {
        const base64 = getRequest.result;
        if (!base64) return;

        store.delete('pending');

        const binary = atob(base64.split(',')[1]);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }

        window.PDFViewerApplication.open({ data: bytes });
      };
    };
  }, 3000);
});
