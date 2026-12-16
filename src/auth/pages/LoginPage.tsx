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

interface PreviewKpi {
  titulo: string;
  valor: string;
  badge: string;
  icone: string;
  variante: 'primario' | 'teal' | 'aviso' | 'neutro';
  destaque?: boolean;
}

const PREVIEW_KPIS: PreviewKpi[] = [
  {
    titulo: 'Faturamento do dia',
    valor: 'R$ 1.840,00',
    badge: 'Hoje',
    icone: 'fa-solid fa-dollar-sign',
    variante: 'primario',
    destaque: true,
  },
  {
    titulo: 'Vendas do dia',
    valor: '14',
    badge: 'Caixa',
    icone: 'fa-solid fa-chart-line',
    variante: 'teal',
  },
  {
    titulo: 'Faturamento (30d)',
    valor: 'R$ 24.390,00',
    badge: '30 dias',
    icone: 'fa-solid fa-wallet',
    variante: 'aviso',
  },
  {
    titulo: 'Clientes ativos',
    valor: '128',
    badge: 'Crediário',
    icone: 'fa-solid fa-users',
    variante: 'neutro',
  },
];

const PREVIEW_DEVEDORES = [
  { pos: '1º', nome: 'Maria Silva', telefone: '(77) 99812-3401', valor: 'R$ 890,00' },
  { pos: '2º', nome: 'João Pereira', telefone: '(77) 99945-1180', valor: 'R$ 640,00' },
  { pos: '3º', nome: 'Ana Costa', telefone: '(77) 98803-7720', valor: 'R$ 510,00' },
];

