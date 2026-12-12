import { apiDelete, apiGet, apiPost, apiPut } from '../../infrastructure/api/api-client.ts';
import type {
  CamposFormularioCategoria,
  CategoriaRequestDTO,
  CategoriaResponseDTO,
  FiltroDisponibilidadeCategoria,
} from '../types/categoria-types.ts';

function normalizarCategoriaRequest(dados: CategoriaRequestDTO): CategoriaRequestDTO {
  return {
    nome: dados.nome.trim(),
    descricao: dados.descricao?.trim() || null,
    ativo: dados.ativo,
  };
}

/**
 * Lista todas as categorias ativas ordenadas/retornadas pela API.
 */
export async function listarCategoriasAtivas(): Promise<CategoriaResponseDTO[]> {
  return apiGet<CategoriaResponseDTO[]>('/categorias/ativas');
}

/**
 * Lista todas as categorias cadastradas (ativas e inativas).
 */
export async function listarTodasCategorias(): Promise<CategoriaResponseDTO[]> {
  return apiGet<CategoriaResponseDTO[]>('/categorias/findall');
}

/**
 * Cadastra uma nova categoria garantindo payload explícito sem id (SEC-03).
 */
export async function cadastrarCategoria(
  dados: CategoriaRequestDTO
): Promise<CategoriaResponseDTO> {
  return apiPost<CategoriaResponseDTO>('/categorias/save', normalizarCategoriaRequest(dados));
}

/**
 * Atualiza uma categoria existente enviando o id exclusivamente na URL (SEC-03).
 */
export async function atualizarCategoria(
  id: number,
  dados: CategoriaRequestDTO
): Promise<CategoriaResponseDTO> {
  return apiPut<CategoriaResponseDTO>(
    `/categorias/update/${id}`,
    normalizarCategoriaRequest(dados)
  );
}

/**
 * Inativa logicamente uma categoria (ativo = false, DOM-05).
 */
export async function inativarCategoria(id: number): Promise<void> {
  await apiDelete<null>(`/categorias/delete/${id}`);
}

export type ResultadoValidacaoCategoria =
  | { valido: true; payload: CategoriaRequestDTO }
  | { valido: false; errosCampos: Record<string, string> };

/**
 * Valida o formulário de categoria conforme CategoriaRequestDTO do backsgcrweb.
 */
export function validarEMontarCategoriaRequest(
  campos: CamposFormularioCategoria
): ResultadoValidacaoCategoria {
  const errosCampos: Record<string, string> = {};
  const nomeLimpo = campos.nome.trim();
  const descricaoLimpa = campos.descricao.trim();

  if (nomeLimpo.length < 2 || nomeLimpo.length > 100) {
    errosCampos.nome = 'O nome da categoria deve ter entre 2 e 100 caracteres.';
  }

  if (descricaoLimpa.length > 255) {
    errosCampos.descricao = 'A descrição da categoria deve ter no máximo 255 caracteres.';
  }

  if (Object.keys(errosCampos).length > 0) {
    return { valido: false, errosCampos };
  }

  return {
    valido: true,
    payload: {
      nome: nomeLimpo,
      descricao: descricaoLimpa || null,
      ativo: campos.ativo === 'true',
    },
  };
}

/**
 * Filtra categorias por termo (#ID, nome ou descrição) e disponibilidade.
 */
export function filtrarCategorias(
  categorias: CategoriaResponseDTO[],
  termoBusca: string,
  filtroDisponibilidade: FiltroDisponibilidadeCategoria
): CategoriaResponseDTO[] {
  const termoLimpo = termoBusca.trim().toLowerCase();
  const termoNumerico = termoLimpo.replace(/^#/, '');

  return categorias.filter((categoria) => {
    if (filtroDisponibilidade === 'ativo' && !categoria.ativo) {
      return false;
    }
    if (filtroDisponibilidade === 'inativo' && categoria.ativo) {
      return false;
    }

    if (!termoLimpo) {
      return true;
    }

    const correspondeId =
      `#${categoria.id}`.includes(termoLimpo) ||
      (termoNumerico.length > 0 && String(categoria.id).includes(termoNumerico));
    const correspondeNome = categoria.nome.toLowerCase().includes(termoLimpo);
    const correspondeDescricao = (categoria.descricao ?? '')
      .toLowerCase()
      .includes(termoLimpo);

    return correspondeId || correspondeNome || correspondeDescricao;
  });
}
