import { apiGet } from '../../infrastructure/api/api-client.ts';
import type { CategoriaResponseDTO } from '../types/categoria-types.ts';

/**
 * Lista todas as categorias ativas ordenadas/retornadas pela API.
 */
export async function listarCategoriasAtivas(): Promise<CategoriaResponseDTO[]> {
  return apiGet<CategoriaResponseDTO[]>('/categorias/ativas');
}
