/**
 * Runtime dos cursores. Cada agente é um cursor na tela (camada position: fixed) com
 * nome, função e balão de fala. As ações (digitar, arrastar, preencher número, ligar
 * botão, marcar texto) são promessas canceláveis: se o elemento sai da tela no meio,
 * o sinal é cancelado e quem chamou finaliza o elemento no estado pronto.
 *
 * x e y são sempre a PONTA da seta, em coordenadas do viewport.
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
type Point = { x: number; y: number };

/** ponta da seta do Mac dentro do desenho (viewBox 24x28 desenhado a 26x30.3) */
const TIP = { x: 3.25, y: 2.17 };
/** direção (graus) pra onde a seta aponta sem rotação: cima-esquerda */
const ARROW_DIR = -113.4;

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** ritmo da Lia: 1 é o original, menor é mais rápido */
export const PACE = 0.75;

export const sleep = (ms: number, s: Signal) =>
  new Promise<void>((resolve, reject) => {
    if (s.cancelled) return reject(new Cancelled());
    const started = performance.now();
    const tick = () => {
      if (s.cancelled) return reject(new Cancelled());
      if (performance.now() - started >= ms) return resolve();
      timer = window.setTimeout(tick, Math.min(80, ms));
    };
    let timer = window.setTimeout(tick, Math.min(80, ms));
    void timer;
  });

/** roda fn a cada frame por `ms`, recebendo o progresso 0..1 */
export const animate = (ms: number, s: Signal, fn: (t: number) => void) =>
  new Promise<void>((resolve, reject) => {
    const t0 = performance.now();
    const tick = (now: number) => {
      if (s.cancelled) return reject(new Cancelled());
      const t = Math.min(1, (now - t0) / ms);
      fn(t);
      if (t < 1) requestAnimationFrame(tick);
      else resolve();
    };
    requestAnimationFrame(tick);
  });

const normDeg = (d: number) => {
  let a = d % 360;
  if (a > 180) a -= 360;
  if (a < -180) a += 360;
  return a;
};

