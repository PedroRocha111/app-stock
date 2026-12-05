# Segurança do Stock Builder

Este documento explica, ponto a ponto, como a app se protege. Está escrito para quem não é técnico.

## Resumo rápido

| Risco | Estado | Como está protegido |
| --- | --- | --- |
| Escrever `/admin` no endereço | Protegido | Não existe área de administração na app. Sem sessão, qualquer endereço leva ao login; com sessão, dá "página não encontrada". A gestão faz-se só no painel do Supabase, com a tua conta. |
| Mudar o id no endereço (`/items/...`) | Protegido | Cada linha da base de dados tem dono. As regras RLS do Supabase só deixam ver e mudar as linhas da própria conta. Um id de outra pessoa dá "não encontrado". |
| Chave de API no navegador | Protegido | A chave que está no navegador (publishable) é pública por natureza: sozinha não dá acesso a nada, porque as regras RLS decidem o que cada conta pode fazer. A chave secreta (service_role / secret) nunca é usada pela app e nunca deve ser colocada na Vercel nem no código. |
| Alterar preços | Protegido | Os preços são validados no servidor (entre 0 € e 1 000 000 €, com datas razoáveis) e a base de dados recusa valores fora desses limites, mesmo que alguém fale diretamente com ela. Cada pessoa só mexe nos seus próprios preços. |
| Adivinhar a palavra-passe / descobrir código | Protegido | O Supabase limita as tentativas de login. As mensagens de erro não dizem se o email existe. O código está no GitHub, mas não contém nenhum segredo, por isso vê-lo não dá acesso a nada. |
| Scripts escritos pelos utilizadores (XSS) | Protegido | O React mostra sempre o texto como texto, nunca como código. Além disso, a política CSP impede o navegador de carregar scripts de outros sites. A exportação para Excel neutraliza fórmulas perigosas. |
| Ficheiro que não é foto | Protegido | O servidor lê os primeiros bytes do ficheiro para confirmar que é mesmo JPG, PNG ou WebP. O armazenamento só aceita JPG. |
| Programas disfarçados de JPG | Protegido | Cada foto é redesenhada do zero pelo servidor. O que é guardado é uma imagem nova, sem nada do ficheiro original além dos píxeis. |
| ZIP pequeno que fica gigante | Protegido | A app não aceita ZIP nem outros arquivos. |
| Imagem de 20 000 × 20 000 píxeis | Protegido | O servidor recusa imagens com mais de 40 milhões de píxeis antes de as abrir por completo. |
| GPS nas fotos | Protegido | O telemóvel já reduz a foto antes de enviar, e o servidor apaga todos os metadados (GPS, modelo do telemóvel, data) ao redesenhar. |
| SVG com código | Protegido | SVG não é aceite como foto. O único SVG da app é o nosso logótipo. |
| `.env` no GitHub | Protegido | O `.gitignore` impede o envio de ficheiros `.env`. O GitHub tem a deteção de segredos e o bloqueio de envio ligados neste repositório. |
| Consultas à base de dados (SQL injection) | Protegido | A app nunca junta texto para formar SQL: usa a biblioteca do Supabase, que envia os valores separados. As funções da base de dados correm com as permissões de quem chama. |
| Rastreamento / analytics | Sem rastreamento | A app não usa Google Analytics nem nenhum outro serviço de rastreamento. A política CSP bloquearia qualquer um que fosse adicionado por engano. |
| Embeds de terceiros | Bloqueado | Nenhum iframe ou widget externo. Nenhum site pode meter a app dentro de si (proteção contra páginas falsas por cima). |
| PDF ou site falso a pedir o login | Depende de ti | Nenhum código consegue impedir um site falso noutro endereço. Regra simples: só escreves a palavra-passe em `app-stock-tau.vercel.app` (ou no teu domínio, se um dia tiveres). A app nunca pede o login por email nem por PDF. |

## O que mudou nesta versão

1. **Fotos limpas no servidor**: verificação do conteúdo, limite de píxeis, remoção de GPS e metadados, gravação sempre em JPG.
2. **Cabeçalhos de segurança** em todas as páginas: CSP, proibição de iframes, sem câmara, microfone nem localização, HTTPS obrigatório.
3. **Limites na base de dados** (`0004_seguranca.sql`): preços, tamanho dos nomes e notas, datas, tipo de ficheiro no armazenamento.
4. **Validação extra no servidor**: ids, datas e tamanhos verificados antes de chegar à base de dados. Mensagens de erro sem detalhes técnicos.
5. **Escondida dos motores de busca**: o Google não guarda as páginas da app.

## O que podes ligar no Supabase (opcional, recomendado)

- **Authentication → Sign In / Providers → Email**: palavra-passe com mínimo de 8 caracteres.
- **Authentication → Attack Protection**: CAPTCHA, se um dia abrires a app a mais pessoas.
- **Authentication → Sign In / Providers**: desligar "Allow new users to sign up" enquanto fores o único a usar a app.
