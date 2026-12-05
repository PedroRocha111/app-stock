"use client";

export function strength(pw: string) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return Math.min(score, 4);
}

const LABELS = ["Muito fraca", "Fraca", "Razoável", "Boa", "Forte"];
const COLORS = ["bg-red-500", "bg-red-500", "bg-amber-500", "bg-emerald-500", "bg-emerald-600"];

export function PasswordStrength({ password }: { password: string }) {
  if (!password) return null;
  const s = strength(password);
  return (
    <div aria-live="polite">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full ${i < s ? COLORS[s] : "bg-zinc-200 dark:bg-zinc-700"}`} />
        ))}
      </div>
      <p className="mt-1 text-xs text-zinc-500">
        {LABELS[s]}
        {s < 3 && " · usa 12+ caracteres, maiúsculas, números ou símbolos"}
      </p>
    </div>
  );
}
