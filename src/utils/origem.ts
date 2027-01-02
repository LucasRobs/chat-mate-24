import { PAINEL_V2 } from "./afiliado";

/**
 * De qual anúncio a pessoa veio (utm_*, fbclid, gclid), levado da landing até o cadastro.
 *
 * O cadastro fica em outro endereço (www.followop.com.br) e não enxerga o que a landing guardou: quem leva é o
 * link. O sistema já lê estes parâmetros ao abrir (utils/origem.ts do painel). Vale o último anúncio, por 60 dias,
 * como o link de afiliado (utils/afiliado.ts), que segue no mesmo link.
 */
const CHAVE = "fop_origem";
const VALIDADE_MS = 60 * 24 * 60 * 60 * 1000;
const CAMPOS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "gclid"];
const SISTEMA_RE = /^(www\.)?followop\.com\.br$/i;

type Origem = Record<string, string>;

/** Os parâmetros do anúncio que estão no endereço; `null` se não há nenhum. */
export function origemDoEndereco(search: string): Origem | null {
  const query = new URLSearchParams(search);
  const achados: Origem = {};
  for (const campo of CAMPOS) {
    const valor = query.get(campo);
    // o fbclid passa de 200 letras; cortado, ele não serve para nada
    if (valor) achados[campo] = valor.slice(0, 500);
  }
  return Object.keys(achados).length ? achados : null;
}

/** O link do sistema com a origem; `null` = fica como está (outro site, ou link que já traz a própria origem). */
export function comOrigem(href: string, origem: Origem, base: string): string | null {
  try {
    const url = new URL(href, base);
    if (!/^https?:$/.test(url.protocol) || (!SISTEMA_RE.test(url.hostname) && url.origin !== PAINEL_V2)) return null;
    if (CAMPOS.some((campo) => url.searchParams.has(campo))) return null;
    for (const [campo, valor] of Object.entries(origem)) url.searchParams.set(campo, valor);
    return url.toString();
  } catch {
    return null;
  }
}

/** Chamado uma vez ao abrir a landing (main.tsx). */
export function iniciarOrigem(): void {
  if (typeof window === "undefined") return;
  // fica também na memória: navegador sem storage leva a origem enquanto a página está aberta
  let origem = origemDoEndereco(window.location.search);
  try {
    if (origem) localStorage.setItem(CHAVE, JSON.stringify({ origem, at: Date.now() }));
    else {
      const salvo = JSON.parse(localStorage.getItem(CHAVE) || "null") as { origem?: Origem; at?: number } | null;
      if (salvo?.origem && Date.now() - Number(salvo.at) < VALIDADE_MS) origem = salvo.origem;
    }
  } catch {
    // sem storage
  }
  if (!origem) return;
  const atual = origem;
  const decorar = (event: Event) => {
    const link = (event.target as Element | null)?.closest?.("a[href]");
    const novo = link && comOrigem(link.getAttribute("href") || "", atual, window.location.href);
    if (novo) link.setAttribute("href", novo);
  };
  // antes de o navegador seguir o link (clique, botão do meio, "abrir em nova aba", teclado)
  for (const tipo of ["pointerdown", "click", "auxclick", "contextmenu", "keydown"]) {
    document.addEventListener(tipo, decorar, { capture: true });
  }
}
