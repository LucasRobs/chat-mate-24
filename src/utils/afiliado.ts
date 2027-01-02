/**
 * Link de afiliado da landing (`lp.followop.com.br/?via=código`).
 *
 * - Guarda o código por 60 dias (vale o último link clicado) e conta o clique no back.
 * - Acrescenta `via=código` nos links para o sistema (www.followop.com.br: criar conta, entrar,
 *   planos), para a indicação chegar ao cadastro, que fica em outro domínio.
 *
 * Há dois sistemas no ar, com bancos separados. O link do portal novo vem com `&v=2`: a indicação é do sistema
 * novo e os links de criar conta e de planos vão para ele. Sem `v=2` vale o sistema antigo; se ele não conhecer o
 * código, tenta o novo (links da landing copiados antes do `v=2`). "Entrar" não muda de endereço.
 *
 * Regras completas: docs/AFILIADOS.md no repositório do back (PetWalk-petpay).
 */
const API_BASE_URL = "https://pay.petwalk.com.br/followop/affiliates";
const API_V2_URL = "https://api.followop.com.br/followop/affiliates";
/** Painel do sistema novo. Quando o domínio principal passar para ele, trocar aqui. */
export const PAINEL_V2 = "https://front-v2-eta.vercel.app";
const CHAVE = "fop_afiliado";
const VALIDADE_MS = 60 * 24 * 60 * 60 * 1000;
const CODIGO_RE = /^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/;
/** Domínios do sistema que recebem o `via` (a landing é lp.followop.com.br e fica de fora). */
const SISTEMA_RE = /^(www\.)?followop\.com\.br$/i;

interface Indicacao {
  code: string;
  at: number;
  /** A indicação é do sistema novo. */
  v2?: boolean;
}

function normalizar(raw: string | null): string | null {
  if (!raw) return null;
  const code = raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
  return CODIGO_RE.test(code) ? code : null;
}

function ler(): Indicacao | null {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE) || "null") as Indicacao | null;
    if (!salvo || !normalizar(salvo.code) || typeof salvo.at !== "number") return null;
    if (Date.now() - salvo.at > VALIDADE_MS) {
      localStorage.removeItem(CHAVE);
      return null;
    }
    return salvo;
  } catch {
    return null;
  }
}

/** Link para o sistema com o `via` do afiliado (os outros links ficam como estão). */
function comVia(href: string, { code, v2 }: Indicacao): string | null {
  try {
    const url = new URL(href, window.location.href);
    if (!/^https?:$/.test(url.protocol) || !SISTEMA_RE.test(url.hostname)) return null;
    if (v2 && /^\/(register|pricing)?\/?$/.test(url.pathname)) {
      const novo = new URL(url.pathname + url.search + url.hash, PAINEL_V2);
      novo.searchParams.set("via", code);
      // os botões da landing não mandam o endereço de origem: o painel sabe por aqui que o clique já foi contado
      novo.searchParams.set("de", "landing");
      return novo.toString();
    }
    if (url.searchParams.get("via") === code) return null;
    url.searchParams.set("via", code);
    return url.toString();
  } catch {
    return null;
  }
}

function decorar(event: Event) {
  const indicacao = ler();
  if (!indicacao) return;
  const alvo = event.target as Element | null;
  const link = alvo?.closest?.("a[href]") as HTMLAnchorElement | null;
  if (!link) return;
  const novo = comVia(link.getAttribute("href") || "", indicacao);
  if (novo) link.setAttribute("href", novo);
}

const marcaDoClique = (code: string, v2: boolean) => `fop_afiliado_clique:${code}${v2 ? ":v2" : ""}`;

/** Conta o clique e diz se o sistema conhece o código; `null` = não deu para saber. */
async function contarClique(api: string, code: string): Promise<boolean | null> {
  try {
    const response = await fetch(`${api}/click`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, target: "landing" }),
      keepalive: true,
    });
    const data = response.ok ? await response.json() : null;
    return typeof data?.valid === "boolean" ? data.valid : null;
  } catch {
    return null;
  }
}

async function conferir(code: string, v2: boolean): Promise<void> {
  let valido = await contarClique(v2 ? API_V2_URL : API_BASE_URL, code);
  if (!v2 && valido === false) {
    valido = await contarClique(API_V2_URL, code);
    const salvo = ler();
    if (valido && salvo?.code === code) {
      localStorage.setItem(CHAVE, JSON.stringify({ ...salvo, v2: true }));
      sessionStorage.setItem(marcaDoClique(code, true), "1"); // já contou: recarregar a página não conta de novo
    }
  }
  if (valido === false && ler()?.code === code) localStorage.removeItem(CHAVE);
}

/** Chamado uma vez ao abrir a landing (main.tsx). */
export function iniciarAfiliado(): void {
  if (typeof window === "undefined") return;
  try {
    const query = new URLSearchParams(window.location.search);
    const code = normalizar(query.get("via"));
    if (code) {
      const antes = ler();
      const v2 = query.get("v") === "2" || (antes?.code === code && antes.v2 === true);
      const indicacao: Indicacao = { code, at: Date.now(), ...(v2 ? { v2 } : {}) };
      localStorage.setItem(CHAVE, JSON.stringify(indicacao));
      const marca = marcaDoClique(code, v2);
      if (!sessionStorage.getItem(marca)) {
        sessionStorage.setItem(marca, "1");
        void conferir(code, v2).catch(() => undefined);
      }
    }
  } catch {
    // navegador sem storage: segue sem indicação
  }
  // antes de o navegador seguir o link (clique, botão do meio, "abrir em nova aba", teclado)
  for (const tipo of ["pointerdown", "click", "auxclick", "contextmenu", "keydown"]) {
    document.addEventListener(tipo, decorar, { capture: true });
  }
}
