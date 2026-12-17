/**
 * Link de afiliado da landing (`lp.followop.com.br/?via=código`).
 *
 * - Guarda o código por 60 dias (vale o último link clicado) e conta o clique no back.
 * - Acrescenta `via=código` nos links para o sistema (www.followop.com.br: criar conta, entrar,
 *   planos), para a indicação chegar ao cadastro, que fica em outro domínio.
 *
 * Regras completas: docs/AFILIADOS.md no repositório do back (PetWalk-petpay).
 */
const API_BASE_URL = "https://pay.petwalk.com.br/followop/affiliates";
const CHAVE = "fop_afiliado";
const VALIDADE_MS = 60 * 24 * 60 * 60 * 1000;
const CODIGO_RE = /^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/;
/** Domínios do sistema que recebem o `via` (a landing é lp.followop.com.br e fica de fora). */
const SISTEMA_RE = /^(www\.)?followop\.com\.br$/i;

interface Indicacao {
  code: string;
  at: number;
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
function comVia(href: string, code: string): string | null {
  try {
    const url = new URL(href, window.location.href);
    if (!/^https?:$/.test(url.protocol) || !SISTEMA_RE.test(url.hostname)) return null;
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
  const novo = comVia(link.getAttribute("href") || "", indicacao.code);
  if (novo) link.setAttribute("href", novo);
}

/** Chamado uma vez ao abrir a landing (main.tsx). */
export function iniciarAfiliado(): void {
  if (typeof window === "undefined") return;
  try {
    const code = normalizar(new URLSearchParams(window.location.search).get("via"));
    if (code) {
      const indicacao: Indicacao = { code, at: Date.now() };
      localStorage.setItem(CHAVE, JSON.stringify(indicacao));
      const marca = `fop_afiliado_clique:${code}`;
      if (!sessionStorage.getItem(marca)) {
        sessionStorage.setItem(marca, "1");
        fetch(`${API_BASE_URL}/click`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code, target: "landing" }),
          keepalive: true,
        })
          .then((response) => (response.ok ? response.json() : null))
          .then((data) => {
            if (data?.valid === false && ler()?.code === code) localStorage.removeItem(CHAVE);
          })
          .catch(() => undefined);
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