/** Camada de marcações em coordenadas da página (rolam junto com o conteúdo). */
export class Overlay {
  root: HTMLDivElement;
  constructor() {
    this.root = document.createElement("div");
    this.root.setAttribute("aria-hidden", "true");
    this.root.className = "agent-overlay";
    document.body.appendChild(this.root);
  }
  add<T extends Element>(el: T) {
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
  private rotor: HTMLDivElement;
  private tag: HTMLDivElement;
  private bubble: HTMLDivElement;
  x: number;
  y: number;
  private rot = 0;
  /** ocupado com uma ação roteirizada (a ação move o cursor) */
  busy = false;
  /** grudado num elemento: segue ele quando a página rola */
  anchor: Anchor | null = null;
  /** destino quando está livre (órbita, estacionamento, passeio) */
  goal: Point | null = null;
  /** velocidade de aproximação do destino */
  goalSpeed = 5;
  /** ponto pra onde a seta deve apontar (null = cursor normal) */
  pointAt: Point | null = null;
  /** força o lado do crachá; null = decide pela borda da tela */
  flip: { x: boolean; y: boolean } | null = null;
  speaking = false;
  private bubbleTimer = 0;
  private lastFx = "";
  private lastFy = "";
  private lastParked = false;
  parked = false;

  constructor(def: AgentDef, layer: HTMLElement, start: Point) {
    this.def = def;
    this.x = start.x;
    this.y = start.y;
    this.el = document.createElement("div");
    this.el.className = "agent-cursor";
    this.el.style.setProperty("--agent-color", def.color);
    this.rotor = document.createElement("div");
    this.rotor.className = "agent-cursor__rotor";
    this.rotor.innerHTML = ARROW_SVG + IBEAM_SVG;
    this.tag = document.createElement("div");
    this.tag.className = "agent-cursor__tag";
    const b = document.createElement("b");
    b.textContent = def.name;
    const sp = document.createElement("span");
    sp.textContent = def.role;
    this.tag.append(b, sp);
    this.bubble = document.createElement("div");
    this.bubble.className = "agent-cursor__bubble";
    this.el.append(this.rotor, this.tag, this.bubble);
    layer.appendChild(this.el);
    this.render();
  }

  static resolve(a: Anchor): Point {
    const r = a.el.getBoundingClientRect();
    return { x: r.left + a.dx, y: r.top + a.dy };
  }

  /** um passo do loop de animação */
  step(dt: number) {
    if (this.busy) {
      if (this.anchor) {
        const p = Cursor.resolve(this.anchor);
        const k = Math.min(1, dt * 20);
        this.x += (p.x - this.x) * k;
        this.y += (p.y - this.y) * k;
      }
    } else if (this.goal) {
      const k = Math.min(1, dt * this.goalSpeed);
      this.x += (this.goal.x - this.x) * k;
      this.y += (this.goal.y - this.y) * k;
    }
    let target = 0;
    if (this.pointAt) {
      const dx = this.pointAt.x - this.x;
      const dy = this.pointAt.y - this.y;
      if (Math.hypot(dx, dy) > 4) target = normDeg((Math.atan2(dy, dx) * 180) / Math.PI - ARROW_DIR);
    }
    this.rot += normDeg(target - this.rot) * Math.min(1, dt * 8);
    this.render();
  }

  render() {
    this.el.style.transform = `translate3d(${(this.x - TIP.x).toFixed(1)}px, ${(this.y - TIP.y).toFixed(1)}px, 0)`;
    this.rotor.style.transform = `rotate(${this.rot.toFixed(1)}deg)`;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const fx = this.flip ? this.flip.x : this.x > w - (this.speaking ? 290 : 170);
    const fy = this.flip ? this.flip.y : this.y > h - (this.speaking ? 170 : 70);
    const sx = fx ? "1" : "";
    const sy = fy ? "1" : "";
    if (sx !== this.lastFx) {
      this.lastFx = sx;
      if (fx) this.el.dataset.fx = "1";
      else delete this.el.dataset.fx;
    }
    if (sy !== this.lastFy) {
      this.lastFy = sy;
      if (fy) this.el.dataset.fy = "1";
      else delete this.el.dataset.fy;
    }
    if (this.parked !== this.lastParked) {
      this.lastParked = this.parked;
      this.el.classList.toggle("is-parked", this.parked);
    }
  }

  setMode(mode: "arrow" | "ibeam" | "grab" | "press") {
    if (mode === "arrow") delete this.el.dataset.mode;
    else this.el.dataset.mode = mode;
  }

  say(text: string, ms = 2800) {
    if (!text) return;
    this.bubble.textContent = text;
    this.bubble.classList.add("is-on");
    this.speaking = true;
    window.clearTimeout(this.bubbleTimer);
    this.bubbleTimer = window.setTimeout(() => this.quiet(), ms);
  }

  quiet() {
    window.clearTimeout(this.bubbleTimer);
    this.bubble.classList.remove("is-on");
    this.speaking = false;
  }

  /** anda até um ponto fixo ou até um ponto grudado num elemento */
  moveTo(target: Anchor | Point, ms: number, s: Signal): Promise<void> {
    const isAnchor = "el" in target;
    this.anchor = null;
    const start = { x: this.x, y: this.y };
    const first = isAnchor ? Cursor.resolve(target) : target;
    const dist = Math.hypot(first.x - start.x, first.y - start.y);
    // trajeto curto fica rápido, trajeto longo não passa do tempo pedido
    const dur = Math.max(160, Math.min(ms, 140 + dist * 0.9));
    const bend = (Math.random() - 0.5) * Math.min(70, dist * 0.25);
    return animate(dur, s, (t) => {
      const k = easeInOut(t);
      const dst = isAnchor ? Cursor.resolve(target) : target;
      const arc = Math.sin(t * Math.PI) * bend;
      this.x = start.x + (dst.x - start.x) * k + arc * 0.35;
      this.y = start.y + (dst.y - start.y) * k + arc;
      this.render();
    }).then(() => {
      if (isAnchor) this.anchor = target;
    });
  }

  async press(s: Signal) {
    this.setMode("press");
    await sleep(150, s);
    this.setMode("arrow");
  }

  destroy() {
    window.clearTimeout(this.bubbleTimer);
    this.el.remove();
  }
}

/* seta e I-beam no desenho do cursor do macOS: preto com contorno branco */
const ARROW_SVG = `<svg class="agent-cursor__arrow" width="26" height="30.3" viewBox="0 0 24 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<path d="M3 2V21.2L7.55 16.75L10.55 23.75L13.7 22.4L10.75 15.45H17.1L3 2Z" fill="#000" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>
</svg>`;
const IBEAM_SVG = `<svg class="agent-cursor__ibeam" width="11" height="24" viewBox="0 0 11 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<path d="M1.5 1.5C3.2 1.5 4.6 2 5.5 3C6.4 2 7.8 1.5 9.5 1.5M1.5 22.5C3.2 22.5 4.6 22 5.5 21C6.4 22 7.8 22.5 9.5 22.5M5.5 3V21M3.3 12H7.7" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>
<path d="M1.5 1.5C3.2 1.5 4.6 2 5.5 3C6.4 2 7.8 1.5 9.5 1.5M1.5 22.5C3.2 22.5 4.6 22 5.5 21C6.4 22 7.8 22.5 9.5 22.5M5.5 3V21M3.3 12H7.7" stroke="#000" stroke-width="1.5" stroke-linecap="round"/>
</svg>`;

// ---------------------------------------------------------------------------
// Linhas de texto

/** retângulos de cada linha visual de um elemento de texto */
export function textLines(el: Element, max = 99): DOMRect[] {
  // só os retângulos do texto (o marca-texto da Lia também mora dentro do elemento)
  const range = document.createRange();
  const rects: DOMRect[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let n: Node | null;
  while ((n = walker.nextNode())) {
    if (!n.nodeValue || !n.nodeValue.trim()) continue;
    range.selectNodeContents(n);
    for (const r of Array.from(range.getClientRects())) if (r.width > 3 && r.height > 3) rects.push(r);
  }
  const lines: DOMRect[] = [];
  for (const r of rects) {
    const last = lines[lines.length - 1];
    if (last && Math.abs(last.top + last.height / 2 - (r.top + r.height / 2)) < Math.max(6, r.height * 0.4)) {
      const left = Math.min(last.left, r.left);
      const right = Math.max(last.right, r.right);
      const top = Math.min(last.top, r.top);
      const bottom = Math.max(last.bottom, r.bottom);
      lines[lines.length - 1] = new DOMRect(left, top, right - left, bottom - top);
    } else {
      lines.push(r);
    }
    if (lines.length > max) break;
  }
  return lines.slice(0, max);
}

/** passa o cursor de texto por cima das primeiras linhas, sem marcar */
export async function glideRead(c: Cursor, el: Element, s: Signal) {
  const lines = textLines(el, 2);
  if (!lines.length) return;
  c.setMode("ibeam");
  try {
    for (const line of lines) {
      const base = el.getBoundingClientRect();
      const dy = line.top - base.top + line.height * 0.55;
      const x0 = line.left - base.left;
      await c.moveTo({ el, dx: x0, dy }, 650 * PACE, s);
      const width = line.width;
      await animate(Math.max(700, width * 2.6) * PACE, s, (t) => {
        const r = el.getBoundingClientRect();
        c.x = r.left + x0 + width * t;
        c.y = r.top + dy;
        c.render();
      });
      c.anchor = { el, dx: x0 + width, dy };
    }
  } finally {
    c.setMode("arrow");
  }
}

// Marca-texto da Lia. O amarelo é desenhado DENTRO do elemento, atrás das letras
// (z-index -1 num contexto isolado), então a letra fica sempre por cima. A cor da letra
// marcada vira preta pela CSS Custom Highlight API, quando o navegador tem.
type HighlightSet = { add(r: Range): unknown; delete(r: Range): boolean };
const inkSet = (): HighlightSet | null => {
  const reg = (CSS as unknown as { highlights?: Map<string, HighlightSet> }).highlights;
  const H = (window as unknown as { Highlight?: new () => HighlightSet }).Highlight;
  if (!reg || !H) return null;
  if (!reg.has("agent-ink")) reg.set("agent-ink", new H());
  return reg.get("agent-ink")!;
};

export interface TextMark {
  setActive(v: boolean): void;
  /** redesenha o amarelo (o layout pode ter mudado) */
  reposition(): void;
  remove(): void;
}

/** junta os retângulos de um range em um por linha */
const lineRects = (range: Range) => {
  const out: DOMRect[] = [];
  for (const r of Array.from(range.getClientRects())) {
    if (r.width < 1 || r.height < 1) continue;
    const last = out[out.length - 1];
    if (last && Math.abs(last.top + last.height / 2 - (r.top + r.height / 2)) < Math.max(6, r.height * 0.4)) {
      const left = Math.min(last.left, r.left);
      const right = Math.max(last.right, r.right);
      out[out.length - 1] = new DOMRect(left, Math.min(last.top, r.top), right - left, Math.max(last.bottom, r.bottom) - Math.min(last.top, r.top));
    } else out.push(r);
  }
  return out;
};

/** marca as primeiras linhas como marca-texto, crescendo letra por letra */
export async function highlightLines(
  c: Cursor,
  el: Element,
  _overlay: Overlay,
  s: Signal,
  _color: string,
  maxLines = 2,
): Promise<{ clear: () => void; marks: HTMLElement[]; mark?: TextMark }> {
  const host = el as HTMLElement;
  const lines = textLines(el, maxLines);
  const noop = { clear: () => {}, marks: [] as HTMLElement[] };
  if (!lines.length) return noop;

  const chars: { node: Text; offset: number }[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let n: Node | null;
  while ((n = walker.nextNode())) {
    const t = n as Text;
    const len = t.nodeValue?.length ?? 0;
    for (let i = 0; i < len; i++) chars.push({ node: t, offset: i });
  }
  const limit = lines[lines.length - 1].bottom - 2;
  const probe = document.createRange();
  let count = 0;
  for (const ch of chars) {
    probe.setStart(ch.node, ch.offset);
    probe.setEnd(ch.node, ch.offset + 1);
    const r = probe.getBoundingClientRect();
    if (r.height && r.top > limit) break;
    count++;
  }
  // termina no fim de palavra, sem espaço marcado no final
  while (count > 1 && /\s/.test(chars[count - 1].node.nodeValue?.[chars[count - 1].offset] ?? "")) count--;
  if (!count) return noop;

  // o elemento vira um contexto isolado pra o amarelo (z-index -1) ficar atrás só das letras dele
  if (getComputedStyle(host).position === "static") host.style.position = "relative";
  host.style.isolation = "isolate";

  const ink = inkSet();
  const range = document.createRange();
  range.setStart(chars[0].node, chars[0].offset);
  range.setEnd(chars[0].node, chars[0].offset);
  ink?.add(range);

  const bars: HTMLElement[] = [];
  let active = false;
  const draw = () => {
    const rects = lineRects(range);
    const base = host.getBoundingClientRect();
    const bl = host.clientLeft;
    const bt = host.clientTop;
    while (bars.length < rects.length) {
      const b = document.createElement("span");
      b.className = "agent-mark-bg";
      b.setAttribute("aria-hidden", "true");
      host.appendChild(b);
      bars.push(b);
    }
    bars.forEach((b, i) => {
      const r = rects[i];
      if (!r) {
        b.style.display = "none";
        return;
      }
      b.style.display = "";
      // um pouco mais baixo que a linha, pra uma linha não cobrir a de cima
      const h = r.height * 0.78;
      b.style.left = `${r.left - base.left - bl - 2}px`;
      b.style.top = `${r.top - base.top - bt + r.height * 0.14}px`;
      b.style.width = `${r.width + 4}px`;
      b.style.height = `${h}px`;
      b.classList.toggle("is-active", active);
    });
  };
  const mark: TextMark = {
    setActive: (v) => {
      active = v;
      bars.forEach((b) => b.classList.toggle("is-active", v));
    },
    reposition: draw,
    remove: () => {
      ink?.delete(range);
      bars.forEach((b) => b.remove());
    },
  };
  const clear = () => mark.remove();

  const endAt = (k: number) => {
    const ch = chars[Math.max(0, k - 1)];
    range.setEnd(ch.node, ch.offset + 1);
    probe.setStart(ch.node, ch.offset);
    probe.setEnd(ch.node, ch.offset + 1);
    draw();
    return probe.getBoundingClientRect();
  };
  c.setMode("ibeam");
  try {
    const base = el.getBoundingClientRect();
    await c.moveTo({ el, dx: lines[0].left - base.left, dy: lines[0].top - base.top + lines[0].height / 2 }, 600, s);
    await animate(Math.max(500, Math.min(1800, count * 16)) * PACE, s, (t) => {
      const r = endAt(Math.max(1, Math.round(count * easeOut(t))));
      if (r.height) {
        c.x = r.right;
        c.y = r.top + r.height / 2;
        c.render();
      }
    });
    const r = endAt(count);
    const b = el.getBoundingClientRect();
    c.anchor = { el, dx: r.right - b.left, dy: r.top - b.top + r.height / 2 };
  } catch (e) {
    clear();
    throw e;
  } finally {
    c.setMode("arrow");
  }
  return { clear, marks: [], mark };
}

// ---------------------------------------------------------------------------
// Ações dos construtores. Cada uma recebe um `done` que coloca o elemento no
// estado final (o mesmo que é chamado se a ação for interrompida).

/** Nina digita o título. `nodes` são os textos originais guardados no preparo. */
export async function typeText(c: Cursor, el: HTMLElement, nodes: { node: Text; full: string }[], s: Signal) {
  const total = nodes.reduce((n, x) => n + x.full.length, 0);
  const perChar = total > 70 ? 20 : total > 40 ? 28 : 36;
  const range = document.createRange();
  const caretAt = (node: Text): Point => {
    const len = node.nodeValue?.length ?? 0;
    if (len > 0) {
      range.setStart(node, len - 1);
      range.setEnd(node, len);
      const r = range.getBoundingClientRect();
      if (r.height) return { x: r.right, y: r.top + r.height * 0.55 };
    }
    const pr = (node.parentElement ?? el).getBoundingClientRect();
    return { x: pr.left, y: pr.top + Math.min(pr.height, 40) * 0.55 };
  };
  c.setMode("ibeam");
  try {
    const first = el.getBoundingClientRect();
    const textAlign = getComputedStyle(el).textAlign;
    const startX = textAlign === "center" ? first.left + first.width / 2 : first.left;
    await c.moveTo({ el, dx: startX - first.left, dy: Math.min(first.height, 48) * 0.5 }, 650, s);
    for (const n of nodes) {
      for (let i = 1; i <= n.full.length; i++) {
        n.node.nodeValue = n.full.slice(0, i);
        const p = caretAt(n.node);
        c.anchor = null;
        c.x = p.x + 2;
        c.y = p.y;
        c.render();
        const ch = n.full[i - 1];
        await sleep(ch === " " ? perChar * 1.8 : perChar * (0.7 + Math.random() * 0.6), s);
      }
    }
    const last = nodes[nodes.length - 1];
    const p = caretAt(last.node);
    const r = el.getBoundingClientRect();
    c.anchor = { el, dx: p.x - r.left + 2, dy: p.y - r.top };
    await sleep(380, s);
  } finally {
    c.setMode("arrow");
  }
}

/**
 * Desenha o bloco como num editor de design: aperta no canto de cima, arrasta até o
 * canto de baixo com o retângulo crescendo (com as alças e a medida), solta, e o
 * conteúdo aparece dentro do que foi desenhado.
 */
export async function drawBlock(
  c: Cursor,
  el: HTMLElement,
  release: () => void,
  overlay: Overlay,
  s: Signal,
  color: string,
) {
  const r0 = el.getBoundingClientRect();
  await c.moveTo({ el, dx: 0, dy: 0 }, 650, s);
  const box = overlay.add(document.createElement("div"));
  box.className = "agent-draw";
  box.style.setProperty("--draw-color", color);
  box.style.borderRadius = getComputedStyle(el).borderRadius;
  ["tl", "tr", "bl", "br"].forEach((k) => {
    const h = document.createElement("span");
    h.className = `agent-draw__handle agent-draw__handle--${k}`;
    box.appendChild(h);
  });
  const size = document.createElement("span");
  size.className = "agent-draw__size";
  box.appendChild(size);
  const place = (w: number, h: number) => {
    const r = el.getBoundingClientRect();
    box.style.left = `${r.left + window.scrollX}px`;
    box.style.top = `${r.top + window.scrollY}px`;
    box.style.width = `${w}px`;
    box.style.height = `${h}px`;
    size.textContent = `${Math.round(w)} × ${Math.round(h)}`;
    return r;
  };
  place(0, 0);
  let done = false;
  try {
    c.setMode("press");
    await sleep(120, s);
    const dur = Math.max(650, Math.min(1400, 480 + (r0.width + r0.height) * 0.4));
    await animate(dur, s, (t) => {
      const k = easeInOut(t);
      const r = el.getBoundingClientRect();
      const w = r.width * k;
      const h = r.height * k;
      place(w, h);
      c.x = r.left + w;
      c.y = r.top + h;
      c.render();
    });
    const r = place(el.getBoundingClientRect().width, el.getBoundingClientRect().height);
    c.anchor = { el, dx: r.width, dy: r.height };
    c.setMode("arrow");
    await sleep(140, s);
    release();
    done = true;
    await sleep(380, s);
  } finally {
    c.setMode("arrow");
    box.classList.add("is-done");
    window.setTimeout(() => box.remove(), done ? 500 : 0);
  }
}

export interface FillItem {
  node: Text;
  full: string;
  prefix: string;
  suffix: string;
  value: number;
  decimals: number;
}

const fmt = (v: number, d: number) =>
  v.toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d });

/** lê "R$ 38.940", "98,6%", "6 s" etc. */
export function parseFill(node: Text): FillItem | null {
  const full = node.nodeValue ?? "";
  const m = full.match(/^(\D*?)(\d[\d.]*(?:,\d+)?)([^]*)$/);
  if (!m) return null;
  const [, prefix, num, suffix] = m;
  const decimals = num.includes(",") ? num.split(",")[1].length : 0;
  const value = parseFloat(num.replace(/\./g, "").replace(",", "."));
  if (!isFinite(value)) return null;
  return { node, full, prefix, suffix, value, decimals };
}

export const zeroFill = (f: FillItem) => {
  f.node.nodeValue = `${f.prefix}${fmt(0, f.decimals)}${f.suffix}`;
};

/** Nina faz os números subirem */
export async function fillNumbers(c: Cursor, el: HTMLElement, items: FillItem[], s: Signal) {
  if (!items.length) return;
  const firstEl = items[0].node.parentElement ?? el;
  const fr = firstEl.getBoundingClientRect();
  const er = el.getBoundingClientRect();
  await c.moveTo({ el, dx: fr.left - er.left + fr.width * 0.5, dy: fr.top - er.top + fr.height * 0.7 }, 650, s);
  await c.press(s);
  const lastEl = items[items.length - 1].node.parentElement ?? el;
  const p0 = { dx: fr.left - er.left + fr.width * 0.5, dy: fr.top - er.top + fr.height * 0.7 };
  const lr = lastEl.getBoundingClientRect();
  const p1 = { dx: lr.left - er.left + lr.width * 0.5, dy: lr.top - er.top + lr.height * 0.7 };
  await animate(1250, s, (t) => {
    const k = easeOut(t);
    for (const f of items) f.node.nodeValue = `${f.prefix}${fmt(f.value * k, f.decimals)}${f.suffix}`;
    const r = el.getBoundingClientRect();
    c.x = r.left + p0.dx + (p1.dx - p0.dx) * easeInOut(t);
    c.y = r.top + p0.dy + (p1.dy - p0.dy) * easeInOut(t);
    c.render();
  });
  c.anchor = { el, dx: p1.dx, dy: p1.dy };
  await sleep(200, s);
}

/** Téo levanta as barras do gráfico passando o cursor pela base */
export async function raiseBars(c: Cursor, el: HTMLElement, release: () => void, s: Signal) {
  const r0 = el.getBoundingClientRect();
  await c.moveTo({ el, dx: 6, dy: r0.height - 6 }, 650, s);
  release();
  await animate(900, s, (t) => {
    const r = el.getBoundingClientRect();
    c.x = r.left + 6 + (r.width - 12) * easeInOut(t);
    c.y = r.top + r.height - 6;
    c.render();
  });
  c.anchor = { el, dx: r0.width - 6, dy: r0.height - 6 };
  await sleep(250, s);
}

/** Téo liga o botão: clica e ele ganha cor */
export async function paintButton(c: Cursor, el: HTMLElement, release: () => void, s: Signal) {
  const r = el.getBoundingClientRect();
  const at = { dx: r.width * 0.68, dy: r.height * 0.62 };
  await c.moveTo({ el, ...at }, 650, s);
  await sleep(120, s);
  await c.press(s);
  release();
  el.setAttribute("data-agent-anim", "painted");
  window.setTimeout(() => {
    if (el.getAttribute("data-agent-anim") === "painted") el.removeAttribute("data-agent-anim");
  }, 700);
  await sleep(500, s);
}

/** Téo circula um número à mão e comenta */
export async function circleMetric(c: Cursor, el: HTMLElement, overlay: Overlay, s: Signal, color: string, say?: string) {
  const pad = 9;
  const r = el.getBoundingClientRect();
  const w = r.width + pad * 2;
  const h = r.height + pad * 2;
  await c.moveTo({ el, dx: r.width + pad, dy: r.height / 2 }, 650, s);
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("width", `${w + 8}`);
  svg.setAttribute("height", `${h + 8}`);
  svg.setAttribute("viewBox", `0 0 ${w + 8} ${h + 8}`);
  svg.setAttribute("class", "agent-circle");
  const place = () => {
    const rr = el.getBoundingClientRect();
    svg.style.left = `${rr.left + window.scrollX - pad - 4}px`;
    svg.style.top = `${rr.top + window.scrollY - pad - 4}px`;
  };
  place();
  const cx = (w + 8) / 2;
  const cy = (h + 8) / 2;
  const pts: string[] = [];
  const n = 44;
  for (let i = 0; i <= n + 5; i++) {
    const a = (i / n) * Math.PI * 2;
    const jx = Math.sin(i * 1.7) * 1.4;
    const jy = Math.cos(i * 1.3) * 1.4;
    pts.push(`${i ? "L" : "M"}${(cx + Math.cos(a) * (w / 2 + jx)).toFixed(1)} ${(cy + Math.sin(a) * (h / 2 + jy)).toFixed(1)}`);
  }
  const path = document.createElementNS(NS, "path");
  path.setAttribute("d", pts.join(" "));
  path.setAttribute("stroke", color);
  svg.appendChild(path);
  overlay.add(svg);
  const len = path.getTotalLength();
  path.style.strokeDasharray = `${len}`;
  path.style.strokeDashoffset = `${len}`;
  try {
    await animate(850, s, (t) => {
      path.style.strokeDashoffset = `${len * (1 - t)}`;
      const p = path.getPointAtLength(len * t);
      const rr = el.getBoundingClientRect();
      c.x = rr.left - pad - 4 + p.x;
      c.y = rr.top - pad - 4 + p.y;
      c.render();
    });
    c.anchor = { el, dx: r.width + pad + 4, dy: r.height / 2 };
    if (say) c.say(say, 3200);
    await sleep(2400, s);
  } finally {
    svg.classList.add("is-out");
    window.setTimeout(() => svg.remove(), 450);
  }
}

/** Nina confere a lista: passa em cada item e o check aparece */
export async function tickChecks(c: Cursor, el: HTMLElement, s: Signal) {
  const icons = Array.from(el.querySelectorAll<SVGElement | HTMLElement>("[data-check]")).filter(
    (i) => i.getBoundingClientRect().height > 0,
  );
  for (let k = 0; k < icons.length; k++) {
    const icon = icons[k];
    const r = icon.getBoundingClientRect();
    await c.moveTo({ el: icon, dx: r.width * 0.55, dy: r.height * 0.6 }, k === 0 ? 650 : 260, s);
    c.setMode("press");
    icon.setAttribute("data-agent-on", "");
    await sleep(110, s);
    c.setMode("arrow");
    await sleep(60, s);
  }
  await sleep(250, s);
}

// ---------------------------------------------------------------------------
// Comentários da Lia, no estilo Google Docs: trecho marcado + cartão na margem.
// O cartão fica aberto enquanto ela escreve e um tempo pra pessoa ler; depois
// recolhe num marcador que abre de novo quando a pessoa passa o mouse.

const COMMENT_ICON = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" fill="currentColor"/></svg>`;

export class CommentThread {
  root: HTMLDivElement;
  private card: HTMLDivElement;
  body: HTMLParagraphElement;
  text: Text;
  private marks: HTMLElement[] = [];
  private textMark: TextMark | null = null;
  /** escrevendo ou segurando pra leitura: não recolhe */
  busy = true;
  private hovering = false;
  private isOpen = false;
  private cardW = 264;

