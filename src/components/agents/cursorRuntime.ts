/**
 * Runtime dos cursores: cada agente é um cursor na tela (position: fixed) que
 * pode andar até um elemento, grudar nele enquanto a página rola, falar,
 * clicar, digitar, marcar texto e arrastar blocos pro lugar.
 */
import type { AgentDef } from "./agents";

export class Cancelled extends Error {
  constructor() {
    super("cancelled");
  }
}

export interface Signal {
  cancelled: boolean;
}

export type Anchor = { el: Element; dx: number; dy: number };

const ease = (t: number) => 1 - Math.pow(1 - t, 3);

export const sleep = (ms: number, s: Signal) =>
  new Promise<void>((res, rej) => {
    const t = setTimeout(() => (s.cancelled ? rej(new Cancelled()) : res()), ms);
    if (s.cancelled) {
      clearTimeout(t);
      rej(new Cancelled());
    }
  });

/** Camada de overlays em coordenadas da página (marcações de texto, círculos). */
export class Overlay {
  root: HTMLDivElement;
  constructor(parent: HTMLElement) {
    this.root = document.createElement("div");
    this.root.setAttribute("aria-hidden", "true");
    Object.assign(this.root.style, {
      position: "absolute",
      top: "0",
      left: "0",
      width: "0",
      height: "0",
      overflow: "visible",
      pointerEvents: "none",
      zIndex: "45",
    });
    parent.appendChild(this.root);
  }
  add(el: HTMLElement) {
    this.root.appendChild(el);
    return el;
  }
  destroy() {
    this.root.remove();
  }
}

export class Cursor {
  def: AgentDef;
  el: HTMLDivElement;
  private arrow: HTMLDivElement;
  private tag: HTMLDivElement;
  private bubble: HTMLDivElement;
  x = -100;
  y = -100;
  /** quando grudado num elemento, segue ele no scroll */
  anchor: Anchor | null = null;
  busy = false;
  private drift = Math.random() * 100;
  private bubbleTimer = 0;

  constructor(def: AgentDef, layer: HTMLElement) {
    this.def = def;
    this.el = document.createElement("div");
    this.el.className = "agent-cursor";
    this.el.style.setProperty("--agent-color", def.color);
    this.arrow = document.createElement("div");
    this.arrow.className = "agent-cursor__arrow";
    this.arrow.innerHTML = ARROW_SVG;
    this.tag = document.createElement("div");
    this.tag.className = "agent-cursor__tag";
    this.tag.innerHTML = `<b>${def.name}</b><span>${def.role}</span>`;
    this.bubble = document.createElement("div");
    this.bubble.className = "agent-cursor__bubble";
    this.el.append(this.arrow, this.tag, this.bubble);
    layer.appendChild(this.el);
    this.x = window.innerWidth * def.home.x;
    this.y = -60;
    this.render();
  }

  render() {
    this.el.style.transform = `translate3d(${this.x}px, ${this.y}px, 0)`;
  }

  setMode(mode: "arrow" | "ibeam" | "grab" | "press") {
    this.el.dataset.mode = mode;
  }

  /** fala algo por alguns segundos */
  say(text: string, ms = 2600) {
    this.bubble.textContent = text;
    this.bubble.classList.add("is-on");
    window.clearTimeout(this.bubbleTimer);
    this.bubbleTimer = window.setTimeout(() => this.bubble.classList.remove("is-on"), ms);
  }

  quiet() {
    window.clearTimeout(this.bubbleTimer);
    this.bubble.classList.remove("is-on");
  }

  /** ponto atual de um anchor em coordenadas do viewport */
  static resolve(a: Anchor) {
    const r = a.el.getBoundingClientRect();
    return { x: r.left + a.dx, y: r.top + a.dy };
  }

  /** anda até um ponto (fixo ou grudado num elemento) */
  moveTo(target: Anchor | { x: number; y: number }, ms: number, s: Signal): Promise<void> {
    const isAnchor = "el" in target;
    const start = { x: this.x, y: this.y };
    const t0 = performance.now();
    // curvinha pra não parecer régua
    const bend = (Math.random() - 0.5) * 60;
    return new Promise((res, rej) => {
      const tick = (now: number) => {
        if (s.cancelled) return rej(new Cancelled());
        const t = Math.min(1, (now - t0) / ms);
        const k = ease(t);
        const dst = isAnchor ? Cursor.resolve(target) : target;
        const arc = Math.sin(t * Math.PI) * bend;
        this.x = start.x + (dst.x - start.x) * k + arc * 0.3;
        this.y = start.y + (dst.y - start.y) * k + arc;
        this.render();
        if (t < 1) requestAnimationFrame(tick);
        else {
          this.anchor = isAnchor ? target : null;
          res();
        }
      };
      requestAnimationFrame(tick);
    });
  }

