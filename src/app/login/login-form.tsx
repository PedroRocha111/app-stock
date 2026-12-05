"use client";

import { useActionState, useState } from "react";
import { authenticate } from "./actions";

export function LoginForm() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [state, action, pending] = useActionState(authenticate, undefined);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="mode" value={mode} />
      <label className="field">
        <span>Email</span>
        <input name="email" type="email" autoComplete="email" required className="input" />
      </label>
      <label className="field">
        <span>Palavra-passe</span>
        <input
          name="password"
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          required
          className="input"
        />
      </label>
      {state?.error && <p className="alert-error">{state.error}</p>}
      {state?.message && <p className="alert-ok">{state.message}</p>}
      <button className="btn-primary w-full" disabled={pending}>
        {pending ? "Aguarda…" : mode === "login" ? "Entrar" : "Criar conta"}
      </button>
      <button
        type="button"
        className="w-full text-sm text-zinc-500 underline"
        onClick={() => setMode(mode === "login" ? "signup" : "login")}
      >
        {mode === "login" ? "Ainda não tens conta? Criar conta" : "Já tens conta? Entrar"}
      </button>
    </form>
  );
}
