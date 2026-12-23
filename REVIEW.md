# Revisão atual — referências do setor

A versão atual é a apresentação clara com fotografia, percursos por intenção e serviços em acordeão. A [análise das referências](docs/sector-design-research.md) explica os critérios e limitações; a [revisão da implementação](docs/hospitality-review.md) reúne alterações, validação e instruções para abrir. As secções abaixo registam versões anteriores.

# Revisão atual — 6 de novembro de 2026

A nova apresentação em preto, branco mineral e laranja está documentada na [revisão da marca](docs/brand-review.md), com capturas e resultados dos checks. Abaixo fica o histórico das revisões anteriores.

# Revisão de design — 5 de novembro de 2026

## Resultado

Os ajustes mais recentes do formulário, seleção, quantidades, filtros e imagem da entrada estão em [revisão dos controlos](docs/controls-review.md).

A conclusão da Academia e da MasterBeer, incluindo a separação visual em relação ao Oxalá, está em [revisão das duas páginas](docs/academia-masterbeer-review.md). As capturas e verificações dessa revisão estão identificadas nesse documento.

Nova entrada editorial em marfim, castanho e âmbar; soluções organizadas em quatro percursos; academia com imagem e acesso direto; MasterBeer com imagens dos produtos existentes. Serviços e contactos foram redesenhados. Cabeçalho, rodapé, loja, formulários e restantes páginas partilham uma linguagem mais consistente.

Foram preservados os URLs, contactos, catálogo, carrinho, passagem dos produtos para `/orders`, autenticação e integrações API. A sessão de dezembro de 2025 deixou de ser anunciada como próxima. O conteúdo de apresentação continua visível sem JavaScript; movimento reduzido, foco e menu com Escape foram cuidados. O Portfolio foi usado como contexto e ficou sem alterações.

Sem migração, dependências novas de interface, alterações nos backends, commits ou publicação. As dependências foram instaladas para executar as aplicações; o lockfile original foi preservado. Chrome/Playwright/axe foram usados apenas como ferramentas locais de revisão, fora do projeto.

## Abrir localmente

Na raiz deste repositório:

```powershell
npm --prefix apps/frontend run dev -- --port 3101
```

Abrir http://localhost:3101. Para rever produção: `npm --prefix apps/frontend run build`, depois `npm --prefix apps/frontend run start -- --port 3101`. Parar o servidor de desenvolvimento antes do build, porque o Next 14 usa a mesma pasta `.next`.

O frontend de apresentação e o carrinho funcionam sem iniciar a API. Para autenticação e envio de encomendas ou inscrições, é necessária a API configurada em `apps/frontend/lib/api.js` (por omissão `http://localhost:3001`). Esses envios não foram efetuados nos testes.

## Validação

- Build de produção com lint e verificação integrados.
- Chrome em 320, 390, 768 e 1440 px nas nove rotas públicas existentes, incluindo as entradas de conta e encomenda; sem overflow horizontal da página nem erros JavaScript.
- Auditoria automática WCAG A/AA e 2.1 AA com axe nas nove rotas em desktop, sem violações detetadas depois das correções. Esta verificação não equivale a uma auditoria manual completa.
- Carrinho → formulário com o produto escolhido; pesquisa e estado vazio; menu móvel, Escape e reposição do foco; movimento reduzido; conteúdo de apresentação sem JavaScript.
- Evidências em `docs/review/`: resultados JSON e capturas de desktop/telemóvel.

Capturas: [entrada desktop](docs/review/masterfork-home-1440.png), [entrada móvel](docs/review/masterfork-home-390.png), [serviços](docs/review/masterfork-services-1440.png) e [loja](docs/review/masterfork-shop-1440.png).

## Referências e limites

[Dennis Snellenberg](https://www.dennissnellenberg.com/) informou a escala e o ritmo; [Refero](https://styles.refero.design/) a definição do sistema; [Componentry](https://componentry.dev/docs) e [Aceternity](https://ui.aceternity.com/) o uso contido de movimento; [Morphicons](https://www.morphicons.com/) a transformação menu/fechar. [Manus](https://manus.im/) foi consultado, sem adotar a sua linguagem de produto. Todas responderam à consulta; Componentry redirecionou de `.fun` para `.dev`. A análise das referências usou a representação acessível das páginas, sem validar todas as suas animações. Não se importaram bibliotecas desses sites.

A entrada usa uma composição do logótipo original. A Academia usa fotografias da reportagem oficial do workshop “Comer sem Culpa”; [origem das fotografias](docs/hero-image.md). A imagem gerada foi retirada. As outras imagens foram reutilizadas do repositório, com quatro produtos atualizados a partir do catálogo oficial na revisão da MasterBeer. Os preços, horários e textos operacionais existentes devem ser confirmados antes de publicar; não foi criado um calendário de formação. A área autenticada não foi testada com credenciais, nem se enviaram encomendas/inscrições reais.

O instalador reportou 22 alertas no conjunto de dependências existente (6 moderados, 15 altos, 1 crítico). A atualização dessas dependências exige revisão própria antes da publicação e não foi misturada com o redesign. O Next 14 também recomenda `sharp` para otimização em produção; a aplicação foi validada com o mecanismo de imagens já disponível. Permanecem avisos não bloqueantes de dados Browserslist desatualizados.
