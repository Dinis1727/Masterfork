# Revisão das identidades — 5 novembro 2026

MasterFork: entrada modular com logótipo original, navegação e contactos institucionais, grelhas de serviços, novas superfícies na Academia, MasterBeer e contactos. Oxalá: entrada fotográfica centrada, navegação com marca central, tipografia clássica, ementa de mesa e carta de vinhos em linhas. Portfolio sem alterações nesta revisão.

Validação: lint e build dos dois projetos aprovados. MasterFork compilada numa cópia isolada para preservar o servidor de desenvolvimento. Páginas principais verificadas em Chrome headless a 320, 390, 768 e 1440 px. Sem scroll horizontal ou violações axe WCAG A/AA nas páginas auditadas. Capturas desktop e móvel inspecionadas.

Interações aprovadas: seleção acessível e teclado da Academia; erro/repetição/reset do formulário com API simulada; quantidades e sincronização produto/carrinho, totais e passagem à encomenda; filtros de estilo/preço, ordenação e reposição da loja; idiomas PT/EN/FR/ES; pesquisa, filtros e detalhes dos 12 vinhos disponíveis; navegação por categorias dos 60 pratos recebidos do Sanity; Escape e reposição de foco; movimento reduzido. Nenhum pedido real de inscrição ou encomenda enviado.

Limitações: as fotografias existentes do Oxalá têm baixa resolução; novas fotografias originais melhorariam a nitidez. Refero apresentou timeout; restantes referências consultadas. Os dados Browserslist geram avisos de atualização, sem impedir o build. Não foram instaladas dependências. Não foi feita publicação.

Previews: MasterFork http://localhost:3101/ · Academia /training · MasterBeer /shop. Oxalá http://localhost:3102/ · /ementa · /vinhos.