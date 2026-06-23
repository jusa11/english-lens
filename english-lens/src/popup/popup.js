import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createRoot } from 'react-dom/client';
function Popup() {
    return (_jsxs("div", { children: [_jsx("h2", { children: "English Lens" }), _jsx("p", { children: "Hover over any English word to see its translation." })] }));
}
createRoot(document.getElementById('root')).render(_jsx(Popup, {}));
