import { comprar, desfazerCompra, hoje } from '../dados/modelo.js';
import * as ui from './ui.js';

const filtro = { projeto: '', categoria: '', status: 'desejado' };
const redesenhar = () => dispatchEvent(new Event('qg:mudou'));

function filtros(dados) {
  const um = (rotulo, chave, opcoes) => {
    const c = ui.escolha(rotulo, chave, opcoes, filtro[chave]);
    c.querySelector('select').onchange = e => { filtro[chave] = e.target.value; redesenhar(); };
    return c;
  };
  return ui.el('div', { class: 'filtros' },
    um('Projeto', 'projeto', [['', 'Todos'], ...ui.opcoesProjeto(dados)]),
    um('Categoria', 'categoria', [['', 'Todas'], ['veiculo', 'Veículos'], ['casa', 'Casa'], ['geral', 'Geral']]),
    um('Situação', 'status', [['', 'Todas'], ['desejado', 'Falta comprar'], ['comprado', 'Comprados']]));
}

function marcarComprado(item) {
  const sugestao = (item.precoPrevisto * item.qtd / 100).toFixed(2).replace('.', ',');
  const valor = prompt(`Quanto você pagou no total por "${item.nome}"?`, sugestao);
  if (valor !== null) ui.alterar(d => comprar(d, item.id, ui.centavos(valor)));
}

function cotar(item) {
  const loja = prompt('Nome da loja:');
  if (!loja) return;
  const preco = prompt('Preço por unidade (R$):');
  if (preco === null) return;
  const url = (prompt('Link (opcional):') || '').trim();
  ui.alterar(d => {
    if (url && !/^https?:\/\//i.test(url)) throw new Error('O link precisa começar com http:// ou https://');
    d.itens.find(i => i.id === item.id).cotacoes.push({ loja, preco: ui.centavos(preco), url, data: hoje() });
  });
}

function cartaoItem(dados, item) {
  const busca = encodeURIComponent(item.nome);
  const link = (rotulo, href) => ui.el('a', { href, target: '_blank', rel: 'noopener noreferrer', class: 'link' }, rotulo);
  const comprado = item.status === 'comprado';
  return ui.cartao(item.nome,
    ui.texto(`${ui.nomeProjeto(dados, item.projetoId)} · ${item.qtd} un. · prioridade ${item.prioridade === 'media' ? 'média' : item.prioridade}`),
    ui.texto(comprado ? 'Comprado' : `Previsto: ${ui.brl(item.precoPrevisto * item.qtd)}`),
    ...[...item.cotacoes].sort((a, b) => a.preco - b.preco).map(c => ui.el('p', {},
      `${c.loja}: ${ui.brl(c.preco)} `, /^https?:\/\//i.test(c.url) && link('abrir', c.url))),
    !comprado && ui.el('div', { class: 'linha' },
      link('Google Shopping', `https://www.google.com/search?tbm=shop&q=${busca}`),
      link('Mercado Livre', `https://lista.mercadolivre.com.br/${busca}`)),
    ui.el('div', { class: 'linha' },
      !comprado && ui.botao('Salvar preço', () => cotar(item), 'mini'),
      comprado
        ? ui.botao('Desfazer compra', () => confirm('Desfazer a compra e apagar o gasto dela?') && ui.alterar(d => desfazerCompra(d, item.id)), 'mini')
        : ui.botao('Comprei', () => marcarComprado(item), 'mini'),
      // O gasto de um item excluído continua no histórico.
      ui.botao('Excluir', () => ui.excluir('itens', item.id, item.nome), 'mini perigo')));
}

export function itens(dados) {
  const categoria = id => dados.projetos.find(p => p.id === id)?.categoria;
  const ordem = { alta: 0, media: 1, baixa: 2 };
  const lista = dados.itens
    .filter(i => (!filtro.projeto || i.projetoId === filtro.projeto)
      && (!filtro.categoria || categoria(i.projetoId) === filtro.categoria)
      && (!filtro.status || i.status === filtro.status))
    .sort((a, b) => ordem[a.prioridade] - ordem[b.prioridade]);
  return [filtros(dados), ...(lista.length ? lista.map(i => cartaoItem(dados, i)) : [ui.texto('Nenhum item aqui. Use "Cadastrar" para adicionar.')])];
}