  /** chamado a cada frame quando o cursor está livre ou grudado */
  idle(dt: number, now: number, mouse: { x: number; y: number; active: boolean }) {
    if (this.anchor) {
      const p = Cursor.resolve(this.anchor);
      this.x += (p.x - this.x) * Math.min(1, dt * 18);
      this.y += (p.y - this.y) * Math.min(1, dt * 18);
    } else if (!this.busy) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      let tx = w * this.def.home.x + Math.sin(now * 0.00037 + this.drift) * 26;
      let ty = h * this.def.home.y + Math.cos(now * 0.00029 + this.drift) * 18;
      // sai da frente do mouse de verdade
      if (mouse.active) {
        const dx = tx - mouse.x;
        const dy = ty - mouse.y;
        const d = Math.hypot(dx, dy);
        if (d < 140) {
          tx += (dx / (d + 1)) * (140 - d);
          ty += (dy / (d + 1)) * (140 - d);
        }
      }
      this.x += (tx - this.x) * Math.min(1, dt * 2.2);
      this.y += (ty - this.y) * Math.min(1, dt * 2.2);
    }
    this.render();
  }

  async press(s: Signal) {
    this.setMode("press");
    await sleep(140, s);
    this.setMode("arrow");
  }
}

const ARROW_SVG = `<svg width="30" height="34" viewBox="0 0 26 30" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M3 2.5L22.5 15.8L13.4 17.6L18.2 27.2L14.6 29L9.8 19.3L3 25.5V2.5Z" fill="var(--agent-color)" stroke="white" stroke-width="2" stroke-linejoin="round"/>
</svg>`;

// ---------- ações sobre a página ----------

/** Marca um texto linha a linha, como quem seleciona com o mouse. O cursor acompanha. */
export async function highlightText(cursor: Cursor, el: Element, overlay: Overlay, s: Signal, color: string) {
  const range = document.createRange();
  range.selectNodeContents(el);
  const rects = Array.from(range.getClientRects()).filter((r) => r.width > 4 && r.height > 4);
  // junta retângulos da mesma linha
  const lines: DOMRect[] = [];
  for (const r of rects) {
    const last = lines[lines.length - 1];
    if (last && Math.abs(last.top - r.top) < 4) {
      const left = Math.min(last.left, r.left);
      const right = Math.max(last.right, r.right);
      lines[lines.length - 1] = new DOMRect(left, last.top, right - left, Math.max(last.height, r.height));
    } else lines.push(r);
  }
  cursor.setMode("ibeam");
  const marks: HTMLElement[] = [];
  try {
    for (const line of lines) {
      await cursor.moveTo({ el, dx: line.left - el.getBoundingClientRect().left, dy: line.top - el.getBoundingClientRect().top + line.height / 2 }, 260, s);
      const mark = overlay.add(document.createElement("div"));
      mark.className = "agent-mark";
      Object.assign(mark.style, {
        left: `${line.left + window.scrollX}px`,
        top: `${line.top + window.scrollY - 2}px`,
        height: `${line.height + 4}px`,
        width: "0px",
        background: color,
      });
      marks.push(mark);
      const ms = Math.max(260, line.width * 1.1);
      const t0 = performance.now();
      const elRect = el.getBoundingClientRect();
      await new Promise<void>((res, rej) => {
        const tick = (now: number) => {
          if (s.cancelled) return rej(new Cancelled());
          const t = Math.min(1, (now - t0) / ms);
          mark.style.width = `${line.width * t}px`;
          const r = el.getBoundingClientRect();
          cursor.x = r.left + (line.left - elRect.left) + line.width * t;
          cursor.y = r.top + (line.top - elRect.top) + line.height / 2;
          cursor.render();
          if (t < 1) requestAnimationFrame(tick);
          else res();
        };
        requestAnimationFrame(tick);
      });
      cursor.anchor = { el, dx: line.right - elRect.left, dy: line.top - elRect.top + line.height / 2 };
    }
    await sleep(1400, s);
  } finally {
    cursor.setMode("arrow");
    marks.forEach((m) => {
      m.classList.add("is-out");
      setTimeout(() => m.remove(), 500);
    });
  }
}

