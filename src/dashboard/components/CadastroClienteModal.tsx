import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import { cadastrarCliente } from '../../cliente/services/cliente-service.ts';
import type {
  ClienteRequestDTO,
  ClienteResponseDTO,
} from '../../cliente/types/cliente-types.ts';
import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import { Modal } from '../../infrastructure/components/Modal.tsx';
import {
  extrairDigitosTelefone,
  extrairMensagemErroApi,
  formatarTelefoneBR,
  limparErroCampo,
  mapearErrosCamposApi,
} from '../../infrastructure/utils/formatadores.ts';

export interface CadastroClienteModalProps {
  aberto: boolean;
  aoFechar: () => void;
  aoCadastrarSucesso: (cliente: ClienteResponseDTO) => void;
  aoCadastrarEVender: (cliente: ClienteResponseDTO) => void;
}

type ModoEnvioCadastro = 'apenas_cadastrar' | 'cadastrar_e_vender';

interface CamposCadastroCliente {
  nome: string;
  telefone: string;
  rua: string;
  numero: string;
  bairro: string;
  pontoReferencia: string;
}

const CAMPOS_INICIAIS: CamposCadastroCliente = {
  nome: '',
  telefone: '',
  rua: '',
  numero: '',
  bairro: '',
  pontoReferencia: '',
};

function formatarMascaraTelefone(valor: string): string {
  const digitos = extrairDigitosTelefone(valor);
  if (digitos.length <= 2) {
    return digitos;
  }
  if (digitos.length <= 7) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
  }
  return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
}

/**
 * Modal de cadastro rápido de cliente com endereço opcional e fluxo direto para venda.
 */
