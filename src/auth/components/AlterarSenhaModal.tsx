import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Modal } from '../../infrastructure/components/Modal.tsx';
import {
  extrairMensagemErroApi,
  limparErroCampo,
  mapearErrosCamposApi,
} from '../../infrastructure/utils/formatadores.ts';
import { alterarSenhaFuncionario } from '../services/auth-service.ts';

/**
 * Propriedades aceitas pelo modal de alteração de senha.
 */
export interface AlterarSenhaModalProps {
  aberto: boolean;
  aoFechar: () => void;
}

/**
 * Modal de alteração de senha da conta autenticada com validação local.
 */
export function AlterarSenhaModal({
  aberto,
  aoFechar,
}: AlterarSenhaModalProps) {
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmacaoNovaSenha, setConfirmacaoNovaSenha] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erroLocal, setErroLocal] = useState('');
  const [errosCampos, setErrosCampos] = useState<Record<string, string>>({});
  const [mensagemSucesso, setMensagemSucesso] = useState('');

  useEffect(() => {
    if (!aberto) {
      setSenhaAtual('');
      setNovaSenha('');
      setConfirmacaoNovaSenha('');
      setEnviando(false);
      setErroLocal('');
      setErrosCampos({});
      setMensagemSucesso('');
    }
  }, [aberto]);

  async function lidarComEnvio(evento: FormEvent<HTMLFormElement>): Promise<void> {
    evento.preventDefault();
    setErroLocal('');
    setErrosCampos({});
    setMensagemSucesso('');
    setEnviando(true);

    try {
      await alterarSenhaFuncionario({
        senhaAtual,
        novaSenha,
        confirmacaoNovaSenha,
      });
      setSenhaAtual('');
      setNovaSenha('');
      setConfirmacaoNovaSenha('');
      setMensagemSucesso('Senha atualizada com sucesso.');
    } catch (erro: unknown) {
      setErrosCampos(mapearErrosCamposApi(erro));
      setErroLocal(
        extrairMensagemErroApi(
          erro,
          'Não foi possível processar a alteração de senha.'
        )
      );
    } finally {
      setEnviando(false);
    }
  }

  const rodapeModal = (
    <>
      <button
        type="button"
        className="sgcr-btn-neutral"
        onClick={aoFechar}
        disabled={enviando}
      >
        Cancelar
      </button>
      <button
        type="submit"
        form="form-alterar-senha"
        className="sgcr-btn-primary"
        disabled={enviando}
      >
        <i className="fa-solid fa-check" aria-hidden="true" />
        <span>{enviando ? 'Atualizando...' : 'Atualizar senha'}</span>
      </button>
    </>
  );

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      bloqueado={enviando}
      tamanho="sm"
      icone="fa-solid fa-lock"
      varianteIcone="primario"
      titulo="Alterar senha"
      subtitulo="Defina uma nova senha de acesso para sua conta."
      rodape={rodapeModal}
    >
      <form
        id="form-alterar-senha"
        className="sgcr-formulario"
        onSubmit={lidarComEnvio}
      >
        <div className="sgcr-campo">
          <label htmlFor="alterar-senha-atual" className="sgcr-label">
            Senha atual
          </label>
          <input
            id="alterar-senha-atual"
            type="password"
            className={`sgcr-input${errosCampos.senhaAtual ? ' sgcr-input--invalido' : ''}`}
            required
            maxLength={100}
            autoComplete="current-password"
            aria-invalid={Boolean(errosCampos.senhaAtual)}
            value={senhaAtual}
            onChange={(evento) => {
              setSenhaAtual(evento.target.value);
              setErrosCampos((atual) => limparErroCampo(atual, 'senhaAtual'));
            }}
            disabled={enviando}
          />
          {errosCampos.senhaAtual && (
            <span className="sgcr-erro-campo">{errosCampos.senhaAtual}</span>
          )}
        </div>

        <div className="sgcr-campo">
          <label htmlFor="alterar-nova-senha" className="sgcr-label">
            Nova senha
          </label>
          <input
            id="alterar-nova-senha"
            type="password"
            className={`sgcr-input${errosCampos.novaSenha ? ' sgcr-input--invalido' : ''}`}
            required
            minLength={8}
            maxLength={100}
            placeholder="Mínimo de 8 caracteres"
            autoComplete="new-password"
            aria-invalid={Boolean(errosCampos.novaSenha)}
            value={novaSenha}
            onChange={(evento) => {
              setNovaSenha(evento.target.value);
              setErrosCampos((atual) => limparErroCampo(atual, 'novaSenha'));
            }}
            disabled={enviando}
          />
          {errosCampos.novaSenha && (
            <span className="sgcr-erro-campo">{errosCampos.novaSenha}</span>
          )}
        </div>

        <div className="sgcr-campo">
          <label htmlFor="alterar-confirmacao-senha" className="sgcr-label">
            Confirmar nova senha
          </label>
          <input
            id="alterar-confirmacao-senha"
            type="password"
            className="sgcr-input"
            required
            minLength={8}
            maxLength={100}
            placeholder="Repita a nova senha"
            autoComplete="new-password"
            value={confirmacaoNovaSenha}
            onChange={(evento) => setConfirmacaoNovaSenha(evento.target.value)}
            disabled={enviando}
          />
        </div>

        <div className="sgcr-dica-box">
          <i className="fa-solid fa-shield-halved mt-1" aria-hidden="true" />
          <span>Use letras, números e ao menos 8 caracteres.</span>
        </div>

        {erroLocal && (
          <div className="sgcr-alerta-erro" role="alert">
            <i className="fa-solid fa-circle-exclamation mt-1" aria-hidden="true" />
            <span>{erroLocal}</span>
          </div>
        )}

        {mensagemSucesso && (
          <div className="sgcr-alerta-sucesso" role="status">
            <i className="fa-solid fa-circle-check mt-1" aria-hidden="true" />
            <span>{mensagemSucesso}</span>
          </div>
        )}
      </form>
    </Modal>
  );
}
