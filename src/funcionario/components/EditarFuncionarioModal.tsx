import { useEffect, useId, useState } from 'react';
import type { FormEvent } from 'react';
import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import { Modal } from '../../infrastructure/components/Modal.tsx';
import {
  extrairMensagemErroApi,
  limparErroCampo,
  mapearErrosCamposApi,
} from '../../infrastructure/utils/formatadores.ts';
import '../assets/css/funcionarios.css';
import {
  editarFuncionario,
  validarEMontarEdicaoFuncionario,
} from '../services/funcionario-service.ts';
import {
  ROTULO_PERFIL,
  type CamposEdicaoFuncionario,
  type FuncionarioResponseDTO,
  type PerfilAcesso,
} from '../types/funcionario-types.ts';

export interface EditarFuncionarioModalProps {
  aberto: boolean;
  funcionario: FuncionarioResponseDTO | null;
  ehProprioUsuario: boolean;
  aoFechar: () => void;
  aoSalvarSucesso: (
    funcionarioAtualizado: FuncionarioResponseDTO,
    usernameAlterado: boolean
  ) => void;
}

function criarCamposEdicao(
  funcionario: FuncionarioResponseDTO | null
): CamposEdicaoFuncionario {
  if (!funcionario) {
    return { nome: '', username: '', perfil: 'CAIXA', ativo: 'true' };
  }

  return {
    nome: funcionario.nome,
    username: funcionario.username,
    perfil: funcionario.perfil,
    ativo: funcionario.ativo ? 'true' : 'false',
  };
}

/**
 * Modal de edição de funcionário (PUT /funcionarios/update/{id}) com proteção anti-lockout.
 */
