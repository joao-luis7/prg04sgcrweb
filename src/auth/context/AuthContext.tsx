import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import {
  registrarManipuladorSessaoExpirada,
  registrarProvedorToken,
} from '../../infrastructure/api/api-client.ts';
import {
  limparSessao,
  obterSessao,
  obterTokenSessao,
  salvarSessao,
} from '../services/auth-storage.ts';
import type {
  AuthResponseDTO,
  FuncionarioResponseDTO,
  SessaoAutenticacao,
} from '../types/auth-types.ts';

registrarProvedorToken(obterTokenSessao);

/**
 * Contrato exposto pelo contexto global de autenticação.
 */
export interface AuthContextValor {
  token: string | null;
  funcionario: FuncionarioResponseDTO | null;
  autenticado: boolean;
  avisoSessaoExpirada: string;
  entrar: (respostaAutenticacao: AuthResponseDTO) => void;
  sair: () => void;
  atualizarFuncionarioSessao: (funcionarioAtualizado: FuncionarioResponseDTO) => void;
  encerrarSessaoComAviso: (mensagem: string) => void;
  limparAvisoSessaoExpirada: () => void;
}

/**
 * Propriedades aceitas pelo provedor AuthProvider.
 */
export interface AuthProviderProps {
  children: ReactNode;
}

const AuthContext = createContext<AuthContextValor | undefined>(undefined);

/**
 * Provedor global de sessão sincronizado com o sessionStorage.
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const [sessao, setSessao] = useState<SessaoAutenticacao | null>(() => obterSessao());
  const [avisoSessaoExpirada, setAvisoSessaoExpirada] = useState<string>('');
  const sessaoAtivaRef = useRef<boolean>(sessao !== null);

  useEffect(() => {
    registrarManipuladorSessaoExpirada(() => {
      if (!sessaoAtivaRef.current) {
        return;
      }
      sessaoAtivaRef.current = false;
      limparSessao();
      setSessao(null);
      setAvisoSessaoExpirada('Sua sessão expirou. Faça login novamente.');
    });

    return () => {
      registrarManipuladorSessaoExpirada(null);
    };
  }, []);

  const entrar = useCallback((respostaAutenticacao: AuthResponseDTO): void => {
    const novaSessao: SessaoAutenticacao = {
      token: respostaAutenticacao.token,
      funcionario: respostaAutenticacao.funcionario,
    };
    const sessaoSalva = salvarSessao(novaSessao);
    sessaoAtivaRef.current = true;
    setSessao(sessaoSalva);
    setAvisoSessaoExpirada('');
  }, []);

  const sair = useCallback((): void => {
    sessaoAtivaRef.current = false;
    limparSessao();
    setSessao(null);
    setAvisoSessaoExpirada('');
  }, []);

  const atualizarFuncionarioSessao = useCallback(
    (funcionarioAtualizado: FuncionarioResponseDTO): void => {
      if (!sessao) {
        return;
      }
      if (!funcionarioAtualizado.ativo) {
        sessaoAtivaRef.current = false;
        limparSessao();
        setSessao(null);
        return;
      }
      const sessaoAtualizada = salvarSessao({
        token: sessao.token,
        funcionario: funcionarioAtualizado,
      });
      setSessao(sessaoAtualizada);
    },
    [sessao]
  );

  const encerrarSessaoComAviso = useCallback((mensagem: string): void => {
    sessaoAtivaRef.current = false;
    limparSessao();
    setSessao(null);
    setAvisoSessaoExpirada(mensagem);
  }, []);

  const limparAvisoSessaoExpirada = useCallback((): void => {
    setAvisoSessaoExpirada('');
  }, []);

  const token = sessao?.token ?? null;
  const funcionario = sessao?.funcionario ?? null;
  const autenticado = Boolean(token && funcionario && funcionario.ativo);

  const valorContexto = useMemo<AuthContextValor>(
    () => ({
      token,
      funcionario,
      autenticado,
      avisoSessaoExpirada,
      entrar,
      sair,
      atualizarFuncionarioSessao,
      encerrarSessaoComAviso,
      limparAvisoSessaoExpirada,
    }),
    [
      token,
      funcionario,
      autenticado,
      avisoSessaoExpirada,
      entrar,
      sair,
      atualizarFuncionarioSessao,
      encerrarSessaoComAviso,
      limparAvisoSessaoExpirada,
    ]
  );

  return (
    <AuthContext.Provider value={valorContexto}>{children}</AuthContext.Provider>
  );
}

/**
 * Hook para acessar e manipular a sessão do funcionário autenticado.
 */
export function useAuth(): AuthContextValor {
  const contexto = useContext(AuthContext);
  if (contexto === undefined) {
    throw new Error('useAuth deve ser utilizado dentro de um AuthProvider.');
  }

  return contexto;
}
