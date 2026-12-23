# Revisão orientada ao setor — MasterFork

6 novembro 2026. Análise: [referências de catering, formação e cerveja artesanal](sector-design-research.md). Direção atual: [DESIGN.md](../DESIGN.md).

A página foi reconstruída: entrada com fotografia publicada no site oficial, três percursos por intenção, serviços em acordeão nativo acessível, Academia com imagem real de workshop e seleção de cervejas com rótulos, descrições e preços existentes. Foram retiradas as setas decorativas do cabeçalho, footer e páginas de apresentação, formação e loja. Base clara com azul profundo, laranja apenas na marca. Os rótulos mantêm as suas cores próprias.

Não foram adicionados serviços de catering, prémios, testemunhos, clientes, calendários ou resultados à MasterFork. O catering foi uma referência de apresentação, não uma nova oferta. Sem dependências novas ou migração. Portfolio e Oxalá sem alterações nesta revisão; sem publicação ou commits.

Validação: lint e build de produção aprovados. Build numa cópia isolada, para preservar o preview. Início, serviços, contactos, Academia e MasterBeer verificados em 320, 390, 768 e 1440 px; sem overflow horizontal e HTTP 200. Axe WCAG A/AA sem violações nas cinco páginas desktop auditadas. Menus de seleção e filtros abertos também auditados sem violações. Capturas desktop/mobile em `docs/review/brand-*.png`; resultados em `docs/review/brand-validation.json`.

Interações: acordeão com Enter/Espaço e expansão exclusiva; seleção por teclado e foco; formulário da Academia com erro, repetição, sucesso e reset numa API simulada; filtros por estilo/preço, ordenação e reposição; quantidades digitadas e sincronizadas entre produto e carrinho; totais e passagem à encomenda; movimento reduzido. Não foram enviados pedidos reais de inscrição ou encomenda.

A fotografia da entrada foi obtida do site oficial MasterFork, otimizada para WebP de 1536 px/cerca de 96 KB e documentada em [fontes da imagem](hero-image.md). É ilustrativa, sem alegar que representa um cliente, equipa ou local da MasterFork. Os sites de referência não forneceram imagens para o produto.

Limitações de pesquisa: alguns sites de cerveja exigem confirmação de idade; nesses casos a análise é parcial e complementada por estudos publicados por designers/agências. Dois Corvos não resolveu o domínio consultado. Ver a análise completa. Os avisos de dados Browserslist desatualizados não impediram o build.

Rever localmente: http://localhost:3101/ · /services · /training · /shop · /contacts.