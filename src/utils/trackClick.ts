import { useEffect } from "react";

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    fbq?: (...args: unknown[]) => void;
  }
}

/**
 * Evento personalizado ClickButton pra mapear quem clica nos botões da página.
 * Vai pro GTM (dataLayer) e pro pixel da Meta quando ele estiver carregado.
 * InitiateCheckout fica só no checkout, nunca aqui.
 */
export function useClickButtonTracking() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>("[data-track]");
      if (!el) return;
      const payload = {
        button: el.dataset.track ?? "",
        text: (el.textContent ?? "").trim().slice(0, 80),
        href: el.getAttribute("href") ?? "",
      };
      try {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: "ClickButton", ...payload });
        if (typeof window.fbq === "function") window.fbq("trackCustom", "ClickButton", payload);
      } catch {
        /* rastreio nunca pode quebrar o clique */
      }
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
}
