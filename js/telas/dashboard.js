import { hoje, atrasada } from '../dados/modelo.js';
import * as ui from './ui.js';

const soma = lista => lista.reduce((s, x) => s + x, 0);
const linha = (a, b) => ui.el('div', { class: 'par' }, ui.el('span', {}, a), ui.el('strong', {}, b));

export function dashboard(dados) {
  const mes = hoje().slice(0, 7);
  const falta = dados.itens.filter(i => i.status === 'desejado');
  const prazos = [
    ...dados.tarefas.filter(t => !t.feita && t.prazo).map(t => ({ nome: t.titulo, prazo: t.prazo, tarde: atrasada(t) })),
    ...dados.metas.filter(m => m.prazo).map(m => ({ nome: `Meta: ${m.titulo}`, prazo: m.prazo, tarde: m.prazo < hoje() }))
  ].sort((a, b) => a.prazo.localeCompare(b.prazo)).slice(0, 5);
  const gastos = [...dados.gastos].sort((a, b) => b.data.localeCompare(a.data)).slice(0, 10);

  return [
    ui.cartao('Resumo',
      linha('Gasto neste mês', ui.brl(soma(dados.gastos.filter(g => g.data.startsWith(mes)).map(g => g.valor)))),
      linha('Total gasto', ui.brl(soma(dados.gastos.map(g => g.valor)))),
      linha(`Falta comprar (${falta.length})`, ui.brl(soma(falta.map(i => i.precoPrevisto * i.qtd))))),
    ui.cartao('Por projeto', ...dados.projetos.map(p =>
      linha(p.nome, ui.brl(soma(dados.gastos.filter(g => g.projetoId === p.id).map(g => g.valor)))))),
    ui.cartao('Próximos prazos', ...(prazos.length
      ? prazos.map(p => ui.texto(`${ui.dataBR(p.prazo)} · ${p.nome}${p.tarde ? ' (atrasado)' : ''}`, p.tarde ? 'alerta' : 'suave'))
      : [ui.texto('Nada com prazo.')])),
    ui.cartao('Últimos gastos', ...(gastos.length
      ? gastos.map(g => ui.el('div', {},
        linha(g.descricao, ui.brl(g.valor)),
        ui.texto(`${ui.nomeProjeto(dados, g.projetoId)} · ${ui.dataBR(g.data)}`),
        !g.itemId && ui.botao('Excluir', () => ui.excluir('gastos', g.id, g.descricao), 'mini perigo')))
      : [ui.texto('Nenhum gasto ainda.')]))
  ];
}
