import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)

setInterval(() => {
  const allElements = document.querySelectorAll('*');
  allElements.forEach(el => {
    if (el.textContent && el.textContent.trim() === 'Edit with Base44') {
      // Hapus elemen pembungkusnya (biasanya div atau a)
      const target = el.closest('div') || el.closest('a') || el;
      if (target.id !== 'root' && target.tagName !== 'BODY') {
        target.remove();
      }
    }
  });
}, 100); 