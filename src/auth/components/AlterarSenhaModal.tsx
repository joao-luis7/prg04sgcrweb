import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Modal } from '../../infrastructure/components/Modal.tsx';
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
  const [avisoRetorno, setAvisoRetorno] = useState('');

  useEffect(() => {
    if (!aberto) {
      setSenhaAtual('');
      setNovaSenha('');
      setConfirmacaoNovaSenha('');
      setEnviando(false);
      setErroLocal('');
      setAvisoRetorno('');
    }
  }, [aberto]);

  async function lidarComEnvio(evento: FormEvent<HTMLFormElement>): Promise<void> {
    evento.preventDefault();
    setErroLocal('');
    setAvisoRetorno('');

    if (novaSenha !== confirmacaoNovaSenha) {
      setErroLocal('A confirmação da nova senha não confere.');
      return;
    }

    if (novaSenha === senhaAtual) {
      setErroLocal('A nova senha deve ser diferente da senha atual.');
      return;
    }

    setEnviando(true);

    try {
      const resultado = await alterarSenhaFuncionario({
        senhaAtual,
        novaSenha,
        confirmacaoNovaSenha,
      });
      setAvisoRetorno(resultado.mensagem);
    } catch (erro: unknown) {
      setErroLocal(
        erro instanceof Error
          ? erro.message
          : 'Não foi possível processar a alteração de senha.'
      );
    } finally {
      setEnviando(false);
    }
  }

  const rodapeModal = (
    <>
      <button type="button" className="sgcr-btn-neutral" onClick={aoFechar}>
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
      tamanho="sm"
      icone="fa-solid fa-lock"
      varianteIcone="primario"
      titulo="Alterar senha"
      subtitulo="Defina uma nova senha de acesso para sua conta."
      rodape={rodapeModal}
    >
      <form
        id="form-alterar-senha"
        className="conta-formulario"
        onSubmit={lidarComEnvio}
      >
        <div className="conta-campo">
          <label htmlFor="alterar-senha-atual" className="conta-label">
            Senha atual
          </label>
          <input
            id="alterar-senha-atual"
            type="password"
            className="conta-input"
            required
            maxLength={100}
            autoComplete="current-password"
            value={senhaAtual}
            onChange={(evento) => setSenhaAtual(evento.target.value)}
            disabled={enviando}
          />
        </div>

        <div className="conta-campo">
          <label htmlFor="alterar-nova-senha" className="conta-label">
            Nova senha
          </label>
          <input
            id="alterar-nova-senha"
            type="password"
            className="conta-input"
            required
            minLength={8}
            maxLength={100}
            placeholder="Mínimo de 8 caracteres"
            autoComplete="new-password"
            value={novaSenha}
            onChange={(evento) => setNovaSenha(evento.target.value)}
            disabled={enviando}
          />
        </div>

        <div className="conta-campo">
          <label htmlFor="alterar-confirmacao-senha" className="conta-label">
            Confirmar nova senha
          </label>
          <input
            id="alterar-confirmacao-senha"
            type="password"
            className="conta-input"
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
          <div className="login-alerta-erro" role="alert">
            <i className="fa-solid fa-circle-exclamation mt-1" aria-hidden="true" />
            <span>{erroLocal}</span>
          </div>
        )}

        {avisoRetorno && (
          <div className="auth-alerta-info" role="status">
            <i className="fa-solid fa-circle-info mt-1" aria-hidden="true" />
            <span>{avisoRetorno}</span>
          </div>
        )}
      </form>
    </Modal>
  );
}
