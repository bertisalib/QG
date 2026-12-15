# QG: mapa do projeto

Web app mobile-first em HTML/CSS/JS puro (módulos ES), sem build. Publicação: GitHub Pages.

| Quero mudar | Arquivo |
|---|---|
| Estrutura da página e menu | `index.html` |
| Cores, fonte, layout | `css/base.css` |
| Cartões, botões | `css/componentes.css` |
| Navegação e backup na tela | `js/app.js` |
| Peças comuns das telas | `js/telas/ui.js` |
| Resumo | `js/telas/dashboard.js` |
| Cadastro rápido | `js/telas/cadastro.js` |
| Itens, filtros e preços | `js/telas/itens.js` |
| Metas | `js/telas/metas.js` |
| Checklist | `js/telas/tarefas.js` |
| Salvar e ler no aparelho | `js/dados/store.js` |
| Formato dos dados e regras | `js/dados/modelo.js` |
| Exportar e importar | `js/dados/backup.js` |

Próximo passo: `js/ia/` (gemini, precos).

## Regras
- Dinheiro em centavos (inteiro). Datas em `AAAA-MM-DD`.
- Item comprado gera um gasto; desfazer a compra remove esse gasto.
- Chave de IA e backups com dados pessoais nunca vão para o repositório.