const PREVIEW_MOVIMENTACOES = [
  {
    tipo: 'Pagamento',
    cliente: 'Maria Silva',
    valor: '+ R$ 250,00',
    status: 'Recebido',
    tom: 'primario' as const,
    icone: 'fa-solid fa-money-bill-wave',
  },
  {
    tipo: 'Venda crediário',
    cliente: 'João Pereira',
    valor: 'R$ 180,00',
    status: 'Em aberto',
    tom: 'aviso' as const,
    icone: 'fa-solid fa-file-invoice-dollar',
  },
  {
    tipo: 'Venda PDV (Pix)',
    cliente: 'Balcão',
    valor: '+ R$ 95,00',
    status: 'Pago',
    tom: 'primario' as const,
    icone: 'fa-solid fa-cash-register',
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
 * Página de autenticação do sistema Kred integrada a POST /funcionarios/autenticar.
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
    <main className="login-layout" aria-label="Autenticação Kred">
      <section className="login-painel-formulario" aria-label="Formulário de acesso">
        <LoginForm
          usuarioInicial={usuarioInicial}
          lembrarInicial={Boolean(usuarioInicial)}
          carregando={carregando}
          erroGeral={erroExibicao}
          errosCampos={errosCampos}
          aoEnviar={lidarComAutenticacao}
          aoAbrirRecuperacao={() => setModalRecuperacaoAberto(true)}
        />
      </section>

      <aside className="login-painel-vitrine" aria-label="Visão geral do sistema Kred">
        <div className="login-vitrine-gradiente" aria-hidden="true" />

        <div className="login-preview-palco" aria-hidden="true">
          <div className="login-preview-janela">
            <div className="login-preview-topbar">
              <span className="login-preview-brand">
                <i className="fa-solid fa-store" />
                <span>Dashboard</span>
              </span>
              <div className="login-preview-busca">
                <i className="fa-solid fa-magnifying-glass" />
                <span>Buscar cliente por nome ou telefone...</span>
              </div>
              <span className="login-preview-sino">
                <i className="fa-regular fa-bell" />
                <span className="login-preview-sino-ponto" />
              </span>
            </div>

            <div className="login-preview-kpis">
              {PREVIEW_KPIS.map((kpi) => (
                <div
                  key={kpi.titulo}
                  className={`login-preview-kpi login-preview-kpi--${kpi.variante}`}
                >
                  <div className="login-preview-kpi-topo">
                    <span className="login-preview-kpi-titulo">{kpi.titulo}</span>
                    <span
                      className={`login-preview-kpi-icone login-preview-kpi-icone--${kpi.variante}`}
                    >
                      <i className={kpi.icone} />
                    </span>
                  </div>
                  <strong
                    className={`login-preview-kpi-valor${
                      kpi.destaque ? ' login-preview-kpi-valor--primario' : ''
                    }`}
                  >
                    {kpi.valor}
                  </strong>
                  <span className="login-preview-kpi-badge">{kpi.badge}</span>
                </div>
              ))}
            </div>

            <div className="login-preview-paineis">
              <div className="login-preview-card">
                <div className="login-preview-card-header">
                  <div className="login-preview-card-titulo-grupo">
                    <span className="login-preview-card-icone login-preview-card-icone--erro">
                      <i className="fa-solid fa-wallet" />
                    </span>
                    <span className="login-preview-card-titulo">Maiores Devedores</span>
                  </div>
                  <span className="login-preview-badge login-preview-badge--erro">
                    R$ 3.420,00
                  </span>
                </div>

                <ul className="login-preview-lista">
                  {PREVIEW_DEVEDORES.map((item) => (
                    <li key={item.pos} className="login-preview-lista-item">
                      <div className="login-preview-item-esq">
                        <span className="login-preview-rank">{item.pos}</span>
                        <div className="login-preview-item-texto">
                          <strong>{item.nome}</strong>
                          <span>{item.telefone}</span>
                        </div>
                      </div>
                      <span className="login-preview-valor-erro">{item.valor}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="login-preview-card">
                <div className="login-preview-card-header">
                  <div className="login-preview-card-titulo-grupo">
                    <span className="login-preview-card-icone login-preview-card-icone--primario">
                      <i className="fa-solid fa-clock-rotate-left" />
                    </span>
                    <span className="login-preview-card-titulo">Últimas Movimentações</span>
                  </div>
                  <span className="login-preview-badge login-preview-badge--neutro">
                    Hoje
                  </span>
                </div>

                <ul className="login-preview-lista">
                  {PREVIEW_MOVIMENTACOES.map((mov) => (
                    <li
                      key={`${mov.tipo}-${mov.cliente}`}
                      className="login-preview-lista-item"
                    >
                      <div className="login-preview-item-esq">
                        <span
                          className={`login-preview-mov-icone login-preview-mov-icone--${mov.tom}`}
                        >
                          <i className={mov.icone} />
                        </span>
                        <div className="login-preview-item-texto">
                          <strong>{mov.tipo}</strong>
                          <span>{mov.cliente}</span>
                        </div>
                      </div>
                      <div className="login-preview-mov-dir">
                        <strong className={`login-preview-mov-valor--${mov.tom}`}>
                          {mov.valor}
                        </strong>
                        <span>{mov.status}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="login-vitrine-conteudo">
          <div className="login-vitrine-selos">
            <span className="login-vitrine-selo">PDV Ágil</span>
            <span className="login-vitrine-selo">Crediário Inteligente</span>
            <span className="login-vitrine-selo">Alerta de Estoque</span>
          </div>

          <p className="login-vitrine-chamada">
            Chega de caderninho perdido: veja{' '}
            <span className="login-vitrine-destaque">quem deve, quanto entrou hoje</span>{' '}
            e o que falta repor em segundos.
          </p>

          <p className="login-vitrine-resumo">
            O Kred centraliza vendas à vista e no fiado, amortiza saldos
            automaticamente e mantém o caixa da sua loja sob controle.
          </p>
        </div>
      </aside>

      <RecuperarSenhaModal
        aberto={modalRecuperacaoAberto}
        aoFechar={() => setModalRecuperacaoAberto(false)}
      />
    </main>
  );
}

export default LoginPage;
