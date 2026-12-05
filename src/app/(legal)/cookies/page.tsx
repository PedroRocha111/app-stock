import type { Metadata } from "next";
import { DraftNotice } from "@/components/legal-draft";
import { TERMS_VERSION } from "@/lib/account";

export const metadata: Metadata = { title: "Política de Cookies" };

export default function CookiesPage() {
  return (
    <>
      <h1>Política de Cookies</h1>
      <p className="meta">Versão {TERMS_VERSION}</p>
      <DraftNotice />

      <h2>Usamos só cookies essenciais</h2>
      <p>
        O Stock Builder usa apenas os cookies estritamente necessários para manter a tua sessão iniciada. Não usamos
        cookies de publicidade, de estatística nem de redes sociais, e não há serviços de terceiros a seguir-te.
      </p>
      <p>
        Por serem indispensáveis ao serviço que pediste, estes cookies não precisam do teu consentimento (Lei n.º
        41/2004, art. 5.º, e diretiva ePrivacy). Por isso a app não mostra um aviso de cookies.
      </p>

      <h2>Lista de cookies</h2>
      <table>
        <thead>
          <tr><th>Nome</th><th>Para quê</th><th>Duração</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><code>sb-…-auth-token</code></td>
            <td>Guarda a sessão de forma segura para não teres de entrar em cada página.</td>
            <td>Até terminares a sessão (renovado automaticamente)</td>
          </tr>
        </tbody>
      </table>

      <h2>Como apagar</h2>
      <p>
        Ao carregares em &quot;Terminar sessão&quot; no Perfil, o cookie é apagado. Também podes apagá-lo nas
        definições do teu navegador; depois disso tens de entrar outra vez.
      </p>
      <p>Se um dia adicionarmos outros cookies, esta página é atualizada e pedimos o teu consentimento antes.</p>
    </>
  );
}
