import { carregar, salvar } from '../dados/store.js';

export function el(tag, attrs = {}, ...filhos) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith('on')) e[k] = v;
    else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...filhos.filter(f => f !== false && f != null));
  return e;
}

export const cartao = (titulo, ...filhos) => el('section', { class: 'cartao' }, el('h2', {}, titulo), ...filhos);
export const texto = (t, classe = 'suave') => el('p', { class: classe }, t);
export const botao = (t, onclick, classe = 'botao') => el('button', { type: 'button', class: classe, onclick }, t);

export const brl = c => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const dataBR = d => d.split('-').reverse().join('/');

// Aceita "1.234,56", "1234,5", "350" ou "12.50". Devolve centavos.
export function centavos(entrada) {
  let s = String(entrada).replace(/[R$\s]/g, '');
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(s)) throw new Error('Valor inválido. Exemplo: 1.234,56');
  return Math.round(Number(s) * 100);
}

// Carrega, altera, salva e redesenha a tela. Devolve true se gravou.
export function alterar(fn) {
  try {
    const dados = carregar();
    fn(dados);
    salvar(dados);
    dispatchEvent(new Event('qg:mudou'));
    return true;
  } catch (e) {
    alert(e.message);
    return false;
  }
}

export const excluir = (lista, id, nome) => {
  if (confirm(`Excluir "${nome}"?`)) alterar(d => { d[lista] = d[lista].filter(x => x.id !== id); });
};

export function campo(rotulo, nome, attrs = {}) {
  return el('label', {}, rotulo, el('input', { name: nome, ...attrs }));
}

export function escolha(rotulo, nome, opcoes, atual) {
  const s = el('select', { name: nome }, ...opcoes.map(([v, t]) => el('option', { value: v }, t)));
  if (atual != null) s.value = atual;
  return el('label', {}, rotulo, s);
}

export function formulario(campos, rotuloBotao, aoEnviar) {
  const f = el('form', {}, ...campos, el('button', { class: 'botao' }, rotuloBotao));
  f.onsubmit = ev => {
    ev.preventDefault();
    aoEnviar(Object.fromEntries(new FormData(f)));
  };
  return f;
}

export const opcoesProjeto = d => d.projetos.map(p => [p.id, p.nome]);
export const nomeProjeto = (d, id) => d.projetos.find(p => p.id === id)?.nome ?? '';
