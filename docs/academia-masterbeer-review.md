# Academia e MasterBeer — conclusão visual

Revisão de 5 de novembro de 2026. Alterações locais, sem publicação, migração ou dependências novas.

## Identidade

As duas páginas passam a usar a base clara, os botões e a navegação da MasterFork. A linguagem de títulos do site foi alinhada em sans, conservando o lettering da marca. O arco da entrada foi substituído por um enquadramento reto. O Oxalá mantém os seus arcos, serif itálica e ambiente de restaurante; esta revisão altera apenas a MasterFork.

Academia: fotografia documental, três áreas de formação, acesso ao formulário com área pré-selecionada e conteúdo de um workshop real. Sem datas, certificações ou resultados novos. O formulário mantém `nome`, `email`, `formacao` e a API existente, com erros junto dos campos, erro de envio recuperável e confirmação apenas após resposta de sucesso.

MasterBeer: painel âmbar, tipografia forte, montra de rótulos, filtros por categoria/preço/pesquisa e carrinho compacto. Os controlos de quantidade têm nomes acessíveis e o resumo móvel desaparece quando o carrinho ou o rodapé estão visíveis. Os nove IDs, preços e estrutura do parâmetro `items` para `/orders` foram preservados.

## Imagens e conteúdo

Academia usa as fotografias oficiais já recolhidas; [fontes](hero-image.md). Na MasterBeer, quatro fotografias foram recolhidas no [catálogo oficial](https://masterfork.pt/loja/) e convertidas para WebP sem alterações criativas:

| Ficheiro em `apps/frontend/public/images/masterbeer/` | Origem |
| --- | --- |
| `ipa.webp` | https://masterfork.pt/wp-content/uploads/2025/01/ipa-3-768x768.png |
| `loira.webp` | https://masterfork.pt/wp-content/uploads/2025/01/loira-3-768x768.png |
| `preta.webp` | https://masterfork.pt/wp-content/uploads/2025/01/preta-3-768x768.png |
| `ruiva.webp` | https://masterfork.pt/wp-content/uploads/2025/01/euiva-3-768x768.png |

Cada WebP tem aproximadamente 26–28 KB. Os restantes produtos mantêm os recursos fornecidos no repositório: as variantes consultadas no site oficial devolveram HTTP 429. Não foram geradas imagens novas.

Os preços da loja oficial usam apresentações comerciais e valores diferentes dos existentes neste projeto. Esta revisão conserva o catálogo do projeto; unidades, packs, disponibilidade e preços precisam de validação comercial antes de publicar.

## Validação

- Build de produção e verificação de tipos numa cópia isolada, sem interromper o preview do utilizador.
- Lint dos componentes e catálogo executado diretamente na aplicação. O lint automático da cópia temporária encontrava uma versão de ESLint incompatível; a compilação isolada foi feita com `--no-lint`, depois do lint direto passar.
- Chrome nas duas páginas em 320, 390, 768 e 1440 px; verificação adicional da entrada, serviços e contactos em 320, 390 e 1440 px.
- axe WCAG A/AA e 2.1 AA nas duas páginas em desktop, após corrigir o contraste das etiquetas de produto. Não equivale a uma auditoria manual completa.
- Formulário: pré-seleção, foco, validação, erro de envio com dados preservados e sucesso. Respostas da API simuladas; nenhuma inscrição real foi enviada.
- Loja: pesquisa, categorias, intervalo de preços, estado vazio/limpeza, quantidades, total, foco no carrinho e passagem dos produtos para a encomenda. Nenhuma encomenda foi enviada.

Evidências: `docs/review/masterfork-pages-validation.json` e capturas `masterfork-training-new-*` e `masterfork-shop-new-*`.

Capturas: [Academia desktop](review/masterfork-training-new-1440.png), [Academia móvel](review/masterfork-training-new-390.png), [MasterBeer desktop](review/masterfork-shop-new-1440.png), [MasterBeer móvel](review/masterfork-shop-new-390.png) e [entrada com tipografia alinhada](review/masterfork-home-type-1440.png).

## Abrir

- Academia: http://localhost:3101/training
- MasterBeer: http://localhost:3101/shop

Se o preview não estiver aberto: `npm --prefix apps/frontend run dev -- --port 3101` na raiz do repositório.
