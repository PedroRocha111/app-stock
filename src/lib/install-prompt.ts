"use client";

/**
 * Guarda o pedido de instalação do navegador (Android, Chrome e Edge no computador).
 * O navegador lança "beforeinstallprompt" logo ao abrir a app, antes de o utilizador
 * chegar ao Perfil, por isso o ouvimos aqui, uma única vez, assim que a app carrega.
 */

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

let deferred: InstallPromptEvent | null = null;
let installed = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); // mostramos o nosso botão em vez do aviso automático
    deferred = e as InstallPromptEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    installed = true;
    notify();
  });
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function canPrompt() {
  return deferred !== null;
}

export function justInstalled() {
  return installed;
}

/** Abre a janela de instalação do navegador. Devolve true se o utilizador aceitou. */
export async function promptInstall() {
  if (!deferred) return false;
  const event = deferred;
  deferred = null;
  notify();
  await event.prompt();
  const { outcome } = await event.userChoice;
  return outcome === "accepted";
}
