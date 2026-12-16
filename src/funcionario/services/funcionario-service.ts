import {
  apiDelete,
  apiGet,
  apiPost,
  apiPut,
} from '../../infrastructure/api/api-client.ts';
import type {
  CamposCadastroFuncionario,
  CamposEdicaoFuncionario,
  FiltroStatusFuncionario,
  FuncionarioRequestDTO,
  FuncionarioResponseDTO,
  FuncionarioUpdateRequestDTO,
  ResultadoValidacaoFormulario,
} from '../types/funcionario-types.ts';

const TAMANHO_MINIMO_SENHA = 8;

/**
 * Lista todos os funcionários cadastrados via GET /funcionarios/findall.
 */
export async function listarFuncionarios(): Promise<FuncionarioResponseDTO[]> {
  const resposta = await apiGet<FuncionarioResponseDTO[]>('/funcionarios/findall');
  return Array.isArray(resposta) ? resposta : [];
}

/**
 * Cadastra um novo funcionário via POST /funcionarios/save.
 */
export async function cadastrarFuncionario(
  payload: FuncionarioRequestDTO
): Promise<FuncionarioResponseDTO> {
  return apiPost<FuncionarioResponseDTO>('/funcionarios/save', payload);
}

/**
 * Atualiza os dados de um funcionário via PUT /funcionarios/update/{id}.
 */
export async function editarFuncionario(
  id: number,
  payload: FuncionarioUpdateRequestDTO
): Promise<FuncionarioResponseDTO> {
  return apiPut<FuncionarioResponseDTO>(`/funcionarios/update/${id}`, payload);
}

/**
 * Inativa logicamente (soft delete) um funcionário via DELETE /funcionarios/delete/{id}.
 */
export async function inativarFuncionario(id: number): Promise<void> {
  await apiDelete<void>(`/funcionarios/delete/${id}`);
}

/**
 * Filtra funcionários por status (todos/ativo/inativo) e termo de busca (nome ou username).
 */
export function filtrarFuncionarios(
  funcionarios: FuncionarioResponseDTO[],
  termoBusca: string,
  filtroStatus: FiltroStatusFuncionario
): FuncionarioResponseDTO[] {
  const termoNormalizado = termoBusca.trim().toLowerCase();

  return funcionarios.filter((item) => {
    if (filtroStatus === 'ativo' && !item.ativo) {
      return false;
    }
    if (filtroStatus === 'inativo' && item.ativo) {
      return false;
    }
    if (!termoNormalizado) {
      return true;
    }

    return (
      item.nome.toLowerCase().includes(termoNormalizado) ||
      item.username.toLowerCase().includes(termoNormalizado)
    );
  });
}

/**
 * Valida os campos do formulário de cadastro e monta o FuncionarioRequestDTO.
 */
export function validarEMontarCadastroFuncionario(
  campos: CamposCadastroFuncionario
): ResultadoValidacaoFormulario<FuncionarioRequestDTO> {
  const errosCampos: Record<string, string> = {};
  const nome = campos.nome.trim();
  const username = campos.username.trim();

  if (!nome) {
    errosCampos.nome = 'Informe o nome completo do funcionário.';
  }
  if (!username) {
    errosCampos.username = 'Informe o nome de usuário (login).';
  }
  if (!campos.senha) {
    errosCampos.senha = 'Informe a senha de acesso.';
  } else if (campos.senha.length < TAMANHO_MINIMO_SENHA) {
    errosCampos.senha = `A senha deve ter no mínimo ${TAMANHO_MINIMO_SENHA} caracteres.`;
  }
  if (!campos.confirmacaoSenha) {
    errosCampos.confirmacaoSenha = 'Confirme a senha informada.';
  } else if (campos.confirmacaoSenha !== campos.senha) {
    errosCampos.confirmacaoSenha = 'A confirmação de senha não confere.';
  }

  if (Object.keys(errosCampos).length > 0) {
    return { valido: false, errosCampos };
  }

  return {
    valido: true,
    payload: {
      nome,
      username,
      senha: campos.senha,
      perfil: campos.perfil,
    },
  };
}

/**
 * Valida os campos do formulário de edição e monta o FuncionarioUpdateRequestDTO.
 */
export function validarEMontarEdicaoFuncionario(
  campos: CamposEdicaoFuncionario
): ResultadoValidacaoFormulario<FuncionarioUpdateRequestDTO> {
  const errosCampos: Record<string, string> = {};
  const nome = campos.nome.trim();
  const username = campos.username.trim();

  if (!nome) {
    errosCampos.nome = 'Informe o nome completo do funcionário.';
  }
  if (!username) {
    errosCampos.username = 'Informe o nome de usuário (login).';
  }

  if (Object.keys(errosCampos).length > 0) {
    return { valido: false, errosCampos };
  }

  return {
    valido: true,
    payload: {
      nome,
      username,
      perfil: campos.perfil,
      ativo: campos.ativo !== 'false',
    },
  };
}
