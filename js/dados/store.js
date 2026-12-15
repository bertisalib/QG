import { dadosIniciais, validar } from './modelo.js';

const CHAVE = 'qg.dados';

export function carregar() {
  const texto = localStorage.getItem(CHAVE);
  if (texto === null) return dadosIniciais();
  try {
    return validar(JSON.parse(texto));
  } catch (e) {
    // Guarda o conteúdo com problema antes que algo grave por cima.
    localStorage.setItem(`${CHAVE}.corrompido`, texto);
    throw e;
  }
}

export function salvar(dados) {
  localStorage.setItem(CHAVE, JSON.stringify(validar(dados)));
}
