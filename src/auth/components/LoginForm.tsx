import { useState } from 'react';
import type { FormEvent } from 'react';
import kredHorizontalLogo from '../../assets/brand/kred-horizontal.svg';
import type { LoginRequestDTO } from '../types/auth-types.ts';

/**
 * Propriedades aceitas pelo formulário controlado de login.
 */
export interface LoginFormProps {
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
    <div className="login-form-container">
      <header className="login-cabecalho">
        <div className="login-marca-wrapper">
          <img
            src={kredHorizontalLogo}
            alt="Kred"
            className="login-logo-marca"
            style={{ height: '48px', width: 'auto', objectFit: 'contain', display: 'block' }}
          />
        </div>

        <div className="login-cabecalho-textos">
          <h1 className="login-titulo">Entrar na sua conta</h1>
          <p className="login-subtitulo">
            Informe seus dados de acesso para continuar.
          </p>
        </div>
      </header>

      {erroGeral && (
        <div className="sgcr-alerta-erro" role="alert">
          <i className="fa-solid fa-circle-exclamation mt-1" aria-hidden="true" />
          <span>{erroGeral}</span>
        </div>
      )}

      <form className="sgcr-formulario login-formulario" onSubmit={lidarComEnvio}>
        <div className="sgcr-campo">
          <label htmlFor="login-username" className="sgcr-label">
            Usuário
          </label>
          <input
            id="login-username"
            name="username"
            type="text"
            className={`sgcr-input login-input${errosCampos.username ? ' sgcr-input--invalido' : ''}`}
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

        <div className="sgcr-campo">
          <div className="login-campo-topo">
            <label htmlFor="login-senha" className="sgcr-label">
              Senha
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

          <div className="login-senha-wrapper">
            <input
              id="login-senha"
              name="senha"
              type={mostrarSenha ? 'text' : 'password'}
              className={`sgcr-input login-input login-input--senha${errosCampos.senha ? ' sgcr-input--invalido' : ''}`}
              required
              maxLength={100}
              autoComplete="current-password"
              placeholder="••••••••••"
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

        <label className="login-lembrar-label">
          <input
            type="checkbox"
            className="login-lembrar-checkbox"
            checked={lembrarAcesso}
            onChange={(evento) => setLembrarAcesso(evento.target.checked)}
            disabled={carregando}
          />
          <span>Lembrar meu usuário</span>
        </label>

        <button
          type="submit"
          className="sgcr-btn-primary login-btn-entrar"
          disabled={carregando}
        >
          <i className="fa-solid fa-right-to-bracket" aria-hidden="true" />
          <span>{carregando ? 'Entrando...' : 'Entrar no sistema'}</span>
        </button>
      </form>

      <footer className="login-rodape">
        <span>Problemas para acessar?</span>
        <strong>Suporte Kred</strong>
      </footer>
    </div>
  );
}

export default LoginForm;
