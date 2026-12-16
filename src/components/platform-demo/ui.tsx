/**
 * Peças visuais com os mesmos tokens do front da plataforma (V1):
 * primary #33334F, destaque #00af6b, muted zinc-100, texto secundário zinc-500,
 * borda zinc-200, raio 0.5rem, fonte do sistema.
 */
import type { ReactNode } from "react";

export const P = {
  primary: "#33334F",
  accent: "#00af6b",
  accentHover: "#009d60",
};

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export const Card = ({ className = "", children, ...rest }: { className?: string; children: ReactNode } & Record<string, unknown>) => (
  <div className={cx("rounded-lg border border-zinc-200 bg-white text-zinc-950 shadow-sm", className)} {...rest}>
    {children}
  </div>
);

/** "plain": sem cor própria, pra quando a cor vem toda do className (evita duas cores brigando) */
type BadgeVariant = "default" | "secondary" | "outline" | "plain";
export const Badge = ({
  variant = "default",
  className = "",
  children,
}: {
  variant?: BadgeVariant;
  className?: string;
  children: ReactNode;
}) => (
  <span
    className={cx(
      "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
      variant === "default" && "border-transparent bg-[#33334F] text-white",
      variant === "secondary" && "border-transparent bg-zinc-100 text-zinc-900",
      variant === "outline" && "border-zinc-200 text-zinc-950",
      className,
    )}
  >
    {children}
  </span>
);

type BtnVariant = "default" | "outline" | "ghost" | "green" | "plain";
export const Btn = ({
  variant = "default",
  size = "md",
  className = "",
  children,
  onClick,
  ...rest
}: {
  variant?: BtnVariant;
  size?: "md" | "sm" | "icon";
  className?: string;
  children: ReactNode;
  onClick?: () => void;
} & Record<string, unknown>) => (
  <button
    type="button"
    onClick={onClick}
    className={cx(
      "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors",
      size === "md" && "h-10 px-4 py-2",
      size === "sm" && "h-9 rounded-md px-3",
      size === "icon" && "h-10 w-10",
      variant === "default" && "bg-[#33334F] text-white hover:bg-[#33334F]/90",
      variant === "outline" && "border border-zinc-200 bg-white hover:bg-zinc-100",
      variant === "ghost" && "hover:bg-zinc-100",
      variant === "green" && "bg-[#00af6b] text-white hover:bg-[#009d60]",
      className,
    )}
    {...rest}
  >
    {children}
  </button>
);

const AVATAR_TONES = [
  ["#e0e7ff", "#4338ca"],
  ["#dcfce7", "#15803d"],
  ["#fef3c7", "#b45309"],
  ["#fce7f3", "#be185d"],
  ["#e0f2fe", "#0369a1"],
  ["#ede9fe", "#6d28d9"],
];
export const avatarTone = (name: string) => {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return AVATAR_TONES[h % AVATAR_TONES.length];
};

export const Avatar = ({ name, size = 36, dot }: { name: string; size?: number; dot?: string }) => {
  const [bg, fg] = avatarTone(name);
  return (
    <span
      className="relative flex shrink-0 items-center justify-center rounded-full text-[13px] font-medium"
      style={{ width: size, height: size, background: bg, color: fg }}
    >
      {name.slice(0, 2).toUpperCase()}
      {dot && (
        <span
          className="absolute bottom-0 right-0 h-4 w-4 rounded-full border-2 border-white"
          style={{ background: dot }}
        />
      )}
    </span>
  );
};

export const PageTitle = ({ children, icon }: { children: ReactNode; icon?: ReactNode }) => (
  <div className="flex items-center gap-2">
    {icon}
    <h1 className="text-2xl font-bold">{children}</h1>
  </div>
);

/** botão de ajuda (ícone) que aparece ao lado das ações nas páginas da V1 */
export const HelpBtn = () => (
  <Btn variant="outline" size="sm" className="text-gray-600" title="Ajuda">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <circle cx="12" cy="12" r="10" />
      <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01" />
    </svg>
  </Btn>
);

export const Switch = ({ on = true }: { on?: boolean }) => (
  <span
    className={cx(
      "inline-flex h-6 w-11 shrink-0 items-center rounded-full border-2 border-transparent transition-colors",
      on ? "bg-[#33334F]" : "bg-zinc-200",
    )}
  >
    <span className={cx("block h-5 w-5 rounded-full bg-white shadow-lg transition-transform", on ? "translate-x-5" : "translate-x-0")} />
  </span>
);

export const SelectBox = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <span
    className={cx(
      "flex h-10 items-center justify-between gap-2 rounded-md border border-zinc-200 bg-white px-3 text-sm",
      className,
    )}
  >
    <span className="truncate">{children}</span>
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="opacity-50" aria-hidden>
      <path d="m6 9 6 6 6-6" />
    </svg>
  </span>
);
