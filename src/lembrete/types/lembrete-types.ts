export type CanalLembrete = 'WHATSAPP' | 'TELEFONE' | 'PRESENCIAL' | 'OUTRO';

export type StatusLembrete = 'PENDENTE' | 'ENVIADO' | 'CANCELADO';

export type FiltroStatusLembrete = 'TODOS' | StatusLembrete;

export interface ClienteElegivelLembreteDTO {
  clienteId: number;
  nomeCliente: string;
  telefone: string;
  saldoDevedor: number;
  inadimplente: boolean;
  diasEmAtraso: number;
  ultimoLembreteEm: string | null;
}

export interface LembreteRequestDTO {
  clienteId: number;
  canal: CanalLembrete;
  mensagem: string;
}

export interface LembreteResponseDTO {
  id: number;
  clienteId: number;
  nomeCliente: string;
  telefoneCliente: string;
  funcionarioId: number;
  nomeFuncionario: string;
  valorCobrado: number;
  diasEmAtrasoSnapshot: number;
  mensagem: string;
  canal: CanalLembrete;
  status: StatusLembrete;
  dataCriacao: string;
  dataEnvio: string | null;
  linkWhatsApp: string | null;
}

export interface OpcaoCanalLembrete {
  valor: CanalLembrete;
  rotulo: string;
}

export interface OpcaoFiltroStatusLembrete {
  valor: FiltroStatusLembrete;
  rotulo: string;
}

export const OPCOES_CANAL_LEMBRETE: OpcaoCanalLembrete[] = [
  { valor: 'WHATSAPP', rotulo: 'WhatsApp' },
  { valor: 'TELEFONE', rotulo: 'Telefone' },
  { valor: 'PRESENCIAL', rotulo: 'Presencial' },
  { valor: 'OUTRO', rotulo: 'Outro' },
];

export const OPCOES_FILTRO_STATUS_LEMBRETE: OpcaoFiltroStatusLembrete[] = [
  { valor: 'TODOS', rotulo: 'Todos' },
  { valor: 'PENDENTE', rotulo: 'Pendente' },
  { valor: 'ENVIADO', rotulo: 'Enviado' },
  { valor: 'CANCELADO', rotulo: 'Cancelado' },
];
