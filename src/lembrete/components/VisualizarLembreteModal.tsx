import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import { Modal } from '../../infrastructure/components/Modal.tsx';
import {
  formatarDataHoraBR,
  formatarMoedaBRL,
  formatarTelefoneBR,
} from '../../infrastructure/utils/formatadores.ts';
import {
  ehLinkWhatsAppSeguro,
  obterRotuloCanalLembrete,
  obterRotuloStatusLembrete,
} from '../services/lembrete-service.ts';
import type { LembreteResponseDTO } from '../types/lembrete-types.ts';

export interface VisualizarLembreteModalProps {
  aberto: boolean;
  lembrete: LembreteResponseDTO | null;
  carregando: boolean;
  processandoAcao: boolean;
  erro: string | null;
  aoRecarregar: () => void;
  aoFechar: () => void;
  aoDispararPendente: (lembrete: LembreteResponseDTO) => void;
  aoCancelarPendente: (lembrete: LembreteResponseDTO) => void;
}

export function VisualizarLembreteModal({
  aberto,
  lembrete,
  carregando,
  processandoAcao,
  erro,
  aoRecarregar,
  aoFechar,
  aoDispararPendente,
  aoCancelarPendente,
}: VisualizarLembreteModalProps) {
  const ehPendente = lembrete?.status === 'PENDENTE';
  const linkSeguro =
    lembrete?.canal === 'WHATSAPP' && ehLinkWhatsAppSeguro(lembrete.linkWhatsApp)
      ? lembrete.linkWhatsApp
      : null;

  const rodape = (
    <div className="lembrete-modal-acoes">
      <button
        type="button"
        className="sgcr-btn sgcr-btn--secundario"
        onClick={aoFechar}
        disabled={processandoAcao}
      >
        Fechar
      </button>

      {lembrete && ehPendente && (
        <>
          <button
            type="button"
            className="sgcr-btn sgcr-btn--perigo-suave"
            onClick={() => aoCancelarPendente(lembrete)}
            disabled={processandoAcao}
          >
            <i className="fa-solid fa-ban" aria-hidden="true" />
            <span>Cancelar</span>
          </button>
          <button
            type="button"
            className="sgcr-btn sgcr-btn--primario"
            onClick={() => aoDispararPendente(lembrete)}
            disabled={processandoAcao}
          >
            <i className="fa-solid fa-paper-plane" aria-hidden="true" />
            <span>{processandoAcao ? 'Disparando...' : 'Disparar agora'}</span>
          </button>
        </>
      )}

      {linkSeguro && (
        <a
          href={linkSeguro}
          target="_blank"
          rel="noopener noreferrer"
          className="sgcr-btn sgcr-btn--primario"
        >
          <i className="fa-brands fa-whatsapp" aria-hidden="true" />
          <span>Abrir WhatsApp</span>
        </a>
      )}
    </div>
  );

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      titulo="Detalhes do lembrete"
      subtitulo={lembrete ? `Lembrete #${lembrete.id}` : 'Carregando informações'}
      icone="fa-regular fa-bell"
      varianteIcone={lembrete && lembrete.diasEmAtrasoSnapshot > 30 ? 'erro' : 'info'}
      tamanho="md"
      bloqueado={processandoAcao}
      rodape={rodape}
    >
      {erro && <AlertaErro mensagem={erro} aoTentarNovamente={aoRecarregar} />}

      {carregando && !lembrete && (
        <p className="lembrete-estado-carregando">Carregando detalhes do lembrete...</p>
      )}

      {lembrete && (
        <div className="lembrete-detalhes-pilha">
          <section className="lembrete-detalhe-card">
            <div className="lembrete-detalhe-cabecalho">
              <div>
                <span className="lembrete-rotulo-micro">DESTINATÁRIO</span>
                <p className="lembrete-destinatario-nome">{lembrete.nomeCliente}</p>
                <p className="lembrete-destinatario-telefone sgcr-texto-tabular">
                  {formatarTelefoneBR(lembrete.telefoneCliente)}
                </p>
              </div>
              <span
                className={`lembrete-badge lembrete-badge--${lembrete.status.toLowerCase()}`}
              >
                {obterRotuloStatusLembrete(lembrete.status)}
              </span>
            </div>
          </section>

          <section className="lembrete-detalhe-metadados">
            <div>
              <span className="lembrete-rotulo-micro">CANAL</span>
              <p className="lembrete-meta-valor">{obterRotuloCanalLembrete(lembrete.canal)}</p>
            </div>
            <div>
              <span className="lembrete-rotulo-micro">VALOR COBRADO</span>
              <p className="lembrete-meta-valor sgcr-texto-tabular">
                {formatarMoedaBRL(lembrete.valorCobrado)}
              </p>
            </div>
            <div>
              <span className="lembrete-rotulo-micro">ATRASO (SNAPSHOT)</span>
              <p className="lembrete-meta-valor sgcr-texto-tabular">
                {lembrete.diasEmAtrasoSnapshot > 0
                  ? `${lembrete.diasEmAtrasoSnapshot} dia(s)`
                  : 'No prazo'}
              </p>
            </div>
            <div>
              <span className="lembrete-rotulo-micro">CRIADO EM</span>
              <p className="lembrete-meta-valor sgcr-texto-tabular">
                {formatarDataHoraBR(lembrete.dataCriacao)}
              </p>
            </div>
            <div>
              <span className="lembrete-rotulo-micro">ENVIADO EM</span>
              <p className="lembrete-meta-valor sgcr-texto-tabular">
                {formatarDataHoraBR(lembrete.dataEnvio)}
              </p>
            </div>
            <div>
              <span className="lembrete-rotulo-micro">RESPONSÁVEL</span>
              <p className="lembrete-meta-valor">{lembrete.nomeFuncionario}</p>
            </div>
          </section>

          <section className="lembrete-detalhe-card">
            <span className="lembrete-rotulo-micro">MENSAGEM</span>
            <p className="lembrete-mensagem-texto">{lembrete.mensagem}</p>
          </section>
        </div>
      )}
    </Modal>
  );
}
