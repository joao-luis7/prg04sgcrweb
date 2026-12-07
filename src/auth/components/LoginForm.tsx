import { useState } from 'react';
import type { FormEvent } from 'react';
import type { LoginRequestDTO } from '../types/auth-types.ts';

/**
 * Propriedades aceitas pelo formulário controlado de login.
 */
export interface LoginFormProps {
  titulo?: string;
  subtitulo?: string;
  rotuloBotao?: string;
  usuarioInicial?: string;
  lembrarInicial?: boolean;
  carregando?: boolean;
  erroGeral?: string;
  errosCampos?: Record<string, string>;
  aoEnviar: (
    credenciais: LoginRequestDTO,
    lembrarAcesso: boolean
  ) => Promise<void> | void;
  aoAbrirRecuperacao?: () => void;
}

/**
 * Formulário de autenticação do funcionário com validação HTML5 e feedback por campo.
 */
function LoginForm({
  titulo = 'Entrar na sua conta',
  subtitulo = 'Informe seus dados de acesso para continuar.',
  rotuloBotao = 'Entrar no sistema',
  usuarioInicial = '',
  lembrarInicial = false,
  carregando = false,
  erroGeral = '',
  errosCampos = {},
  aoEnviar,
  aoAbrirRecuperacao,
}: LoginFormProps) {
  const [username, setUsername] = useState(usuarioInicial);
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [lembrarAcesso, setLembrarAcesso] = useState(lembrarInicial);

  function lidarComEnvio(evento: FormEvent<HTMLFormElement>): void {
    evento.preventDefault();
    void aoEnviar({ username, senha }, lembrarAcesso);
  }

  return (
    <div className="login-card">
      <div className="login-card-cabecalho">
        <h2 className="sgcr-headline-md">{titulo}</h2>
        <p className="sgcr-subtitle">{subtitulo}</p>
      </div>

      {erroGeral && (
        <div className="login-alerta-erro" role="alert">
          <i className="fa-solid fa-circle-exclamation mt-1" aria-hidden="true" />
          <span>{erroGeral}</span>
        </div>
      )}

      <form className="login-formulario" onSubmit={lidarComEnvio}>
        <div className="login-campo">
          <label htmlFor="login-username" className="login-label">
            Usuário
          </label>
          <input
            id="login-username"
            name="username"
            type="text"
            className={`login-input${errosCampos.username ? ' login-input--invalido' : ''}`}
            required
            maxLength={60}
            autoComplete="username"
            placeholder="Digite seu usuário (ex.: admin)"
            aria-invalid={Boolean(errosCampos.username)}
            value={username}
            onChange={(evento) => setUsername(evento.target.value)}
            disabled={carregando}
          />
          {errosCampos.username && (
            <span className="login-erro-campo">{errosCampos.username}</span>
          )}
        </div>

        <div className="login-campo">
          <label htmlFor="login-senha" className="login-label">
            Senha
          </label>
          <div className="login-senha-wrapper">
            <input
              id="login-senha"
              name="senha"
              type={mostrarSenha ? 'text' : 'password'}
              className={`login-input login-input--senha${errosCampos.senha ? ' login-input--invalido' : ''}`}
              required
              maxLength={100}
              autoComplete="current-password"
              placeholder="Digite sua senha"
              aria-invalid={Boolean(errosCampos.senha)}
              value={senha}
              onChange={(evento) => setSenha(evento.target.value)}
              disabled={carregando}
            />
            <button
              type="button"
              className="login-toggle-senha"
              onClick={() => setMostrarSenha((atual) => !atual)}
              aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
              disabled={carregando}
            >
              <i
                className={
                  mostrarSenha ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye'
                }
                aria-hidden="true"
              />
            </button>
          </div>
          {errosCampos.senha && (
            <span className="login-erro-campo">{errosCampos.senha}</span>
          )}
        </div>

        <div className="login-opcoes">
          <label className="login-lembrar-label">
            <input
              type="checkbox"
              className="login-lembrar-checkbox"
              checked={lembrarAcesso}
              onChange={(evento) => setLembrarAcesso(evento.target.checked)}
              disabled={carregando}
            />
            <span>Lembrar acesso</span>
          </label>

          {aoAbrirRecuperacao && (
            <button
              type="button"
              className="login-link-recuperar"
              onClick={aoAbrirRecuperacao}
              disabled={carregando}
            >
              Esqueci minha senha
            </button>
          )}
        </div>

        <button
          type="submit"
          className="sgcr-btn-primary w-100"
          disabled={carregando}
        >
          <i className="fa-solid fa-right-to-bracket" aria-hidden="true" />
          <span>{carregando ? 'Entrando...' : rotuloBotao}</span>
        </button>
      </form>

      <footer className="login-card-rodape">
        <span>Problemas para acessar?</span>
        <strong>Suporte PrazoPay</strong>
      </footer>
    </div>
  );
}

export default LoginForm;
