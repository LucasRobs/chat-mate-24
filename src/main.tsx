
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { initHotjar } from './utils/hotjar';
import { iniciarAfiliado } from './utils/afiliado';
import { iniciarOrigem } from './utils/origem';

// Initialize Hotjar only on client
if (typeof window !== 'undefined') {
  initHotjar();
}

// link de afiliado (?via=código): guarda, conta o clique e repassa para o sistema — utils/afiliado.ts
iniciarAfiliado();

// anúncio de onde a pessoa veio (utm_*, fbclid): vai junto nos links para o cadastro — utils/origem.ts
iniciarOrigem();

createRoot(document.getElementById("root")!).render(<App />);
