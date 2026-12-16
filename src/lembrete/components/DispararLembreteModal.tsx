import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import { Modal } from '../../infrastructure/components/Modal.tsx';
import {
  extrairMensagemErroApi,
  formatarMoedaBRL,
  formatarTelefoneBR,
  limparErroCampo,
  mapearErrosCamposApi,
} from '../../infrastructure/utils/formatadores.ts';
import {
  dispararLembrete,
  ehLinkWhatsAppSeguro,
  gerarMensagemPadraoLembrete,
  salvarLembretePendente,
} from '../services/lembrete-service.ts';
import {
  OPCOES_CANAL_LEMBRETE,
  type CanalLembrete,
  type ClienteElegivelLembreteDTO,
  type LembreteResponseDTO,
} from '../types/lembrete-types.ts';

const LIMITE_MENSAGEM = 500;

export type ModoConclusaoLembrete = 'disparado' | 'salvo';

export interface DispararLembreteModalProps {
  aberto: boolean;
  clientesElegiveis: ClienteElegivelLembreteDTO[];
  clienteInicial: ClienteElegivelLembreteDTO | null;
  aoFechar: () => void;
  aoConcluirSucesso: (
    lembrete: LembreteResponseDTO,
    modo: ModoConclusaoLembrete
  ) => void;
}