  constructor(
    overlay: Overlay,
    readonly target: HTMLElement,
    readonly author: AgentDef,
    readonly mode: "text" | "point",
  ) {
    this.root = document.createElement("div");
    this.root.className = "agent-comment";
    this.root.style.setProperty("--agent-color", author.color);

    const pin = document.createElement("button");
    pin.type = "button";
    pin.className = "agent-comment__pin";
    pin.tabIndex = -1;
    pin.innerHTML = `<span class="agent-comment__avatar">${author.name[0]}</span>${COMMENT_ICON}`;

    this.card = document.createElement("div");
    this.card.className = "agent-comment__card";
    const head = document.createElement("div");
    head.className = "agent-comment__head";
    const av = document.createElement("span");
    av.className = "agent-comment__avatar";
    av.textContent = author.name[0];
    const who = document.createElement("div");
    const nm = document.createElement("b");
    nm.textContent = author.name;
    const when = document.createElement("small");
    when.textContent = `${author.role} · agora`;
    who.append(nm, when);
    head.append(av, who);
    this.body = document.createElement("p");
    this.body.className = "agent-comment__body";
    this.text = document.createTextNode("");
    this.body.appendChild(this.text);
    this.card.append(head, this.body);
    this.root.append(pin, this.card);
    overlay.add(this.root);

    this.root.addEventListener("mouseenter", () => {
      this.hovering = true;
      this.setOpen(true);
    });
    this.root.addEventListener("mouseleave", () => {
      this.hovering = false;
      if (!this.busy) this.setOpen(false);
    });
    // no celular não tem hover: toque abre e fecha
    pin.addEventListener("click", (e) => {
      e.preventDefault();
      this.setOpen(!this.isOpen);
    });
    this.card.addEventListener("click", () => {
      if (!this.busy) this.setOpen(false);
    });
    this.setOpen(true);
  }

