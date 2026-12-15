import { validar, hoje } from './modelo.js';
import { carregar, salvar } from './store.js';

export function exportar() {
  const blob = new Blob([JSON.stringify(carregar(), null, 2)], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `qg-backup-${hoje()}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

// Só grava se o arquivo inteiro for válido.
export async function importar(arquivo) {
  salvar(validar(JSON.parse(await arquivo.text())));
}