export function EditarFuncionarioModal({
  aberto,
  funcionario,
  ehProprioUsuario,
  aoFechar,
  aoSalvarSucesso,
}: EditarFuncionarioModalProps) {
  const idBase = useId();
  const idFormulario = `${idBase}-form-edicao-funcionario`;

  const [campos, setCampos] = useState<CamposEdicaoFuncionario>(() =>
    criarCamposEdicao(funcionario)
  );
  const [salvando, setSalvando] = useState(false);
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [errosCampos, setErrosCampos] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!aberto) {
      return;
    }
    setCampos(criarCamposEdicao(funcionario));
    setErroGeral(null);
    setErrosCampos({});
  }, [aberto, funcionario]);

  if (!funcionario) {
    return null;
  }

  function atualizarCampo(
    campo: keyof CamposEdicaoFuncionario,
    valor: string
  ): void {
    setCampos((anterior) => ({
      ...anterior,
      [campo]:
        campo === 'perfil'
          ? (valor as PerfilAcesso)
          : campo === 'ativo'
            ? valor === 'false'
              ? 'false'
              : 'true'
            : valor,
    }));
    setErrosCampos((anterior) => limparErroCampo(anterior, campo));
  }

  async function lidarComEnvio(evento: FormEvent<HTMLFormElement>): Promise<void> {
    evento.preventDefault();
    if (salvando || !funcionario) {
      return;
    }

    setErroGeral(null);
    setErrosCampos({});

    const camposProtegidos: CamposEdicaoFuncionario = ehProprioUsuario
      ? {
          ...campos,
          perfil: funcionario.perfil,
          ativo: funcionario.ativo ? 'true' : 'false',
        }
      : campos;

    const validacao = validarEMontarEdicaoFuncionario(camposProtegidos);
    if (!validacao.valido) {
      setErrosCampos(validacao.errosCampos);
      return;
    }

    setSalvando(true);
    try {
      const atualizado = await editarFuncionario(funcionario.id, validacao.payload);
      const usernameAlterado =
        atualizado.username.trim() !== funcionario.username.trim();
      aoSalvarSucesso(atualizado, usernameAlterado);
      aoFechar();
    } catch (erro: unknown) {
      setErrosCampos(mapearErrosCamposApi(erro));
      setErroGeral(
        extrairMensagemErroApi(
          erro,
          'Não foi possível atualizar os dados do funcionário.'
        )
      );
    } finally {
      setSalvando(false);
    }
  }

  const rodapeModal = (
    <>
      <button
        type="button"
        className="sgcr-btn-neutral"
        onClick={aoFechar}
        disabled={salvando}
      >
        Cancelar
      </button>
      <button
        type="submit"
        form={idFormulario}
        className="sgcr-btn-primary"
        disabled={salvando}
      >
        {salvando ? 'Salvando...' : 'Salvar Alterações'}
      </button>
    </>
  );

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      bloqueado={salvando}
      tamanho="md"
      titulo="Editar Funcionário"
      subtitulo={`Editando cadastro #${funcionario.id} (${funcionario.username})`}
      icone="fa-solid fa-user-pen"
      rodape={rodapeModal}
    >
      <form
        id={idFormulario}
        className="funcionario-modal-form"
        onSubmit={(evento) => void lidarComEnvio(evento)}
        noValidate
      >
        <AlertaErro mensagem={erroGeral} />

        {ehProprioUsuario && (
          <div className="funcionario-aviso-protecao" role="note">
            <i className="fa-solid fa-shield-halved" aria-hidden="true" />
            <span>
              Você está editando sua própria conta. Perfil e status ficam bloqueados
              para evitar lockout administrativo; se alterar o usuário de acesso,
              será necessário entrar novamente.
            </span>
          </div>
        )}

        <div className="funcionario-campo">
          <label htmlFor={`${idBase}-nome`} className="funcionario-label">
            Nome completo *
          </label>
          <input
            id={`${idBase}-nome`}
            type="text"
            className={`sgcr-input${errosCampos.nome ? ' sgcr-input--invalido' : ''}`}
            value={campos.nome}
            onChange={(e) => atualizarCampo('nome', e.target.value)}
            aria-invalid={Boolean(errosCampos.nome)}
            required
            disabled={salvando}
          />
          {errosCampos.nome && (
            <span className="funcionario-erro-campo">{errosCampos.nome}</span>
          )}
        </div>

        <div className="funcionario-campo">
          <label htmlFor={`${idBase}-username`} className="funcionario-label">
            Usuário de acesso (username) *
          </label>
          <input
            id={`${idBase}-username`}
            type="text"
            className={`sgcr-input${errosCampos.username ? ' sgcr-input--invalido' : ''}`}
            value={campos.username}
            onChange={(e) => atualizarCampo('username', e.target.value)}
            aria-invalid={Boolean(errosCampos.username)}
            required
            disabled={salvando}
          />
          {errosCampos.username && (
            <span className="funcionario-erro-campo">{errosCampos.username}</span>
          )}
        </div>

        <div className="funcionario-campos-duplos">
          <div className="funcionario-campo">
            <label htmlFor={`${idBase}-perfil`} className="funcionario-label">
              Perfil de acesso
            </label>
            <select
              id={`${idBase}-perfil`}
              className="sgcr-input"
              value={campos.perfil}
              onChange={(e) => atualizarCampo('perfil', e.target.value)}
              disabled={salvando || ehProprioUsuario}
            >
              <option value="CAIXA">{ROTULO_PERFIL.CAIXA} (CAIXA)</option>
              <option value="ADMIN">{ROTULO_PERFIL.ADMIN} (ADMIN)</option>
            </select>
          </div>

          <div className="funcionario-campo">
            <label htmlFor={`${idBase}-ativo`} className="funcionario-label">
              Status
            </label>
            <select
              id={`${idBase}-ativo`}
              className="sgcr-input"
              value={campos.ativo}
              onChange={(e) => atualizarCampo('ativo', e.target.value)}
              disabled={salvando || ehProprioUsuario}
            >
              <option value="true">Ativo</option>
              <option value="false">Inativo</option>
            </select>
          </div>
        </div>
      </form>
    </Modal>
  );
}
