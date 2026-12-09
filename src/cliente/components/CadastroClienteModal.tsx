import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import { Modal } from '../../infrastructure/components/Modal.tsx';
import {
  extrairMensagemErroApi,
  formatarMascaraTelefone,
  formatarTelefoneBR,
  limparErroCampo,
  mapearErrosCamposApi,
} from '../../infrastructure/utils/formatadores.ts';
import '../assets/css/cliente.css';
import {
  cadastrarCliente,
  validarEMontarClienteRequest,
} from '../services/cliente-service.ts';
import type {
  CamposFormularioCliente,
  ClienteResponseDTO,
} from '../types/cliente-types.ts';
import { CamposEnderecoCliente } from './CamposEnderecoCliente.tsx';

export interface CadastroClienteModalProps {
  aberto: boolean;
  aoFechar: () => void;
  aoCadastrarSucesso: (cliente: ClienteResponseDTO) => void;
  aoCadastrarEVender: (cliente: ClienteResponseDTO) => void;
}

type ModoEnvioCadastro = 'apenas_cadastrar' | 'cadastrar_e_vender';

const CAMPOS_INICIAIS: CamposFormularioCliente = {
  nome: '',
  telefone: '',
  rua: '',
  numero: '',
  bairro: '',
  pontoReferencia: '',
};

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
  const [campos, setCampos] = useState<CamposFormularioCliente>(CAMPOS_INICIAIS);
  const [enderecoAberto, setEnderecoAberto] = useState(false);
  const [modoEnvio, setModoEnvio] = useState<ModoEnvioCadastro | null>(null);
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [errosCampos, setErrosCampos] = useState<Record<string, string>>({});
  const [clienteCadastrado, setClienteCadastrado] = useState<ClienteResponseDTO | null>(null);

  const salvando = modoEnvio !== null;

  function atualizarCampo(
    campo: keyof CamposFormularioCliente,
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

    const validacao = validarEMontarClienteRequest(campos);
    if (!validacao.valido) {
      setErrosCampos(validacao.errosCampos);
      if (validacao.possuiErroEndereco) {
        setEnderecoAberto(true);
      }
      return;
    }

    setModoEnvio(modo);

    try {
      const clienteCriado = await cadastrarCliente(validacao.payload);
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
        <div className="cliente-sucesso">
          <div className="cliente-sucesso-icone" aria-hidden="true">
            <i className="fa-solid fa-circle-check" />
          </div>

          <p className="sgcr-subtitle">
            O cliente já está disponível para novas vendas no crediário.
          </p>

          <div className="cliente-resumo">
            <div className="sgcr-linha-entre">
              <strong className="cliente-resumo-nome">{clienteCadastrado.nome}</strong>
              <span className="sgcr-badge-sucesso">Em dia</span>
            </div>

            <div className="sgcr-linha-entre">
              <span className="sgcr-mono-sm sgcr-linha-subtitulo">
                <i className="fa-solid fa-phone" aria-hidden="true" />{' '}
                {formatarTelefoneBR(clienteCadastrado.telefone)}
              </span>
              <span className="sgcr-linha-subtitulo">ID #{clienteCadastrado.id}</span>
            </div>

            {clienteCadastrado.endereco && (
              <p className="sgcr-linha-subtitulo">
                <i className="fa-solid fa-location-dot" aria-hidden="true" />{' '}
                {clienteCadastrado.endereco.rua}, {clienteCadastrado.endereco.numero} —{' '}
                {clienteCadastrado.endereco.bairro}
              </p>
            )}
          </div>

          <div className="cliente-acoes-empilhadas">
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
            className={`sgcr-input sgcr-input-pill${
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
          {errosCampos.nome && <span className="sgcr-erro-campo">{errosCampos.nome}</span>}
        </div>

        <div className="sgcr-campo">
          <label htmlFor={`${idBase}-telefone`} className="sgcr-label">
            Telefone
          </label>
          <input
            id={`${idBase}-telefone`}
            type="tel"
            inputMode="numeric"
            className={`sgcr-input sgcr-input-pill${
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
            <span className="sgcr-erro-campo">{errosCampos.telefone}</span>
          )}
        </div>

        <CamposEnderecoCliente
          idBase={idBase}
          campos={campos}
          aberto={enderecoAberto}
          desabilitado={salvando}
          errosCampos={errosCampos}
          aoAlternarAberto={() => setEnderecoAberto((abertoAtual) => !abertoAtual)}
          aoMudarCampo={atualizarCampo}
        />

        <div className="cliente-acoes-empilhadas">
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
