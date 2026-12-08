import { apiGet, apiPost } from '../../infrastructure/api/api-client.ts';
import type { PaginaResponseDTO } from '../../infrastructure/types/paginacao-types.ts';
import type { VendaRequestDTO, VendaResponseDTO } from '../types/venda-types.ts';

/**
 * Registra uma nova venda enviando apenas os identificadores e quantidades permitidos (SEC-03).
 */
export async function registrarVenda(dados: VendaRequestDTO): Promise<VendaResponseDTO> {
  const payload: VendaRequestDTO = {
    clienteId: dados.clienteId,
    formaPagamento: dados.formaPagamento,
    itens: dados.itens.map((item) => ({
      produtoId: item.produtoId,
      quantidade: item.quantidade,
    })),
  };

  return apiPost<VendaResponseDTO>('/vendas/save', payload);
}

/**
 * Lista as vendas mais recentes ordenadas por dataHora decrescente.
 */
export async function listarVendasRecentes(limite = 5): Promise<VendaResponseDTO[]> {
  const pagina = await apiGet<PaginaResponseDTO<VendaResponseDTO>>('/vendas/findall', {
    params: { page: 0, size: limite, sort: 'dataHora,desc' },
  });

  return Array.isArray(pagina?.content) ? pagina.content : [];
}
