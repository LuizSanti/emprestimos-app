// A API guarda ISO; o usuário digita DD/MM/AAAA.
export const paraBR = (iso) =>
  iso ? new Date(iso).toLocaleDateString('pt-BR', { timeZone: 'UTC' }) : '';

export function paraISO(br) {
  if (!br.trim()) return null;
  const m = br.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  const erro = new Error('Data inválida. Use o formato DD/MM/AAAA.');
  if (!m) throw erro;
  const [, d, mes, a] = m.map(Number);
  const data = new Date(Date.UTC(a, mes - 1, d));
  if (data.getUTCMonth() !== mes - 1) throw erro; // ex.: 31/02
  return data.toISOString();
}

export function estaAtrasado(item) {
  if (item.devolvido || !item.dataLimite) return false;
  const hoje = new Date();
  hoje.setUTCHours(0, 0, 0, 0);
  return new Date(item.dataLimite) < hoje;
}