/** Digita o texto de um título (os nós de texto foram esvaziados antes; ver prepareTyping). */
export async function typeText(cursor: Cursor, el: HTMLElement, s: Signal) {
  const nodes = pendingTextNodes.get(el);
  if (!nodes) return;
  pendingTextNodes.delete(el);
  cursor.setMode("ibeam");
  const range = document.createRange();
  const caret = () => {
    const last = nodes.find((n) => n.node.textContent !== n.full) ?? nodes[nodes.length - 1];
    const node = last.node;
    const len = node.textContent?.length ?? 0;
    try {
      range.setStart(node, len);
      range.setEnd(node, len);
      const r = range.getBoundingClientRect();
      if (r.height) return { x: r.left, y: r.top + r.height / 2 };
    } catch {
      /* nó vazio */
    }
    const pr = (node.parentElement ?? el).getBoundingClientRect();
    return { x: pr.left, y: pr.top + pr.height / 2 };
  };
  try {
    el.classList.add("agent-typing");
    const c0 = caret();
    await cursor.moveTo({ x: c0.x, y: c0.y }, 500, s);
    for (const n of nodes) {
      for (let i = 1; i <= n.full.length; i++) {
        n.node.textContent = n.full.slice(0, i);
        const c = caret();
        cursor.x = c.x + 2;
        cursor.y = c.y;
        cursor.render();
        const ch = n.full[i - 1];
        await sleep(ch === " " ? 70 : 34 + Math.random() * 40, s);
      }
    }
    await sleep(500, s);
  } finally {
    nodes.forEach((n) => (n.node.textContent = n.full));
    el.classList.remove("agent-typing");
    el.style.minHeight = "";
    cursor.setMode("arrow");
    cursor.anchor = null;
  }
}

const pendingTextNodes = new WeakMap<HTMLElement, { node: Text; full: string }[]>();

/** Esvazia o texto de um título pra ele ser digitado depois (mantém a altura). */
export function prepareTyping(el: HTMLElement) {
  if (pendingTextNodes.has(el)) return;
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes: { node: Text; full: string }[] = [];
  let n: Node | null;
  while ((n = walker.nextNode())) {
    const t = n as Text;
    if (t.textContent && t.textContent.trim()) nodes.push({ node: t, full: t.textContent });
  }
  if (!nodes.length) return;
  el.style.minHeight = `${el.getBoundingClientRect().height}px`;
  nodes.forEach((x) => (x.node.textContent = ""));
  pendingTextNodes.set(el, nodes);
}

/** Se o título ainda não foi digitado, devolve o texto (ex.: ao desligar os agentes). */
export function restoreTyping(el: HTMLElement) {
  const nodes = pendingTextNodes.get(el);
  if (!nodes) return;
  nodes.forEach((x) => (x.node.textContent = x.full));
  el.style.minHeight = "";
  pendingTextNodes.delete(el);
}

const pendingBuild = new WeakSet<HTMLElement>();

/** Tira o bloco do lugar pra o designer arrastar ele de volta. */
export function prepareBuild(el: HTMLElement, i: number) {
  if (pendingBuild.has(el)) return;
  pendingBuild.add(el);
  el.classList.add("agent-build");
  el.style.setProperty("--build-dx", `${(i % 2 ? 1 : -1) * (40 + (i % 3) * 14)}px`);
  el.style.setProperty("--build-dy", `${28 + (i % 2) * 18}px`);
  el.style.setProperty("--build-rot", `${(i % 2 ? -1 : 1) * (1.5 + (i % 3))}deg`);
}

export function restoreBuild(el: HTMLElement) {
  if (!pendingBuild.has(el)) return;
  pendingBuild.delete(el);
  el.classList.remove("agent-build");
  el.classList.add("agent-built");
}

