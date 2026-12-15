import { novoId, hoje } from '../dados/modelo.js';
import * as ui from './ui.js';

let tipo = 'item';
let projeto = 'carro';
let aviso = '';

export function cadastro(dados) {
  const nomes = { item: 'Item', gasto: 'Gasto', tarefa: 'Tarefa' };
  const abas = ui.el('div', { class: 'abas' }, ...Object.entries(nomes).map(([k, n]) =>
    ui.botao(n, () => { tipo = k; aviso = ''; dispatchEvent(new Event('qg:mudou')); }, k === tipo ? 'aba ativa' : 'aba')));

  const campos = [
    ui.escolha('Projeto', 'projetoId', ui.opcoesProjeto(dados), projeto),
    ui.campo(tipo === 'gasto' ? 'Descrição' : 'Nome', 'nome', { required: true, maxlength: 120 })
  ];
  if (tipo === 'item') campos.push(
    ui.escolha('Tipo', 'tipoItem', [['peca', 'Peça'], ['acessorio', 'Acessório'], ['eletronico', 'Eletrônico'], ['movel', 'Móvel'], ['automacao', 'Automação'], ['outro', 'Outro']]),
    ui.escolha('Prioridade', 'prioridade', [['alta', 'Alta'], ['media', 'Média'], ['baixa', 'Baixa']], 'media'),
    ui.campo('Quantidade', 'qtd', { type: 'number', min: 1, value: 1, required: true }),
    ui.campo('Preço previsto por unidade (R$)', 'valor', { inputmode: 'decimal' }),
    ui.escolha('Situação', 'status', [['desejado', 'Quero comprar'], ['comprado', 'Já comprei']])
  );
  if (tipo === 'gasto') campos.push(
    ui.campo('Valor (R$)', 'valor', { inputmode: 'decimal', required: true }),
    ui.campo('Data', 'data', { type: 'date', value: hoje(), required: true })
  );
  if (tipo === 'tarefa') campos.push(
    ui.escolha('Meta', 'metaId', [['', 'Sem meta'], ...dados.metas.map(m => [m.id, `${m.titulo} (${ui.nomeProjeto(dados, m.projetoId)})`])]),
    ui.campo('Prazo', 'prazo', { type: 'date' })
  );

  const form = ui.formulario(campos, 'Salvar', v => {
    projeto = v.projetoId;
    aviso = `${nomes[tipo]} salvo: ${v.nome}`;
    const ok = ui.alterar(d => {
      const base = { id: novoId(), projetoId: v.projetoId };
      if (tipo === 'item') {
        const preco = v.valor ? ui.centavos(v.valor) : 0;
        const qtd = Math.max(1, parseInt(v.qtd, 10) || 1);
        d.itens.push({ ...base, nome: v.nome, tipo: v.tipoItem, status: v.status, prioridade: v.prioridade, qtd, precoPrevisto: preco, cotacoes: [] });
        // Item já comprado vira gasto na hora.
        if (v.status === 'comprado' && preco) d.gastos.push({ id: novoId(), projetoId: v.projetoId, itemId: base.id, descricao: v.nome, valor: preco * qtd, data: hoje() });
      } else if (tipo === 'gasto') {
        d.gastos.push({ ...base, itemId: null, descricao: v.nome, valor: ui.centavos(v.valor), data: v.data });
      } else {
        const meta = d.metas.find(m => m.id === v.metaId);
        d.tarefas.push({ ...base, projetoId: meta ? meta.projetoId : v.projetoId, metaId: v.metaId || null, titulo: v.nome, prazo: v.prazo || null, feita: false });
      }
    });
    if (!ok) aviso = '';
  });

  return [abas, aviso && ui.texto(aviso, 'ok'), ui.cartao(`Novo ${nomes[tipo].toLowerCase()}`, form)];
}
