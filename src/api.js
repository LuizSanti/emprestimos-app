import { API_URL } from './config';

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new Error('Não foi possível conectar à API. Verifique o endereço e a rede.');
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.erro || 'Erro na requisição.');
  return data;
}

export const listar = () => request('/emprestimos');
export const criar = (dados) => request('/emprestimos', { method: 'POST', body: JSON.stringify(dados) });
export const atualizar = (id, dados) =>
  request(`/emprestimos/${id}`, { method: 'PUT', body: JSON.stringify(dados) });
export const excluir = (id) => request(`/emprestimos/${id}`, { method: 'DELETE' });
