export const VERSAO = 1;
const LISTAS = ['projetos', 'itens', 'gastos', 'metas', 'tarefas'];

export function hoje(d = new Date()) {
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export function dadosIniciais() {
  return {
    versao: VERSAO,
    projetos: [
      { id: 'carro', nome: 'Carro', categoria: 'veiculo' },
      { id: 'caminhonete', nome: 'Caminhonete', categoria: 'veiculo' },
      { id: 'casa', nome: 'Casa', categoria: 'casa' },
      { id: 'geral', nome: 'Geral', categoria: 'geral' }
    ],
    itens: [], gastos: [], metas: [], tarefas: []
  };
}

const centavos = v => Number.isInteger(v) && v >= 0;

// Lança erro se o conteúdo não for um backup válido do QG.
export function validar(d) {
  const falha = m => { throw new Error(m); };
  if (!d || d.versao !== VERSAO) falha('Arquivo não é um backup do QG (versão 1).');
  for (const nome of LISTAS) {
    if (!Array.isArray(d[nome])) falha(`Falta a lista "${nome}".`);
    if (d[nome].some(x => !x || typeof x.id !== 'string')) falha(`Registro sem id em "${nome}".`);
  }
  const projetos = new Set(d.projetos.map(p => p.id));
  for (const nome of LISTAS.slice(1)) {
    if (d[nome].some(x => !projetos.has(x.projetoId))) falha(`Projeto inexistente em "${nome}".`);
  }
  if (d.gastos.some(g => !centavos(g.valor))) falha('Gasto com valor inválido.');
  if (d.itens.some(i => !Array.isArray(i.cotacoes))) falha('Item sem lista de cotações.');
  return d;
}

export function comprar(dados, itemId, valor, data = hoje()) {
  const item = dados.itens.find(i => i.id === itemId);
  if (!item) throw new Error('Item não encontrado.');
  if (item.status === 'comprado') throw new Error('Item já comprado.');
  if (!centavos(valor)) throw new Error('Valor inválido.');
  item.status = 'comprado';
  dados.gastos.push({ id: novoId(), projetoId: item.projetoId, itemId, descricao: item.nome, valor, data });
  return dados;
}

export function desfazerCompra(dados, itemId) {
  const item = dados.itens.find(i => i.id === itemId);
  if (!item) throw new Error('Item não encontrado.');
  item.status = 'desejado';
  dados.gastos = dados.gastos.filter(g => g.itemId !== itemId);
  return dados;
}

export const atrasada = (t, ref = hoje()) => !t.feita && !!t.prazo && t.prazo < ref;
