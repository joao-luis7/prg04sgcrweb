import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Modal } from '../../infrastructure/components/Modal.tsx';
import { solicitarRecuperacaoSenha } from '../services/auth-service.ts';

/**
 * Propriedades aceitas pelo modal de recuperação de senha.
 */
export interface RecuperarSenhaModalProps {
  aberto: boolean;
  aoFechar: () => void;
}

/**
 * Modal de solicitação de recuperação de senha alinhado ao protótipo Prazo Pay.
 */
export function RecuperarSenhaModal({
  aberto,
  aoFechar,
}: RecuperarSenhaModalProps) {
  const [identificador, setIdentificador] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [avisoRetorno, setAvisoRetorno] = useState('');
  const [erroLocal, setErroLocal] = useState('');

  useEffect(() => {
    if (!aberto) {
      setIdentificador('');
      setEnviando(false);
      setAvisoRetorno('');
      setErroLocal('');
    }
  }, [aberto]);

  async function lidarComEnvio(evento: FormEvent<HTMLFormElement>): Promise<void> {
    evento.preventDefault();
    setErroLocal('');
    setAvisoRetorno('');
    setEnviando(true);

    try {
      const resultado = await solicitarRecuperacaoSenha({ identificador });
      setAvisoRetorno(resultado.mensagem);
    } catch (erro: unknown) {
      setErroLocal(
        erro instanceof Error
          ? erro.message
          : 'Não foi possível processar a solicitação.'
      );
    } finally {
      setEnviando(false);
    }
  }

  const rodapeModal = (
    <>
      <button type="button" className="sgcr-btn-neutral" onClick={aoFechar}>
        Voltar ao login
      </button>
      <button
        type="submit"
        form="form-recuperar-senha"
        className="sgcr-btn-primary"
        disabled={enviando}
      >
        <i className="fa-solid fa-paper-plane" aria-hidden="true" />
        <span>{enviando ? 'Enviando...' : 'Enviar link'}</span>
      </button>
    </>
  );

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      tamanho="sm"
      icone="fa-solid fa-envelope"
      varianteIcone="primario"
      titulo="Recuperar senha"
      subtitulo="Enviaremos um link de redefinição para o seu e-mail cadastrado."
      rodape={rodapeModal}
    >
      <form
        id="form-recuperar-senha"
        className="login-formulario"
        onSubmit={lidarComEnvio}
      >
        <div className="login-campo">
          <label htmlFor="recuperar-identificador" className="login-label">
            Usuário ou e-mail da conta
          </label>
          <input
            id="recuperar-identificador"
            type="text"
            className={`login-input${erroLocal ? ' login-input--invalido' : ''}`}
            required
            maxLength={100}
            placeholder="Digite seu usuário ou e-mail"
            value={identificador}
            onChange={(evento) => setIdentificador(evento.target.value)}
            disabled={enviando}
          />
        </div>

        <div className="sgcr-dica-box">
          <i className="fa-solid fa-circle-info mt-1" aria-hidden="true" />
          <span>
            Verifique também a caixa de spam caso o e-mail não apareça em até 2
            minutos.
          </span>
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
