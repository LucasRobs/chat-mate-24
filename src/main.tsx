
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { initHotjar } from './utils/hotjar';
import { iniciarAfiliado } from './utils/afiliado';

// Initialize Hotjar only on client
if (typeof window !== 'undefined') {
  initHotjar();
}

// link de afiliado (?via=código): guarda, conta o clique e repassa para o sistema — utils/afiliado.ts
iniciarAfiliado();

createRoot(document.getElementById("root")!).render(<App />);
