# MasterFork — revisão da apresentação, 6 de novembro de 2026

A versão anterior com superfícies cinzentas e cartões arredondados foi substituída por uma apresentação de marca em preto, branco mineral e laranja. Entrada tipográfica com logótipo original, acessos a serviços na base, colunas abertas com ícones SVG e fotografia real de formação. A imagem original MasterBeer substitui a montagem de garrafas inclinadas. Academia, loja, serviços, contactos e footer acompanham a mesma linguagem.

Mantidos Next.js, React, integrações API, autenticação, catálogo, preços, carrinho, quantidades editáveis, filtros e formulários. Sem dependências novas ou publicação. Portfolio e Oxalá sem alterações nesta revisão.

Validação: lint aprovado; build de produção aprovado numa cópia isolada. Cinco páginas (início, soluções, contactos, Academia, MasterBeer), quatro larguras (320, 390, 768, 1440 px), HTTP 200 e sem scroll horizontal. Axe WCAG A/AA sem violações automáticas nas páginas desktop e na seleção da Academia aberta. Capturas desktop/mobile disponíveis em `docs/review/brand-*.png`; resultados em `docs/review/brand-validation.json`.

Testados seleção por teclado, tratamento de erro e sucesso do formulário com API simulada, quantidades e totais, passagem à encomenda, filtros e ordenação, reposição e foco. Não foi enviada qualquer inscrição ou encomenda real. Movimento reduzido desativa a entrada do título.

Referências já consultadas: Dennis Snellenberg (hierarquia e ritmo), Manus (clareza), Componentry/Aceternity (movimento contido) e Morphicons (transições). O Refero tinha apresentado timeout na revisão anterior. Recursos visuais da marca existentes no repositório, sem geração de imagens. A nitidez do logótipo original é limitada pelo ficheiro fornecido. Browserslist emite avisos de atualização, sem impedir a compilação.

Abrir: http://localhost:3101/ · /services · /training · /shop · /contacts.