import type { Metadata } from "next";
import Link from "next/link";
import { DraftNotice } from "@/components/legal-draft";
import { TERMS_VERSION } from "@/lib/account";

export const metadata: Metadata = { title: "Política de Privacidade" };

export default function PrivacyPage() {
  return (
    <>
      <h1>Política de Privacidade</h1>
      <p className="meta">Versão {TERMS_VERSION}</p>
      <DraftNotice />

      <h2>1. Quem é responsável pelos teus dados</h2>
      <p>
        O responsável pelo tratamento dos dados é [nome completo ou nome da empresa], [NIF], com contacto em [email de
        contacto]. Para qualquer questão sobre os teus dados, escreve para esse email.
      </p>

      <h2>2. Que dados recolhemos</h2>
      <p>Recolhemos apenas o necessário para a app funcionar:</p>
      <ul>
        <li><strong>Conta:</strong> email e palavra-passe (guardada cifrada; ninguém a consegue ler).</li>
        <li><strong>Perfil:</strong> nome e tipo de conta. Se fores um negócio, o nome do negócio e, se quiseres, um telefone.</li>
        <li><strong>O teu stock:</strong> artigos, marcas, modelos, preços, vendas, notas e as fotos que carregares.</li>
        <li><strong>Dados técnicos:</strong> registos de acesso guardados pelos nossos fornecedores por motivos de segurança (endereço IP, data e hora).</li>
      </ul>
      <p>
        Não pedimos NIF, morada, data de nascimento nem dados de pagamento. As fotos são limpas antes de serem guardadas:
        a localização GPS e outros dados escondidos são apagados.
      </p>

      <h2>3. Para que usamos os dados e com que fundamento</h2>
      <table>
        <thead>
          <tr><th>Finalidade</th><th>Fundamento (RGPD)</th></tr>
        </thead>
        <tbody>
          <tr><td>Criar e manter a tua conta, guardar o teu stock e calcular os teus lucros</td><td>Execução do contrato (art. 6.º, n.º 1, al. b)</td></tr>
          <tr><td>Segurança da app e prevenção de abusos</td><td>Interesse legítimo (art. 6.º, n.º 1, al. f)</td></tr>
          <tr><td>Contacto para o plano Empresa (consultoria e soluções à medida), se o escolheres</td><td>Diligências pré-contratuais a teu pedido (art. 6.º, n.º 1, al. b)</td></tr>
        </tbody>
      </table>
      <p>Não vendemos dados, não fazemos publicidade e não usamos ferramentas de rastreamento ou analytics.</p>

      <h2>4. Quem nos ajuda a tratar os dados</h2>
      <ul>
        <li><strong>Supabase</strong>: base de dados, login e armazenamento de fotos. Região: [confirmar a região do projeto, idealmente na UE].</li>
        <li><strong>Vercel</strong>: alojamento da app. Pode tratar dados técnicos nos EUA, ao abrigo do EU-US Data Privacy Framework e de cláusulas contratuais-tipo.</li>
      </ul>

      <h2>5. Durante quanto tempo guardamos os dados</h2>
      <p>
        Enquanto tiveres conta. Se apagares a conta, os teus dados e fotos são apagados de imediato. As cópias de
        segurança dos fornecedores são eliminadas nos ciclos normais deles (normalmente até 30 dias).
      </p>

      <h2>6. Os teus direitos</h2>
      <ul>
        <li><strong>Acesso e portabilidade:</strong> exporta todo o teu stock para Excel a qualquer momento.</li>
        <li><strong>Retificação:</strong> muda os teus dados no <Link href="/perfil" className="underline">Perfil</Link>.</li>
        <li><strong>Apagamento:</strong> apaga a conta no Perfil, em &quot;Apagar conta&quot;.</li>
        <li><strong>Oposição e limitação:</strong> pede por email.</li>
      </ul>
      <p>
        Se achares que os teus dados não estão a ser bem tratados, podes apresentar queixa à Comissão Nacional de
        Proteção de Dados (CNPD), em www.cnpd.pt.
      </p>

      <h2>7. Segurança</h2>
      <p>
        Cada conta só consegue ver os seus próprios dados (regras de acesso na base de dados), todas as ligações usam
        HTTPS e as fotos ficam num armazenamento privado.
      </p>

      <h2>8. Alterações</h2>
      <p>Se esta política mudar de forma importante, avisamos na app e pedimos de novo a tua aceitação.</p>
    </>
  );
}
