import { atrasada } from '../dados/modelo.js';
import * as ui from './ui.js';

function linha(dados, t) {
  const caixa = ui.el('input', { type: 'checkbox', checked: t.feita });
  caixa.onchange = () => ui.alterar(d => { d.tarefas.find(x => x.id === t.id).feita = caixa.checked; });
  const meta = dados.metas.find(m => m.id === t.metaId);
  const detalhe = [ui.nomeProjeto(dados, t.projetoId), meta?.titulo, t.prazo && ui.dataBR(t.prazo), atrasada(t) && 'atrasada'].filter(Boolean).join(' · ');
  return ui.el('div', { class: 'cartao tarefa' },
    ui.el('label', {}, caixa, ui.el('span', { class: t.feita ? 'feita' : '' }, t.titulo)),
    ui.texto(detalhe, atrasada(t) ? 'alerta' : 'suave'),
    ui.botao('Excluir', () => ui.excluir('tarefas', t.id, t.titulo), 'mini perigo'));
}

export function tarefas(dados) {
  const lista = [...dados.tarefas].sort((a, b) => a.feita - b.feita || (a.prazo || '9999').localeCompare(b.prazo || '9999'));
  return lista.length ? lista.map(t => linha(dados, t)) : [ui.texto('Nenhuma tarefa. Use "Cadastrar" para adicionar.')];
}
