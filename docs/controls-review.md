# Formulário, seleção, quantidades, filtros e entrada

Alterações locais de 5 de novembro de 2026, sem publicação ou dependências novas.

- Entrada: composição com `public/masterfork-logo-v3.png`, o logótipo original fornecido no repositório. A fotografia do workshop mantém-se na Academia.
- Academia: formulário com título, campos mais suaves, foco/erro consistentes e seletor próprio. Suporta setas, Home/End, pesquisa por texto, Enter, Escape, Tab, clique e toque. Os valores e o contrato da API continuam iguais.
- MasterBeer: quantidades podem ser escritas no produto e no carrinho; os totais sincronizam imediatamente. Campo vazio confirma zero; números negativos ou fracionários regressam ao último valor válido.
- Loja: botão Filtros abre rótulo e preço, com remoção individual de filtros ativos. Ordenação por seleção, preço crescente/decrescente e nome. O painel fecha com Escape e devolve o foco ao botão.

## Verificação

Build isolado passou, incluindo tipos. Lint executado diretamente na aplicação; nenhum servidor do utilizador foi interrompido. Chrome em 320, 390, 768 e 1440 px nas três rotas, sem overflow, imagens em falta ou erros JavaScript. Auditoria axe A/AA e 2.1 AA sem violações nas páginas desktop, no seletor aberto e no painel dos filtros.

Testados o teclado do seletor, seleção/reset, erro e sucesso do formulário com API simulada; quantidades digitadas, totais, valores inválidos e passagem para encomenda; filtros, ordenação, limpeza individual e seleção em telemóvel. Não foram enviadas inscrições ou encomendas reais.

Evidências: [resultados JSON](review/masterfork-controls-validation.json), [formulário e lista](review/masterfork-combobox-open-final.png), [filtros](review/masterfork-filters-final.png), [entrada desktop](review/masterfork-controls-home-1440.png) e [entrada móvel](review/masterfork-controls-home-390.png).
