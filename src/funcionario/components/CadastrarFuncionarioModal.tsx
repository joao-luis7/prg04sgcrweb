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
  cadastrarFuncionario,
  validarEMontarCadastroFuncionario,
} from '../services/funcionario-service.ts';
import {
  ROTULO_PERFIL,
  type CamposCadastroFuncionario,
  type FuncionarioResponseDTO,
  type PerfilAcesso,
} from '../types/funcionario-types.ts';

export interface CadastrarFuncionarioModalProps {
  aberto: boolean;
  aoFechar: () => void;
  aoSalvarSucesso: (funcionario: FuncionarioResponseDTO) => void;
}

const CAMPOS_INICIAIS: CamposCadastroFuncionario = {
  nome: '',
  username: '',
  senha: '',
  confirmacaoSenha: '',
  perfil: 'CAIXA',
};

/**
 * Modal de cadastro de novo funcionário (POST /funcionarios/save).
 */
export function CadastrarFuncionarioModal({
  aberto,
  aoFechar,
  aoSalvarSucesso,
}: CadastrarFuncionarioModalProps) {
  const idBase = useId();
  const idFormulario = `${idBase}-form-cadastro-funcionario`;

  const [campos, setCampos] = useState<CamposCadastroFuncionario>(CAMPOS_INICIAIS);
  const [salvando, setSalvando] = useState(false);
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [errosCampos, setErrosCampos] = useState<Record<string, string>>({});

  useEffect(() => {
    setCampos(CAMPOS_INICIAIS);
    setErroGeral(null);
    setErrosCampos({});
  }, [aberto]);

  function atualizarCampo(
    campo: keyof CamposCadastroFuncionario,
    valor: string
  ): void {
    setCampos((anterior) => ({
      ...anterior,
      [campo]: campo === 'perfil' ? (valor as PerfilAcesso) : valor,
    }));
    setErrosCampos((anterior) => limparErroCampo(anterior, campo));
  }

  async function lidarComEnvio(evento: FormEvent<HTMLFormElement>): Promise<void> {
    evento.preventDefault();
    if (salvando) {
      return;
    }

    setErroGeral(null);
    setErrosCampos({});

    const validacao = validarEMontarCadastroFuncionario(campos);
    if (!validacao.valido) {
      setErrosCampos(validacao.errosCampos);
      return;
    }

    setSalvando(true);
    try {
      const criado = await cadastrarFuncionario(validacao.payload);
      aoSalvarSucesso(criado);
      aoFechar();
    } catch (erro: unknown) {
      setErrosCampos(mapearErrosCamposApi(erro));
      setErroGeral(
        extrairMensagemErroApi(
          erro,
          'Não foi possível cadastrar o funcionário. Verifique os dados informados.'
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
        {salvando ? 'Cadastrando...' : 'Cadastrar Funcionário'}
      </button>
    </>
  );

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      bloqueado={salvando}
      tamanho="md"
      titulo="Cadastrar Funcionário"
      subtitulo="Crie um novo acesso para colaborador da loja."
      icone="fa-solid fa-user-plus"
      rodape={rodapeModal}
    >
      <form
        id={idFormulario}
        className="funcionario-modal-form"
        onSubmit={(evento) => void lidarComEnvio(evento)}
        noValidate
      >
        <AlertaErro mensagem={erroGeral} />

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
            placeholder="Ex.: Maria Oliveira"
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
            placeholder="Ex.: maria.caixa"
            autoComplete="username"
            aria-invalid={Boolean(errosCampos.username)}
            required
            disabled={salvando}
          />
          {errosCampos.username && (
            <span className="funcionario-erro-campo">{errosCampos.username}</span>
          )}
        </div>

        <div className="funcionario-campo">
          <label htmlFor={`${idBase}-perfil`} className="funcionario-label">
            Perfil de acesso *
          </label>
          <select
            id={`${idBase}-perfil`}
            className="sgcr-input"
            value={campos.perfil}
            onChange={(e) => atualizarCampo('perfil', e.target.value)}
            disabled={salvando}
          >
            <option value="CAIXA">{ROTULO_PERFIL.CAIXA} (CAIXA)</option>
            <option value="ADMIN">{ROTULO_PERFIL.ADMIN} (ADMIN)</option>
          </select>
        </div>

        <div className="funcionario-campos-duplos">
          <div className="funcionario-campo">
            <label htmlFor={`${idBase}-senha`} className="funcionario-label">
              Senha *
            </label>
            <input
              id={`${idBase}-senha`}
              type="password"
              className={`sgcr-input${errosCampos.senha ? ' sgcr-input--invalido' : ''}`}
              value={campos.senha}
              onChange={(e) => atualizarCampo('senha', e.target.value)}
              placeholder="Mínimo 8 caracteres"
              minLength={8}
              autoComplete="new-password"
              aria-invalid={Boolean(errosCampos.senha)}
              required
              disabled={salvando}
            />
            {errosCampos.senha && (
              <span className="funcionario-erro-campo">{errosCampos.senha}</span>
            )}
          </div>

          <div className="funcionario-campo">
            <label htmlFor={`${idBase}-confirmacao`} className="funcionario-label">
              Confirmar senha *
            </label>
            <input
              id={`${idBase}-confirmacao`}
              type="password"
              className={`sgcr-input${
                errosCampos.confirmacaoSenha ? ' sgcr-input--invalido' : ''
              }`}
              value={campos.confirmacaoSenha}
              onChange={(e) => atualizarCampo('confirmacaoSenha', e.target.value)}
              placeholder="Repita a senha"
              minLength={8}
              autoComplete="new-password"
              aria-invalid={Boolean(errosCampos.confirmacaoSenha)}
              required
              disabled={salvando}
            />
            {errosCampos.confirmacaoSenha && (
              <span className="funcionario-erro-campo">
                {errosCampos.confirmacaoSenha}
              </span>
            )}
          </div>
        </div>
      </form>
    </Modal>
  );
}
