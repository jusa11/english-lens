import { createRoot } from 'react-dom/client'

function Popup() {
  return (
    <div>
      <h2>English Lens</h2>
      <p>Hover over any English word to see its translation.</p>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<Popup />)