export function DispararLembreteModal({
  aberto,
  clientesElegiveis,
  clienteInicial,
  aoFechar,
  aoConcluirSucesso,
}: DispararLembreteModalProps) {
  const [clienteSelecionadoId, definirClienteSelecionadoId] = useState<string>('');
  const [canal, definirCanal] = useState<CanalLembrete>('WHATSAPP');
  const [mensagem, definirMensagem] = useState<string>('');
  const [enviando, definirEnviando] = useState<boolean>(false);
  const [erroGeral, definirErroGeral] = useState<string | null>(null);
  const [errosCampos, definirErrosCampos] = useState<Record<string, string>>({});
  const [lembreteConfirmado, definirLembreteConfirmado] =
    useState<LembreteResponseDTO | null>(null);
  const abertoAnteriorRef = useRef<boolean>(false);

  useEffect(() => {
    const abriuAgora = aberto && !abertoAnteriorRef.current;
    abertoAnteriorRef.current = aberto;

    if (!abriuAgora) {
      return;
    }

    definirErroGeral(null);
    definirErrosCampos({});
    definirLembreteConfirmado(null);
    definirCanal('WHATSAPP');

    if (clienteInicial) {
      definirClienteSelecionadoId(String(clienteInicial.clienteId));
      definirMensagem(gerarMensagemPadraoLembrete(clienteInicial));
    } else if (clientesElegiveis.length > 0) {
      const primeiro = clientesElegiveis[0];
      definirClienteSelecionadoId(String(primeiro.clienteId));
      definirMensagem(gerarMensagemPadraoLembrete(primeiro));
    } else {
      definirClienteSelecionadoId('');
      definirMensagem('');
    }
  }, [aberto, clienteInicial, clientesElegiveis]);

  const clienteAtual =
    (clienteInicial && String(clienteInicial.clienteId) === clienteSelecionadoId
      ? clienteInicial
      : clientesElegiveis.find(
          (item) => String(item.clienteId) === clienteSelecionadoId
        )) ?? null;

  function lidarComMudancaCliente(novoId: string): void {
    definirClienteSelecionadoId(novoId);
    definirErrosCampos((anterior) => limparErroCampo(anterior, 'clienteId'));
    const encontrado = clientesElegiveis.find(
      (item) => String(item.clienteId) === novoId
    );
    if (encontrado) {
      definirMensagem(gerarMensagemPadraoLembrete(encontrado));
    }
  }

  function validarFormulario(): boolean {
    const novosErros: Record<string, string> = {};
    if (!clienteSelecionadoId) {
      novosErros.clienteId = 'Selecione um cliente elegível.';
    }
    const textoLimpo = mensagem.trim();
    if (!textoLimpo) {
      novosErros.mensagem = 'Informe a mensagem do lembrete.';
    } else if (textoLimpo.length > LIMITE_MENSAGEM) {
      novosErros.mensagem = `A mensagem deve ter no máximo ${LIMITE_MENSAGEM} caracteres.`;
    }

    definirErrosCampos(novosErros);
    return Object.keys(novosErros).length === 0;
  }

  async function executarEnvio(modo: ModoConclusaoLembrete): Promise<void> {
    definirErroGeral(null);
    if (!validarFormulario()) {
      return;
    }

    definirEnviando(true);
    try {
      const payload = {
        clienteId: Number(clienteSelecionadoId),
        canal,
        mensagem: mensagem.trim(),
      };

      const resultado =
        modo === 'disparado'
          ? await dispararLembrete(payload)
          : await salvarLembretePendente(payload);

      aoConcluirSucesso(resultado, modo);

      if (
        modo === 'disparado' &&
        resultado.canal === 'WHATSAPP' &&
        ehLinkWhatsAppSeguro(resultado.linkWhatsApp)
      ) {
        definirLembreteConfirmado(resultado);
      } else {
        aoFechar();
      }
    } catch (erro: unknown) {
      definirErroGeral(
        extrairMensagemErroApi(erro, 'Não foi possível registrar o lembrete.')
      );
      definirErrosCampos(mapearErrosCamposApi(erro));
    } finally {
      definirEnviando(false);
    }
  }

  function lidarComSubmit(evento: FormEvent<HTMLFormElement>): void {
    evento.preventDefault();
    void executarEnvio('disparado');
  }

  const linkWhatsAppConfirmado =
    lembreteConfirmado && ehLinkWhatsAppSeguro(lembreteConfirmado.linkWhatsApp)
      ? lembreteConfirmado.linkWhatsApp
      : null;

  const rodape = linkWhatsAppConfirmado ? (
    <div className="lembrete-modal-acoes">
      <button
        type="button"
        className="sgcr-btn-neutral"
        onClick={aoFechar}
      >
        Fechar
      </button>
      <a
        href={linkWhatsAppConfirmado}
        target="_blank"
        rel="noopener noreferrer"
        className="sgcr-btn-primary"
      >
        <i className="fa-brands fa-whatsapp" aria-hidden="true" />
        <span>Abrir no WhatsApp</span>
      </a>
    </div>
  ) : (
    <div className="lembrete-modal-acoes">
      <button
        type="button"
        className="sgcr-btn-neutral"
        onClick={aoFechar}
        disabled={enviando}
      >
        Cancelar
      </button>
      <button
        type="button"
        className="sgcr-btn-neutral"
        onClick={() => void executarEnvio('salvo')}
        disabled={enviando || (clientesElegiveis.length === 0 && !clienteInicial)}
      >
        Salvar pendente
      </button>
      <button
        type="submit"
        form="form-disparar-lembrete"
        className="sgcr-btn-primary"
        disabled={enviando || (clientesElegiveis.length === 0 && !clienteInicial)}
      >
        <i className="fa-solid fa-paper-plane" aria-hidden="true" />
        <span>{enviando ? 'Disparando...' : 'Confirmar e disparar'}</span>
      </button>
    </div>
  );

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      titulo="Disparar lembrete"
      subtitulo="Revise o canal e a mensagem antes de enviar ao cliente."
      icone="fa-solid fa-paper-plane"
      varianteIcone="primario"
      tamanho="md"
      bloqueado={enviando}
      rodape={rodape}
    >
      {linkWhatsAppConfirmado && lembreteConfirmado ? (
        <div className="lembrete-confirmacao-whatsapp">
          <p className="lembrete-confirmacao-titulo">
            Lembrete #{lembreteConfirmado.id} registrado com sucesso!
          </p>
          <p className="lembrete-confirmacao-texto">
            Clique no botão abaixo para abrir a conversa de{' '}
            <strong>{lembreteConfirmado.nomeCliente}</strong> no WhatsApp com a
            mensagem já preenchida.
          </p>
        </div>
      ) : (
        <form
          id="form-disparar-lembrete"
          className="lembrete-formulario"
          onSubmit={lidarComSubmit}
          noValidate
        >
          {erroGeral && <AlertaErro mensagem={erroGeral} />}

          {clientesElegiveis.length === 0 && !clienteInicial ? (
            <p className="lembrete-estado-vazio">
              Não há clientes elegíveis com saldo devedor em aberto no momento.
            </p>
          ) : (
            <>
              <div className="lembrete-campo">
                <label htmlFor="lembrete-cliente" className="lembrete-label">
                  Cliente elegível
                </label>
                <select
                  id="lembrete-cliente"
                  className="lembrete-select"
                  value={clienteSelecionadoId}
                  onChange={(evento) => lidarComMudancaCliente(evento.target.value)}
                  disabled={enviando || Boolean(clienteInicial)}
                  required
                >
                  <option value="">Selecione um cliente...</option>
                  {clienteInicial &&
                    !clientesElegiveis.some(
                      (c) => c.clienteId === clienteInicial.clienteId
                    ) && (
                      <option value={String(clienteInicial.clienteId)}>
                        {clienteInicial.nomeCliente} —{' '}
                        {formatarMoedaBRL(clienteInicial.saldoDevedor)}
                      </option>
                    )}
                  {clientesElegiveis.map((item) => (
                    <option key={item.clienteId} value={String(item.clienteId)}>
                      {item.nomeCliente} — {formatarMoedaBRL(item.saldoDevedor)}
                      {item.inadimplente ? ' (Inadimplente)' : ''}
                    </option>
                  ))}
                </select>
                {errosCampos.clienteId && (
                  <span className="lembrete-erro-campo">{errosCampos.clienteId}</span>
                )}
              </div>

              {clienteAtual && (
                <div className="lembrete-resumo-cliente">
                  <div>
                    <span className="lembrete-rotulo-micro">CLIENTE SELECIONADO</span>
                    <p className="lembrete-destinatario-nome">
                      {clienteAtual.nomeCliente}
                    </p>
                    <p className="lembrete-destinatario-telefone sgcr-texto-tabular">
                      {formatarTelefoneBR(clienteAtual.telefone)} · Saldo:{' '}
                      <strong>{formatarMoedaBRL(clienteAtual.saldoDevedor)}</strong>
                    </p>
                  </div>
                  {clienteAtual.inadimplente && (
                    <span className="lembrete-badge lembrete-badge--urgente">
                      Inadimplente ({clienteAtual.diasEmAtraso}d)
                    </span>
                  )}
                </div>
              )}

              <div className="lembrete-campo">
                <label htmlFor="lembrete-canal" className="lembrete-label">
                  Canal de envio
                </label>
                <select
                  id="lembrete-canal"
                  className="lembrete-select"
                  value={canal}
                  onChange={(evento) =>
                    definirCanal(evento.target.value as CanalLembrete)
                  }
                  disabled={enviando}
                >
                  {OPCOES_CANAL_LEMBRETE.map((opcao) => (
                    <option key={opcao.valor} value={opcao.valor}>
                      {opcao.rotulo}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lembrete-campo">
                <div className="lembrete-campo-cabecalho">
                  <label htmlFor="lembrete-mensagem" className="lembrete-label">
                    Mensagem
                  </label>
                  <span className="lembrete-contador sgcr-texto-tabular">
                    {mensagem.length}/{LIMITE_MENSAGEM}
                  </span>
                </div>
                <textarea
                  id="lembrete-mensagem"
                  className="lembrete-textarea"
                  rows={4}
                  maxLength={LIMITE_MENSAGEM}
                  value={mensagem}
                  onChange={(evento) => {
                    definirMensagem(evento.target.value);
                    definirErrosCampos((anterior) =>
                      limparErroCampo(anterior, 'mensagem')
                    );
                  }}
                  disabled={enviando}
                  required
                />
                {errosCampos.mensagem && (
                  <span className="lembrete-erro-campo">{errosCampos.mensagem}</span>
                )}
              </div>
            </>
          )}
        </form>
      )}
    </Modal>
  );
}
