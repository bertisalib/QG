import { carregar } from './dados/store.js';
import { exportar, importar } from './dados/backup.js';
import { dashboard } from './telas/dashboard.js';
import { cadastro } from './telas/cadastro.js';
import { itens } from './telas/itens.js';
import { metas } from './telas/metas.js';
import { tarefas } from './telas/tarefas.js';

const TELAS = { inicio: 'Início', itens: 'Itens', cadastro: 'Cadastro rápido', metas: 'Metas e prazos', tarefas: 'Tarefas' };
const DESENHO = { inicio: dashboard, itens, cadastro, metas, tarefas };
const tela = document.getElementById('tela');

function criar(tag, texto, classe) {
  const el = document.createElement(tag);
  if (texto) el.textContent = texto;
  if (classe) el.className = classe;
  return el;
}

function cartao(titulo, texto) {
  const c = criar('section', '', 'cartao');
  c.append(criar('h2', titulo), criar('p', texto, 'suave'));
  return c;
}

function cartaoBackup() {
  const c = cartao('Backup', 'Importar substitui todos os dados deste aparelho.');
  const salvarBtn = criar('button', 'Exportar backup', 'botao');
  const abrirBtn = criar('button', 'Importar backup', 'botao');
  const campo = criar('input');
  campo.type = 'file';
  campo.accept = '.json,application/json';
  campo.hidden = true;
  salvarBtn.onclick = () => {
    try { exportar(); } catch (e) { alert(e.message); }
  };
  abrirBtn.onclick = () => campo.click();
  campo.onchange = async () => {
    const arquivo = campo.files[0];
    campo.value = '';
    if (!arquivo || !confirm('Substituir os dados atuais por este backup?')) return;
    try {
      await importar(arquivo);
      mostrar();
      alert('Backup importado.');
    } catch (e) {
      alert(`Nada foi alterado. ${e.message}`);
    }
  };
  c.append(salvarBtn, abrirBtn, campo);
  return c;
}

function mostrar() {
  const rota = TELAS[location.hash.slice(1)] ? location.hash.slice(1) : 'inicio';
  document.getElementById('titulo').textContent = TELAS[rota];
  document.querySelectorAll('nav a').forEach(a => {
    if (a.hash === `#${rota}`) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  tela.replaceChildren();
  try {
    const dados = carregar();
    tela.append(...DESENHO[rota](dados).filter(Boolean));
    if (rota === 'inicio') tela.append(cartaoBackup());
  } catch (e) {
    tela.append(cartao('Não foi possível ler os dados', e.message), cartaoBackup());
  }
}

addEventListener('hashchange', mostrar);
addEventListener('qg:mudou', mostrar);
mostrar();
