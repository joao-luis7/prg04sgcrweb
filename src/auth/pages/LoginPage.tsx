import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ApiError } from '../../infrastructure/api/api-client.ts';
import LoginForm from '../components/LoginForm.tsx';
import { RecuperarSenhaModal } from '../components/RecuperarSenhaModal.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { autenticarFuncionario } from '../services/auth-service.ts';
import type { LoginRequestDTO } from '../types/auth-types.ts';
import '../assets/css/login.css';

const CHAVE_ULTIMO_USERNAME = 'sgcr_ultimo_username';

interface DestinoCard {
  icone: string;
  titulo: string;
  descricao: string;
}

const DESTAQUES_SISTEMA: DestinoCard[] = [
  {
    icone: 'fa-solid fa-cash-register',
    titulo: 'PDV e gestão de vendas',
    descricao: 'Registre vendas à vista ou no crediário em segundos.',
  },
  {
    icone: 'fa-solid fa-boxes-stacked',
    titulo: 'Produtos e categorias',
    descricao: 'Controle estoque crítico e mantenha o catálogo organizado.',
  },
  {
    icone: 'fa-solid fa-money-bill-wave',
    titulo: 'Clientes e recebimentos',
    descricao: 'Acompanhe saldos devedores com amortização automática.',
  },
  {
    icone: 'fa-solid fa-chart-column',
    titulo: 'Relatórios e lembretes',
    descricao: 'Monitore o faturamento e a inadimplência da loja.',
  },
];

function obterUltimoUsuarioLembrado(): string {
  try {
    return window.localStorage.getItem(CHAVE_ULTIMO_USERNAME) ?? '';
  } catch {
    return '';
  }
}

function salvarPreferenciaUsuario(username: string, lembrarAcesso: boolean): void {
  try {
    if (lembrarAcesso) {
      window.localStorage.setItem(CHAVE_ULTIMO_USERNAME, username.trim());
    } else {
      window.localStorage.removeItem(CHAVE_ULTIMO_USERNAME);
    }
  } catch {
    // Ignora falhas de acesso ao localStorage em ambientes restritos.
  }
}

function extrairDestinoPosLogin(estadoRota: unknown): string {
  if (
    estadoRota !== null &&
    typeof estadoRota === 'object' &&
    'origem' in estadoRota
  ) {
    const origem = (estadoRota as Record<string, unknown>).origem;
    if (
      origem !== null &&
      typeof origem === 'object' &&
      'pathname' in origem
    ) {
      const pathname = (origem as Record<string, unknown>).pathname;
      if (
        typeof pathname === 'string' &&
        pathname.startsWith('/') &&
        pathname !== '/auth/login' &&
        pathname !== '/login'
      ) {
        return pathname;
      }
    }
  }

  return '/dashboard';
}

/**
 * Página de autenticação do sistema Prazo Pay integrada a POST /funcionarios/autenticar.
 */
function LoginPage() {
  const { autenticado, entrar, avisoSessaoExpirada, limparAvisoSessaoExpirada } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [usuarioInicial] = useState<string>(() => obterUltimoUsuarioLembrado());
  const [carregando, setCarregando] = useState(false);
  const [erroGeral, setErroGeral] = useState('');
  const [errosCampos, setErrosCampos] = useState<Record<string, string>>({});
  const [modalRecuperacaoAberto, setModalRecuperacaoAberto] = useState(false);

  if (autenticado) {
    return <Navigate to="/dashboard" replace />;
  }

  const destinoPosLogin = extrairDestinoPosLogin(location.state);

  async function lidarComAutenticacao(
    credenciais: LoginRequestDTO,
    lembrarAcesso: boolean
  ): Promise<void> {
    limparAvisoSessaoExpirada();
    setCarregando(true);
    setErroGeral('');
    setErrosCampos({});

    try {
      const resposta = await autenticarFuncionario(credenciais);
      salvarPreferenciaUsuario(resposta.funcionario.username, lembrarAcesso);
      entrar(resposta);
      navigate(destinoPosLogin, { replace: true });
    } catch (erro: unknown) {
      if (erro instanceof ApiError) {
        const mapaCampos: Record<string, string> = {};
        for (const item of erro.fieldErrors) {
          if (item.field && item.message) {
            mapaCampos[item.field] = item.message;
          }
        }
        setErrosCampos(mapaCampos);
        setErroGeral(erro.message);
      } else {
        setErroGeral(
          'Não foi possível autenticar no momento. Tente novamente em instantes.'
        );
      }
    } finally {
      setCarregando(false);
    }
  }

  const erroExibicao = erroGeral || avisoSessaoExpirada;

  return (
    <div className="login-layout">
      <aside className="login-painel-marca">
        <div className="login-marca-topo">
          <span className="login-badge-marca">
            <i className="fa-solid fa-store" aria-hidden="true" />
            <span>Prazo Pay</span>
          </span>

          <h1 className="login-marca-titulo">
            Gestão simples para suas vendas e crediário.
          </h1>
          <p className="login-marca-descricao">
            Controle vendas à vista e no fiado, acompanhe pagamentos e organize
            o estoque da sua loja em um só lugar.
          </p>
        </div>

        <div className="login-destaques">
          {DESTAQUES_SISTEMA.map((item) => (
            <div key={item.titulo} className="login-destaque-card">
              <div className="login-destaque-icone" aria-hidden="true">
                <i className={item.icone} />
              </div>
              <div>
                <h2 className="login-destaque-titulo">{item.titulo}</h2>
                <p className="login-destaque-texto">{item.descricao}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="login-versao">Prazo Pay • Versão 2026</p>
      </aside>

      <main className="login-painel-formulario">
        <LoginForm
          usuarioInicial={usuarioInicial}
          lembrarInicial={Boolean(usuarioInicial)}
          carregando={carregando}
          erroGeral={erroExibicao}
          errosCampos={errosCampos}
          aoEnviar={lidarComAutenticacao}
          aoAbrirRecuperacao={() => setModalRecuperacaoAberto(true)}
        />
      </main>

      <RecuperarSenhaModal
        aberto={modalRecuperacaoAberto}
        aoFechar={() => setModalRecuperacaoAberto(false)}
      />
    </div>
  );
}

export default LoginPage;
