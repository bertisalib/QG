import { novoId, hoje } from '../dados/modelo.js';
import * as ui from './ui.js';

function cartaoMeta(dados, m) {
  const gasto = dados.gastos.filter(g => g.projetoId === m.projetoId).reduce((s, g) => s + g.valor, 0);
  const tarefas = dados.tarefas.filter(t => t.metaId === m.id);
  const feitas = tarefas.filter(t => t.feita).length;
  const atrasada = m.prazo && m.prazo < hoje() && !(tarefas.length && feitas === tarefas.length);
  return ui.cartao(m.titulo,
    ui.texto(ui.nomeProjeto(dados, m.projetoId)),
    m.prazo && ui.texto(`Prazo: ${ui.dataBR(m.prazo)}${atrasada ? ' (atrasada)' : ''}`, atrasada ? 'alerta' : 'suave'),
    m.orcamento > 0 && ui.texto(`Gasto no projeto: ${ui.brl(gasto)} de ${ui.brl(m.orcamento)}${gasto > m.orcamento ? ' (estourado)' : ''}`, gasto > m.orcamento ? 'alerta' : 'suave'),
    ui.texto(`Tarefas: ${feitas} de ${tarefas.length}`),
    ui.botao('Excluir', () => {
      if (!confirm(`Excluir a meta "${m.titulo}"? As tarefas continuam.`)) return;
      ui.alterar(d => {
        d.metas = d.metas.filter(x => x.id !== m.id);
        d.tarefas.forEach(t => { if (t.metaId === m.id) t.metaId = null; });
      });
    }, 'mini perigo'));
}

export function metas(dados) {
  const form = ui.formulario([
    ui.escolha('Projeto', 'projetoId', ui.opcoesProjeto(dados)),
    ui.campo('Meta', 'titulo', { required: true, maxlength: 120 }),
    ui.campo('Prazo', 'prazo', { type: 'date' }),
    ui.campo('Orçamento do projeto (R$)', 'orcamento', { inputmode: 'decimal' })
  ], 'Criar meta', v => ui.alterar(d => d.metas.push({
    id: novoId(), projetoId: v.projetoId, titulo: v.titulo,
    prazo: v.prazo || null, orcamento: v.orcamento ? ui.centavos(v.orcamento) : 0
  })));
  return [ui.cartao('Nova meta', form), ...dados.metas.map(m => cartaoMeta(dados, m))];
}