export function CadastroClienteModal({
  aberto,
  aoFechar,
  aoCadastrarSucesso,
  aoCadastrarEVender,
}: CadastroClienteModalProps) {
  const idBase = useId();
  const [campos, setCampos] = useState<CamposCadastroCliente>(CAMPOS_INICIAIS);
  const [enderecoAberto, setEnderecoAberto] = useState(false);
  const [modoEnvio, setModoEnvio] = useState<ModoEnvioCadastro | null>(null);
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [errosCampos, setErrosCampos] = useState<Record<string, string>>({});
  const [clienteCadastrado, setClienteCadastrado] = useState<ClienteResponseDTO | null>(null);

  const salvando = modoEnvio !== null;

  function atualizarCampo(
    campo: keyof CamposCadastroCliente,
    valor: string,
    chaveErro: string = campo
  ): void {
    setCampos((anterior) => ({ ...anterior, [campo]: valor }));
    setErrosCampos((anterior) => limparErroCampo(anterior, chaveErro));
  }

  function resetarFormulario(): void {
    setCampos(CAMPOS_INICIAIS);
    setEnderecoAberto(false);
    setModoEnvio(null);
    setErroGeral(null);
    setErrosCampos({});
    setClienteCadastrado(null);
  }

  async function executarCadastro(modo: ModoEnvioCadastro): Promise<void> {
    if (salvando) {
      return;
    }

    setErroGeral(null);
    setErrosCampos({});

    const errosValidacao: Record<string, string> = {};
    const nomeLimpo = campos.nome.trim();
    if (nomeLimpo.length < 2 || nomeLimpo.length > 120) {
      errosValidacao.nome = 'O nome do cliente deve ter entre 2 e 120 caracteres.';
    }

    const digitosTelefone = extrairDigitosTelefone(campos.telefone);
    if (digitosTelefone.length !== 11) {
      errosValidacao.telefone =
        'O telefone deve conter 11 dígitos numéricos (DDD + número).';
    }

    const ruaLimpa = campos.rua.trim();
    const numeroLimpo = campos.numero.trim();
    const bairroLimpo = campos.bairro.trim();
    const referenciaLimpa = campos.pontoReferencia.trim();
    const possuiAlgumDadoEndereco = Boolean(
      ruaLimpa || numeroLimpo || bairroLimpo || referenciaLimpa
    );

    if (possuiAlgumDadoEndereco) {
      if (ruaLimpa.length < 2 || ruaLimpa.length > 150) {
        errosValidacao['endereco.rua'] = 'A rua deve ter entre 2 e 150 caracteres.';
      }
      if (numeroLimpo.length < 1 || numeroLimpo.length > 20) {
        errosValidacao['endereco.numero'] = 'O número é obrigatório (máximo 20 caracteres).';
      }
      if (bairroLimpo.length < 2 || bairroLimpo.length > 100) {
        errosValidacao['endereco.bairro'] = 'O bairro deve ter entre 2 e 100 caracteres.';
      }
    }

    if (Object.keys(errosValidacao).length > 0) {
      setErrosCampos(errosValidacao);
      if (Object.keys(errosValidacao).some((chave) => chave.startsWith('endereco.'))) {
        setEnderecoAberto(true);
      }
      return;
    }

    const payload: ClienteRequestDTO = {
      nome: nomeLimpo,
      telefone: digitosTelefone,
      ativo: true,
      endereco: possuiAlgumDadoEndereco
        ? {
            rua: ruaLimpa,
            numero: numeroLimpo,
            bairro: bairroLimpo,
            pontoReferencia: referenciaLimpa || null,
          }
        : null,
    };

    setModoEnvio(modo);

    try {
      const clienteCriado = await cadastrarCliente(payload);
      aoCadastrarSucesso(clienteCriado);

      if (modo === 'cadastrar_e_vender') {
        aoCadastrarEVender(clienteCriado);
      } else {
        setClienteCadastrado(clienteCriado);
      }
    } catch (erro: unknown) {
      const errosMapeados = mapearErrosCamposApi(erro);
      setErrosCampos(errosMapeados);

      if (Object.keys(errosMapeados).some((campo) => campo.startsWith('endereco.'))) {
        setEnderecoAberto(true);
      }

      setErroGeral(
        extrairMensagemErroApi(
          erro,
          'Não foi possível cadastrar o cliente. Verifique os dados informados.'
        )
      );
    } finally {
      setModoEnvio(null);
    }
  }

  function lidarComEnvio(evento: FormEvent<HTMLFormElement>): void {
    evento.preventDefault();
    void executarCadastro('apenas_cadastrar');
  }

  if (clienteCadastrado !== null) {
    return (
      <Modal
        aberto={aberto}
        aoFechar={aoFechar}
        tamanho="md"
        titulo="Cliente cadastrado!"
      >
        <div className="dash-sucesso-cliente">
          <div className="dash-sucesso-icone" aria-hidden="true">
            <i className="fa-solid fa-circle-check" />
          </div>

          <p className="sgcr-subtitle">
            O cliente já está disponível para novas vendas no crediário.
          </p>

          <div className="dash-resumo-cliente">
            <div className="dash-linha-entre">
              <strong className="dash-resumo-cliente-nome">{clienteCadastrado.nome}</strong>
              <span className="dash-badge-sucesso">Em dia</span>
            </div>

            <div className="dash-linha-entre">
              <span className="sgcr-mono-sm dash-linha-subtitulo">
                <i className="fa-solid fa-phone" aria-hidden="true" />{' '}
                {formatarTelefoneBR(clienteCadastrado.telefone)}
              </span>
              <span className="dash-linha-subtitulo">ID #{clienteCadastrado.id}</span>
            </div>

            {clienteCadastrado.endereco && (
              <p className="dash-linha-subtitulo">
                <i className="fa-solid fa-location-dot" aria-hidden="true" />{' '}
                {clienteCadastrado.endereco.rua}, {clienteCadastrado.endereco.numero} —{' '}
                {clienteCadastrado.endereco.bairro}
              </p>
            )}
          </div>

          <div className="dash-acoes-empilhadas">
            <button
              type="button"
              className="sgcr-btn-primary"
              onClick={resetarFormulario}
            >
              <i className="fa-solid fa-user-plus" aria-hidden="true" />
              <span>Cadastrar outro cliente</span>
            </button>

            <button
              type="button"
              className="sgcr-btn-neutral"
              onClick={aoFechar}
            >
              Voltar ao Menu principal
            </button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      bloqueado={salvando}
      tamanho="md"
      titulo="Cadastro de cliente"
    >
      <AlertaErro mensagem={erroGeral} />

      <form className="sgcr-formulario" onSubmit={lidarComEnvio} noValidate>
        <div className="sgcr-campo">
          <label htmlFor={`${idBase}-nome`} className="sgcr-label">
            Nome
          </label>
          <input
            id={`${idBase}-nome`}
            type="text"
            className={`sgcr-input dash-input-pill${
              errosCampos.nome ? ' sgcr-input--invalido' : ''
            }`}
            placeholder="Nome completo do cliente"
            value={campos.nome}
            onChange={(e) => atualizarCampo('nome', e.target.value)}
            required
            minLength={2}
            maxLength={120}
            disabled={salvando}
          />
          {errosCampos.nome && <span className="dash-erro-campo">{errosCampos.nome}</span>}
        </div>

        <div className="sgcr-campo">
          <label htmlFor={`${idBase}-telefone`} className="sgcr-label">
            Telefone
          </label>
          <input
            id={`${idBase}-telefone`}
            type="tel"
            inputMode="numeric"
            className={`sgcr-input dash-input-pill${
              errosCampos.telefone ? ' sgcr-input--invalido' : ''
            }`}
            placeholder="(00) 90000-0000"
            value={campos.telefone}
            onChange={(e) =>
              atualizarCampo('telefone', formatarMascaraTelefone(e.target.value))
            }
            maxLength={15}
            required
            disabled={salvando}
          />
          {errosCampos.telefone && (
            <span className="dash-erro-campo">{errosCampos.telefone}</span>
          )}
        </div>

        <div className="dash-bloco-endereco">
          <button
            type="button"
            className="dash-toggle-endereco"
            aria-expanded={enderecoAberto}
            onClick={() => setEnderecoAberto((abertoAtual) => !abertoAtual)}
            disabled={salvando}
          >
            <span>Adicionar endereço (opcional)</span>
            <i
              className={`fa-solid ${enderecoAberto ? 'fa-chevron-up' : 'fa-chevron-down'}`}
              aria-hidden="true"
            />
          </button>

          {enderecoAberto && (
            <div className="dash-endereco-campos">
              <div className="sgcr-campo">
                <label htmlFor={`${idBase}-rua`} className="sgcr-label">
                  Rua
                </label>
                <input
                  id={`${idBase}-rua`}
                  type="text"
                  className={`sgcr-input dash-input-pill${
                    errosCampos['endereco.rua'] ? ' sgcr-input--invalido' : ''
                  }`}
                  placeholder="Nome da rua"
                  value={campos.rua}
                  onChange={(e) => atualizarCampo('rua', e.target.value, 'endereco.rua')}
                  maxLength={150}
                  disabled={salvando}
                />
                {errosCampos['endereco.rua'] && (
                  <span className="dash-erro-campo">{errosCampos['endereco.rua']}</span>
                )}
              </div>

              <div className="dash-grid-dupla">
                <div className="sgcr-campo">
                  <label htmlFor={`${idBase}-numero`} className="sgcr-label">
                    Número
                  </label>
                  <input
                    id={`${idBase}-numero`}
                    type="text"
                    className={`sgcr-input dash-input-pill${
                      errosCampos['endereco.numero'] ? ' sgcr-input--invalido' : ''
                    }`}
                    placeholder="Ex: 245"
                    value={campos.numero}
                    onChange={(e) =>
                      atualizarCampo('numero', e.target.value, 'endereco.numero')
                    }
                    maxLength={20}
                    disabled={salvando}
                  />
                  {errosCampos['endereco.numero'] && (
                    <span className="dash-erro-campo">{errosCampos['endereco.numero']}</span>
                  )}
                </div>

                <div className="sgcr-campo">
                  <label htmlFor={`${idBase}-bairro`} className="sgcr-label">
                    Bairro
                  </label>
                  <input
                    id={`${idBase}-bairro`}
                    type="text"
                    className={`sgcr-input dash-input-pill${
                      errosCampos['endereco.bairro'] ? ' sgcr-input--invalido' : ''
                    }`}
                    placeholder="Ex: Centro"
                    value={campos.bairro}
                    onChange={(e) =>
                      atualizarCampo('bairro', e.target.value, 'endereco.bairro')
                    }
                    maxLength={100}
                    disabled={salvando}
                  />
                  {errosCampos['endereco.bairro'] && (
                    <span className="dash-erro-campo">{errosCampos['endereco.bairro']}</span>
                  )}
                </div>
              </div>

              <div className="sgcr-campo">
                <label htmlFor={`${idBase}-referencia`} className="sgcr-label">
                  Ponto de referência (opcional)
                </label>
                <input
                  id={`${idBase}-referencia`}
                  type="text"
                  className="sgcr-input dash-input-pill"
                  placeholder="Próximo à praça, portão verde..."
                  value={campos.pontoReferencia}
                  onChange={(e) => atualizarCampo('pontoReferencia', e.target.value)}
                  maxLength={150}
                  disabled={salvando}
                />
              </div>
            </div>
          )}
        </div>

        <div className="dash-acoes-empilhadas">
          <button
            type="button"
            className="sgcr-btn-primary"
            onClick={() => void executarCadastro('cadastrar_e_vender')}
            disabled={salvando}
          >
            <i className="fa-solid fa-user-plus" aria-hidden="true" />
            <span>
              {modoEnvio === 'cadastrar_e_vender'
                ? 'Cadastrando...'
                : 'Cadastrar cliente e registrar nova venda'}
            </span>
          </button>

          <button
            type="submit"
            className="sgcr-btn-neutral"
            disabled={salvando}
          >
            {modoEnvio === 'apenas_cadastrar'
              ? 'Cadastrando...'
              : 'Apenas cadastrar cliente'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