  adoptMarks(marks: HTMLElement[], mark?: TextMark) {
    this.marks = marks;
    this.textMark = mark ?? null;
    marks.forEach((m) => m.classList.add("is-kept"));
    this.textMark?.setActive(this.isOpen);
  }

  setOpen(v: boolean) {
    this.isOpen = v;
    this.root.classList.toggle("is-open", v);
    this.marks.forEach((m) => m.classList.toggle("is-active", v));
    this.textMark?.setActive(v);
  }

  /** terminou de escrever e de segurar: recolhe se ninguém estiver lendo */
  settle() {
    this.busy = false;
    if (!this.hovering) this.setOpen(false);
  }

  /** reposiciona marcas, marcador e cartão (o layout pode mudar enquanto a página é montada) */
  place() {
    const sx = window.scrollX;
    const sy = window.scrollY;
    const w = window.innerWidth;
    this.cardW = w < 640 ? Math.min(240, w - 24) : 264;
    this.root.style.setProperty("--card-w", `${this.cardW}px`);
    const r = this.target.getBoundingClientRect();
    if (!r.width && !r.height) {
      this.root.style.display = "none";
      this.marks.forEach((m) => (m.style.display = "none"));
      return;
    }
    this.root.style.display = "";
    this.marks.forEach((m) => (m.style.display = ""));
    this.textMark?.reposition();
    const lines = this.mode === "text" ? textLines(this.target, 2) : [];
    lines.forEach((line, i) => {
      const m = this.marks[i];
      if (!m) return;
      m.style.left = `${line.left + sx}px`;
      m.style.top = `${line.top + sy + line.height * 0.08}px`;
      m.style.width = `${line.width}px`;
      m.style.height = `${line.height * 0.88}px`;
    });
    const first = lines[0] ?? r;
    const lastL = lines[lines.length - 1] ?? r;
    const room = w - r.right;
    let x: number;
    let y: number;
    let side: "margin" | "inline";
    if (room >= this.cardW + 40) {
      side = "margin";
      x = r.right + 24;
      y = first.top;
    } else {
      side = "inline";
      if (this.mode === "text") {
        x = Math.min(lastL.right + 6, w - 40);
        y = lastL.top + lastL.height / 2 - 13;
      } else {
        x = Math.min(r.right - 40, w - 40);
        y = r.top + 10;
      }
    }
    this.root.dataset.side = side;
    this.root.style.left = `${x + sx}px`;
    this.root.style.top = `${y + sy}px`;
    // no modo em linha o cartão abre embaixo do marcador, sem sair da tela
    const shift = side === "inline" ? Math.min(0, w - 12 - (x + this.cardW)) : 0;
    this.card.style.setProperty("--card-shift", `${Math.max(shift, 12 - x)}px`);
  }

