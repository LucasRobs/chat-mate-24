import { Cancelled, PACE, sleep, type Cursor, type Signal } from "./cursorRuntime";
import type { AgentDef } from "./agents";

/**
 * Apresentação guiada: a Lia pergunta se pode seguir e vai descendo a página com a pessoa.
 * Aqui ficam o cartão da pergunta, o botão de pausar/continuar e a rolagem animada.
 */

export type TourState = "idle" | "asking" | "on" | "paused" | "off" | "done";

const vh = () => window.innerHeight;

/** rolagem suave que dá pra cancelar (a pessoa rolou, clicou, saiu da aba) */
export async function scrollToY(y: number, s: Signal) {
  const from = window.scrollY;
  const max = document.documentElement.scrollHeight - vh();
  const to = Math.max(0, Math.min(max, y));
  const d = to - from;
  if (Math.abs(d) < 2) return;
  const ms = Math.max(700, Math.min(1700, 500 + Math.abs(d) * 0.9));
  const root = document.documentElement;
  const prev = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  try {
    const t0 = performance.now();
    await new Promise<void>((resolve, reject) => {
      const tick = (now: number) => {
        if (s.cancelled) return reject(new Cancelled());
        const t = Math.min(1, (now - t0) / ms);
        const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        window.scrollTo(0, from + d * e);
        if (t < 1) requestAnimationFrame(tick);
        else resolve();
      };
      requestAnimationFrame(tick);
    });
  } finally {
    root.style.scrollBehavior = prev;
  }
}

/**
 * leva o bloco pro meio da tela (a câmera acompanha a Lia).
 * Bloco maior que a tela fica com o topo logo abaixo do menu.
 */
export async function centerOn(el: Element, s: Signal, nav = 70, extraBelow = 0) {
  const r = el.getBoundingClientRect();
  const h = r.height + extraBelow;
  const room = vh() - nav;
  const want = h > room - 80 ? nav + 24 : nav + (room - h) / 2;
  const d = r.top - want;
  if (Math.abs(d) < 36) return;
  await scrollToY(window.scrollY + d, s);
}

/** cartão em que a Lia pergunta se pode continuar, com 5 segundos pra pessoa responder */
export class AskCard {
  root: HTMLDivElement;
  body: HTMLParagraphElement;
  text: Text;
  yes: HTMLButtonElement;
  wait: HTMLButtonElement;
  private bar: HTMLSpanElement;
  private answer: ((v: "yes" | "wait") => void) | null = null;
  /** resposta dada antes da pergunta terminar */
  early: "yes" | "wait" | null = null;

  constructor(author: AgentDef) {
    this.root = document.createElement("div");
    this.root.className = "agent-ask";
    this.root.setAttribute("role", "dialog");
    this.root.setAttribute("aria-label", `${author.name} pergunta`);
    this.root.style.setProperty("--agent-color", author.color);
    this.root.innerHTML = `
      <div class="agent-comment__head">
        <span class="agent-comment__avatar">${author.name[0]}</span>
        <div><b>${author.name}</b><small>${author.role} · agora</small></div>
      </div>`;
    this.body = document.createElement("p");
    this.body.className = "agent-comment__body";
    this.text = document.createTextNode("");
    this.body.appendChild(this.text);
    const row = document.createElement("div");
    row.className = "agent-ask__row";
    this.yes = document.createElement("button");
    this.yes.type = "button";
    this.yes.className = "agent-ask__yes";
    this.yes.innerHTML = `<span class="agent-ask__bar"></span><span class="agent-ask__label">Pode continuar</span>`;
    this.bar = this.yes.querySelector(".agent-ask__bar") as HTMLSpanElement;
    this.wait = document.createElement("button");
    this.wait.type = "button";
    this.wait.className = "agent-ask__wait";
    this.wait.textContent = "Espera, tô lendo";
    row.append(this.yes, this.wait);
    this.root.append(this.body, row);
    // a pessoa pode responder antes de a Lia terminar de escrever
    const reply = (v: "yes" | "wait") => {
      if (this.answer) this.answer(v);
      else this.early = v;
    };
    this.yes.addEventListener("click", () => reply("yes"));
    this.wait.addEventListener("click", () => reply("wait"));
    document.body.appendChild(this.root);
    requestAnimationFrame(() => this.root.classList.add("is-open"));
  }

  caret() {
    const r = document.createRange();
    r.selectNodeContents(this.body);
    const rects = r.getClientRects();
    const last = rects[rects.length - 1] ?? this.body.getBoundingClientRect();
    return { x: last.right, y: last.top + last.height / 2 };
  }

  /** espera a resposta; sem resposta em `ms`, segue sozinha */
  async ask(ms: number, s: Signal): Promise<"yes" | "wait" | "timeout"> {
    if (this.early) {
      this.root.classList.add("is-answered");
      return this.early;
    }
    this.root.classList.add("is-asking");
    this.bar.style.transitionDuration = `${ms}ms`;
    requestAnimationFrame(() => requestAnimationFrame(() => this.bar.classList.add("is-running")));
    return new Promise((resolve, reject) => {
      const t0 = performance.now();
      const done = (v: "yes" | "wait" | "timeout") => {
        this.answer = null;
        this.root.classList.add("is-answered");
        resolve(v);
      };
      this.answer = done;
      const tick = () => {
        if (!this.answer) return;
        if (s.cancelled) {
          this.answer = null;
          return reject(new Cancelled());
        }
        if (performance.now() - t0 >= ms) return done("timeout");
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  async close() {
    this.root.classList.remove("is-open");
    await new Promise((r) => window.setTimeout(r, 220));
    this.root.remove();
  }
}

/** botão fixo pra pausar ou retomar a apresentação */
export class TourPill {
  el: HTMLButtonElement;
  private label: HTMLSpanElement;
  constructor(author: AgentDef, onClick: () => void) {
    this.el = document.createElement("button");
    this.el.type = "button";
    this.el.className = "agent-tour-pill";
    this.el.style.setProperty("--agent-color", author.color);
    this.el.innerHTML = `<span class="agent-comment__avatar">${author.name[0]}</span><span class="agent-tour-pill__label"></span>`;
    this.label = this.el.querySelector(".agent-tour-pill__label") as HTMLSpanElement;
    this.el.addEventListener("click", onClick);
    document.body.appendChild(this.el);
  }
  show(state: TourState, started: boolean) {
    const visible = state === "on" || state === "paused" || state === "off";
    this.el.classList.toggle("is-visible", visible);
    this.el.classList.toggle("is-on", state === "on");
    this.label.textContent =
      state === "on" ? "Pausar apresentação" : started ? "Continuar com a Lia" : "Quer que a Lia te mostre?";
  }
  destroy() {
    this.el.remove();
  }
}

/** a Lia digita a pergunta no cartão */
export async function typeAsk(c: Cursor, card: AskCard, full: string, s: Signal) {
  card.body.classList.add("is-typing");
  c.setMode("ibeam");
  try {
    await c.moveTo(card.caret(), 650, s);
    for (let i = 1; i <= full.length; i++) {
      card.text.nodeValue = full.slice(0, i);
      const p = card.caret();
      c.anchor = null;
      c.x = p.x + 1;
      c.y = p.y;
      c.render();
      const ch = full[i - 1];
      await sleep((ch === " " ? 34 : ch === "." || ch === "," || ch === "?" ? 120 : 16 + Math.random() * 18) * PACE, s);
    }
  } finally {
    card.text.nodeValue = full;
    card.body.classList.remove("is-typing");
    c.setMode("arrow");
  }
}