/** O designer pega o primeiro bloco e arrasta pro lugar; os outros encaixam em sequência. */
export async function buildBlocks(cursor: Cursor, els: HTMLElement[], s: Signal) {
  const todo = els.filter((e) => pendingBuild.has(e));
  if (!todo.length) return;
  try {
    for (let i = 0; i < todo.length; i++) {
      const el = todo[i];
      const r = el.getBoundingClientRect();
      // pega pelo canto superior esquerdo deslocado
      await cursor.moveTo({ el, dx: 18, dy: 16 }, i === 0 ? 520 : 300, s);
      cursor.setMode("grab");
      await sleep(120, s);
      el.classList.add("agent-build--moving");
      restoreBuild(el);
      // acompanha o bloco voltando pro lugar
      const t0 = performance.now();
      await new Promise<void>((res, rej) => {
        const tick = (now: number) => {
          if (s.cancelled) return rej(new Cancelled());
          const t = Math.min(1, (now - t0) / 420);
          const rr = el.getBoundingClientRect();
          cursor.x = rr.left + 18;
          cursor.y = rr.top + 16;
          cursor.render();
          if (t < 1) requestAnimationFrame(tick);
          else res();
        };
        requestAnimationFrame(tick);
      });
      void r;
      cursor.setMode("arrow");
      el.classList.remove("agent-build--moving");
    }
    await sleep(300, s);
  } finally {
    cursor.setMode("arrow");
    todo.forEach(restoreBuild);
  }
}

/** Circula um número/elemento com um traço à mão. */
export async function circleElement(cursor: Cursor, el: Element, overlay: Overlay, s: Signal, color: string) {
  const r = el.getBoundingClientRect();
  const pad = 10;
  await cursor.moveTo({ el, dx: r.width + pad, dy: r.height / 2 }, 500, s);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const w = r.width + pad * 2;
  const h = r.height + pad * 2;
  svg.setAttribute("width", `${w + 8}`);
  svg.setAttribute("height", `${h + 8}`);
  svg.setAttribute("viewBox", `0 0 ${w + 8} ${h + 8}`);
  svg.classList.add("agent-circle");
  svg.style.left = `${r.left + window.scrollX - pad - 4}px`;
  svg.style.top = `${r.top + window.scrollY - pad - 4}px`;
  const cx = (w + 8) / 2;
  const cy = (h + 8) / 2;
  const rx = w / 2;
  const ry = h / 2;
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  // elipse "à mão": começa à direita, dá a volta e passa um pouco
  const pts: string[] = [];
  const n = 40;
  for (let i = 0; i <= n + 4; i++) {
    const a = (i / n) * Math.PI * 2;
    const jx = Math.sin(i * 1.7) * 1.5;
    const jy = Math.cos(i * 1.3) * 1.5;
    pts.push(`${i ? "L" : "M"}${(cx + Math.cos(a) * (rx + jx)).toFixed(1)} ${(cy + Math.sin(a) * (ry + jy)).toFixed(1)}`);
  }
  path.setAttribute("d", pts.join(" "));
  path.setAttribute("stroke", color);
  svg.appendChild(path);
  overlay.add(svg as unknown as HTMLElement);
  const len = path.getTotalLength();
  path.style.strokeDasharray = `${len}`;
  path.style.strokeDashoffset = `${len}`;
  const t0 = performance.now();
  try {
    await new Promise<void>((res, rej) => {
      const tick = (now: number) => {
        if (s.cancelled) return rej(new Cancelled());
        const t = Math.min(1, (now - t0) / 800);
        path.style.strokeDashoffset = `${len * (1 - t)}`;
        const p = path.getPointAtLength(len * t);
        const rr = el.getBoundingClientRect();
        cursor.x = rr.left - pad - 4 + p.x;
        cursor.y = rr.top - pad - 4 + p.y;
        cursor.render();
        if (t < 1) requestAnimationFrame(tick);
        else res();
      };
      requestAnimationFrame(tick);
    });
    cursor.anchor = { el, dx: r.width + pad + 6, dy: r.height / 2 };
    await sleep(1800, s);
  } finally {
    svg.classList.add("is-out");
    setTimeout(() => svg.remove(), 500);
  }
}

/** Vai até um botão, passa o mouse, clica. */
export async function clickElement(cursor: Cursor, el: HTMLElement, s: Signal, opts: { say?: string; click?: boolean } = {}) {
  const r = el.getBoundingClientRect();
  await cursor.moveTo({ el, dx: r.width * 0.62, dy: r.height * 0.58 }, 600, s);
  el.classList.add("agent-hover");
  if (opts.say) cursor.say(opts.say);
  await sleep(700, s);
  if (opts.click !== false) {
    await cursor.press(s);
    el.classList.add("agent-click");
    setTimeout(() => el.classList.remove("agent-click"), 400);
    await sleep(900, s);
  }
  el.classList.remove("agent-hover");
}