  /** ponto (viewport) logo depois da última letra escrita */
  caret(): { x: number; y: number } {
    const len = this.text.nodeValue?.length ?? 0;
    const range = document.createRange();
    if (len > 0) {
      range.setStart(this.text, len - 1);
      range.setEnd(this.text, len);
      const rr = range.getBoundingClientRect();
      if (rr.height) return { x: rr.right + 1, y: rr.top + rr.height * 0.55 };
    }
    const b = this.body.getBoundingClientRect();
    return { x: b.left + 1, y: b.top + 10 };
  }

  destroy() {
    this.root.remove();
    this.marks.forEach((m) => m.remove());
    this.textMark?.remove();
  }
}

/** Lia escreve o comentário dentro do cartão */
export async function writeComment(c: Cursor, t: CommentThread, full: string, s: Signal) {
  t.body.classList.add("is-typing");
  c.setMode("ibeam");
  try {
    const p0 = t.caret();
    await c.moveTo(p0, 650, s);
    for (let i = 1; i <= full.length; i++) {
      t.text.nodeValue = full.slice(0, i);
      const p = t.caret();
      c.anchor = null;
      c.x = p.x + 1;
      c.y = p.y;
      c.render();
      const ch = full[i - 1];
      await sleep((ch === " " ? 34 : ch === "." || ch === "," ? 120 : 16 + Math.random() * 18) * PACE, s);
    }
  } finally {
    t.text.nodeValue = full;
    t.body.classList.remove("is-typing");
    c.setMode("arrow");
  }
}
