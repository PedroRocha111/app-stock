"use client";

import { useState, useSyncExternalStore } from "react";
import { LogoMark } from "@/components/logo";
import { canPrompt, justInstalled, promptInstall, subscribe } from "@/lib/install-prompt";

type Platform = "ios" | "android" | "desktop";

function detectPlatform(): Platform {
  const ua = navigator.userAgent;
  const iPadOS = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  if (/iPhone|iPad|iPod/.test(ua) || iPadOS) return "ios";
  if (/Android/.test(ua)) return "android";
  return "desktop";
}

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

const noop = () => () => {};

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-paper">{n}</span>
      <span className="pt-0.5">{children}</span>
    </li>
  );
}

const ShareIcon = () => (
  <svg viewBox="0 0 24 24" className="inline h-4 w-4 align-[-2px]" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-label="Partilhar">
    <path d="M12 3v12M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
  </svg>
);

export function InstallApp() {
  // No servidor não sabemos o aparelho; no navegador lemos uma vez.
  const platform = useSyncExternalStore<Platform | null>(noop, detectPlatform, () => null);
  const standalone = useSyncExternalStore(noop, isStandalone, () => false);
  const promptReady = useSyncExternalStore(subscribe, canPrompt, () => false);
  const installed = useSyncExternalStore(subscribe, justInstalled, () => false);
  const [dismissed, setDismissed] = useState(false);

  if (!platform) return null;

  if (standalone || installed) {
    return (
      <section className="card flex items-center gap-3 p-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white" aria-hidden>✓</span>
        <div>
          <h2 className="font-bold">Aplicação instalada</h2>
          <p className="text-sm text-zinc-500">Já estás a usar o Stock Builder como aplicação. Abre-o pelo ícone no ecrã principal.</p>
        </div>
      </section>
    );
  }

  async function install() {
    const accepted = await promptInstall();
    if (!accepted) setDismissed(true);
  }

  return (
    <section className="card space-y-3 p-4">
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#0a0a0a] text-white" aria-hidden>
          <LogoMark className="h-9 w-9" title="" />
        </span>
        <div>
          <h2 className="font-bold">Instalar a aplicação</h2>
          <p className="text-sm text-zinc-500">Abre o Stock Builder a partir do ecrã principal, em ecrã inteiro, como uma app normal.</p>
        </div>
      </div>

      {promptReady && (
        <button type="button" onClick={install} className="btn-primary w-full">
          Instalar Stock Builder
        </button>
      )}

      {platform === "ios" && (
        <ol className="space-y-2 text-sm">
          <Step n={1}>Abre esta página no <strong>Safari</strong> (no Chrome também funciona em iOS 16.4 ou mais recente).</Step>
          <Step n={2}>Toca no botão <strong>Partilhar</strong> <ShareIcon />, em baixo no iPhone ou em cima no iPad.</Step>
          <Step n={3}>Desliza e escolhe <strong>Adicionar ao ecrã principal</strong>.</Step>
          <Step n={4}>Confirma em <strong>Adicionar</strong>. O ícone aparece no ecrã principal.</Step>
        </ol>
      )}

      {platform === "android" && (!promptReady || dismissed) && (
        <ol className="space-y-2 text-sm">
          <Step n={1}>No Chrome, toca no menu <strong>⋮</strong> no canto superior direito.</Step>
          <Step n={2}>Escolhe <strong>Instalar aplicação</strong> (ou <strong>Adicionar ao ecrã principal</strong>).</Step>
          <Step n={3}>Confirma em <strong>Instalar</strong>.</Step>
        </ol>
      )}

      {platform === "desktop" && (!promptReady || dismissed) && (
        <ol className="space-y-2 text-sm">
          <Step n={1}>No Chrome ou no Edge, procura o ícone de instalar <strong>⊕</strong> no fim da barra de endereço.</Step>
          <Step n={2}>Ou abre o menu <strong>⋮</strong> → <strong>Transmitir, guardar e partilhar</strong> → <strong>Instalar página como app</strong>.</Step>
          <Step n={3}>No Safari do Mac: menu <strong>Ficheiro</strong> → <strong>Adicionar à Dock</strong>.</Step>
        </ol>
      )}
    </section>
  );
}
