import type { Metadata } from "next";
import { DraftNotice } from "@/components/legal-draft";
import { TERMS_VERSION } from "@/lib/account";

export const metadata: Metadata = { title: "Termos de Utilização" };

export default function TermsPage() {
  return (
    <>
      <h1>Termos de Utilização</h1>
      <p className="meta">Versão {TERMS_VERSION}</p>
      <DraftNotice />

      <h2>1. O serviço</h2>
      <p>
        O Stock Builder é uma app para registar artigos comprados para revenda, as suas vendas e o lucro obtido. É
        disponibilizado por [nome completo ou nome da empresa], [NIF], [email de contacto].
      </p>

      <h2>2. A tua conta</h2>
      <ul>
        <li>Tens de ter pelo menos 16 anos para criar conta.</li>
        <li>És responsável por manter a palavra-passe em segredo. Nunca a pedimos por email, mensagem ou PDF.</li>
        <li>Os dados que colocas são teus. Podes exportá-los ou apagar a conta quando quiseres.</li>
      </ul>

      <h2>3. Tipos de conta</h2>
      <ul>
        <li><strong>Vendedor ocasional</strong> e <strong>Micro negócio</strong>: acesso às funcionalidades da app, nas condições em vigor.</li>
        <li>
          <strong>Empresa · Premium</strong>: inclui consultoria e soluções feitas à medida. O preço, o âmbito e os prazos
          são combinados por escrito, caso a caso, antes de qualquer trabalho.
        </li>
      </ul>

      <h2>4. Utilização aceitável</h2>
      <p>
        Não podes usar a app para atividades ilegais, tentar aceder a dados de outras contas, carregar ficheiros com
        vírus ou conteúdo de terceiros sem autorização, nem sobrecarregar o serviço de propósito.
      </p>

      <h2>5. Cálculos e responsabilidade</h2>
      <p>
        Os lucros, médias e simulações são estimativas feitas a partir dos dados que introduzes. Não são aconselhamento
        fiscal, contabilístico ou financeiro. As tuas obrigações fiscais (por exemplo, declarar rendimentos de vendas
        regulares) continuam a ser tuas.
      </p>
      <p>
        Fazemos o possível para que a app esteja sempre disponível e os dados seguros, mas o serviço é fornecido tal
        como está. Recomendamos que exportes os teus dados com regularidade.
      </p>

      <h2>6. Suspensão e fim</h2>
      <p>
        Podes apagar a tua conta a qualquer momento. Podemos suspender contas que violem estes termos, avisando-te
        sempre que possível.
      </p>

      <h2>7. Lei aplicável</h2>
      <p>
        Estes termos regem-se pela lei portuguesa. Em caso de litígio, podes recorrer a uma entidade de resolução
        alternativa de litígios de consumo (lista em www.consumidor.gov.pt) ou aos tribunais competentes.
      </p>
    </>
  );
}
