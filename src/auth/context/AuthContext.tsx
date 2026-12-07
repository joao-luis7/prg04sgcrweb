import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import {
  limparFuncionarioSessao,
  obterFuncionarioSessao,
  salvarFuncionarioSessao,
} from '../services/auth-storage.ts';
import type { FuncionarioResponseDTO } from '../types/auth-types.ts';

/**
 * Contrato exposto pelo contexto global de autenticação.
 */
export interface AuthContextValor {
  funcionario: FuncionarioResponseDTO | null;
  autenticado: boolean;
  entrar: (funcionarioAutenticado: FuncionarioResponseDTO) => void;
  sair: () => void;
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
  const [funcionario, setFuncionario] = useState<FuncionarioResponseDTO | null>(
    () => obterFuncionarioSessao()
  );

  const entrar = useCallback(
    (funcionarioAutenticado: FuncionarioResponseDTO): void => {
      const dadosPublicos = salvarFuncionarioSessao(funcionarioAutenticado);
      setFuncionario(dadosPublicos);
    },
    []
  );

  const sair = useCallback((): void => {
    limparFuncionarioSessao();
    setFuncionario(null);
  }, []);

  const autenticado = funcionario !== null && funcionario.ativo;

  const valorContexto = useMemo<AuthContextValor>(
    () => ({
      funcionario,
      autenticado,
      entrar,
      sair,
    }),
    [funcionario, autenticado, entrar, sair]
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
