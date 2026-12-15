# QG: mapa do projeto

Web app mobile-first em HTML/CSS/JS puro (módulos ES), sem build. Publicação: GitHub Pages.

| Quero mudar | Arquivo |
|---|---|
| Estrutura da página e menu | `index.html` |
| Cores, fonte, layout | `css/base.css` |
| Cartões, botões | `css/componentes.css` |
| Navegação e telas provisórias | `js/app.js` |
| Salvar e ler no aparelho | `js/dados/store.js` |
| Formato dos dados e regras | `js/dados/modelo.js` |
| Exportar e importar | `js/dados/backup.js` |

Próximos passos: `js/telas/` (cadastro, itens, metas, tarefas, dashboard) e `js/ia/` (gemini, precos).

## Regras
- Dinheiro em centavos (inteiro). Datas em `AAAA-MM-DD`.
- Item comprado gera um gasto; desfazer a compra remove esse gasto.
- Chave de IA e backups com dados pessoais nunca vão para o repositório.
