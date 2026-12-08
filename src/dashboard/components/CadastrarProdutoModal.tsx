import { useEffect, useId, useState } from 'react';
import type { FormEvent } from 'react';
import { listarCategoriasAtivas } from '../../categoria/services/categoria-service.ts';
import type { CategoriaResponseDTO } from '../../categoria/types/categoria-types.ts';
import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import { Modal } from '../../infrastructure/components/Modal.tsx';
import {
  extrairMensagemErroApi,
  formatarMoedaBRL,
  limparErroCampo,
  mapearErrosCamposApi,
} from '../../infrastructure/utils/formatadores.ts';
import { cadastrarProduto } from '../../produto/services/produto-service.ts';
import type { ProdutoResponseDTO } from '../../produto/types/produto-types.ts';

export interface CadastrarProdutoModalProps {
  aberto: boolean;
  aoFechar: () => void;
  aoCadastrarSucesso: (produto: ProdutoResponseDTO) => void;
}

interface CamposProduto {
  nome: string;
  descricao: string;
  quantidadeEstoque: string;
  categoriaId: string;
  precoUnidade: string;
  precoCusto: string;
  margemLucro: string;
}

const CAMPOS_INICIAIS: CamposProduto = {
  nome: '',
  descricao: '',
  quantidadeEstoque: '0',
  categoriaId: '',
  precoUnidade: '',
  precoCusto: '',
  margemLucro: '40',
};

/**
 * Modal de cadastro rápido de produto em 2 colunas com Calculadora de Lucro em tempo real.
 */
export function CadastrarProdutoModal({
  aberto,
  aoFechar,
  aoCadastrarSucesso,
}: CadastrarProdutoModalProps) {
  const idBase = useId();
  const idFormulario = `${idBase}-form-produto`;

  const [categorias, setCategorias] = useState<CategoriaResponseDTO[]>([]);
  const [carregandoCategorias, setCarregandoCategorias] = useState(true);
  const [campos, setCampos] = useState<CamposProduto>(CAMPOS_INICIAIS);

  const [salvando, setSalvando] = useState(false);
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [errosCampos, setErrosCampos] = useState<Record<string, string>>({});

  function atualizarCampo(campo: keyof CamposProduto, valor: string): void {
    setCampos((anterior) => ({ ...anterior, [campo]: valor }));
    setErrosCampos((anterior) => limparErroCampo(anterior, campo));
  }

  useEffect(() => {
    if (!aberto) {
      return;
    }

    let cancelado = false;

    async function carregarCategorias(): Promise<void> {
      setCarregandoCategorias(true);
      try {
        const lista = await listarCategoriasAtivas();
        if (!cancelado) {
          setCategorias(lista);
        }
      } catch {
        if (!cancelado) {
          setCategorias([]);
        }
      } finally {
        if (!cancelado) {
          setCarregandoCategorias(false);
        }
      }
    }

    void carregarCategorias();

    return () => {
      cancelado = true;
    };
  }, [aberto]);

  const custoNumerico = Number.parseFloat(campos.precoCusto);
  const margemNumerica = Number.parseFloat(campos.margemLucro);
  const precoVendaIdeal =
    Number.isFinite(custoNumerico) &&
    custoNumerico >= 0 &&
    Number.isFinite(margemNumerica) &&
    margemNumerica >= 0
      ? custoNumerico * (1 + margemNumerica / 100)
      : 0;

  async function lidarComEnvio(evento: FormEvent<HTMLFormElement>): Promise<void> {
    evento.preventDefault();
    if (salvando) {
      return;
    }

    setErroGeral(null);
    setErrosCampos({});

    const errosValidacao: Record<string, string> = {};
    const nomeLimpo = campos.nome.trim();
    const descricaoLimpa = campos.descricao.trim();

    if (nomeLimpo.length < 2 || nomeLimpo.length > 120) {
      errosValidacao.nome = 'O nome do produto deve ter entre 2 e 120 caracteres.';
    }

    if (descricaoLimpa.length > 255) {
      errosValidacao.descricao = 'A descrição deve ter no máximo 255 caracteres.';
    }

    const estoqueNumero = Number(campos.quantidadeEstoque);
    if (!Number.isInteger(estoqueNumero) || estoqueNumero < 0) {
      errosValidacao.quantidadeEstoque =
        'O estoque atual deve ser um número inteiro igual ou maior que zero.';
    }

    const precoVendaNumero = Number.parseFloat(campos.precoUnidade);
    if (!Number.isFinite(precoVendaNumero) || precoVendaNumero <= 0) {
      errosValidacao.precoUnidade = 'O preço de venda deve ser maior que zero.';
    }

    const precoCustoNumero = Number.parseFloat(campos.precoCusto);
    if (!Number.isFinite(precoCustoNumero) || precoCustoNumero < 0) {
      errosValidacao.precoCusto = 'O preço de custo deve ser igual ou maior que zero.';
    }

    if (Object.keys(errosValidacao).length > 0) {
      setErrosCampos(errosValidacao);
      return;
    }

    setSalvando(true);

    try {
      const produtoCriado = await cadastrarProduto({
        nome: nomeLimpo,
        descricao: descricaoLimpa || null,
        precoUnidade: Number(precoVendaNumero.toFixed(2)),
        precoCusto: Number(precoCustoNumero.toFixed(2)),
        quantidadeEstoque: estoqueNumero,
        ativo: true,
        categoriaId: campos.categoriaId ? Number(campos.categoriaId) : null,
      });

      aoCadastrarSucesso(produtoCriado);
      aoFechar();
    } catch (erro: unknown) {
      setErrosCampos(mapearErrosCamposApi(erro));
      setErroGeral(
        extrairMensagemErroApi(
          erro,
          'Não foi possível cadastrar o produto. Verifique os dados informados.'
        )
      );
    } finally {
      setSalvando(false);
    }
  }

  const rodapeModal = (
    <>
      <button
        type="button"
        className="sgcr-btn-neutral"
        onClick={aoFechar}
        disabled={salvando}
      >
        Cancelar
      </button>
      <button
        type="submit"
        form={idFormulario}
        className="sgcr-btn-primary"
        disabled={salvando}
      >
        {salvando ? 'Salvando...' : 'Salvar'}
      </button>
    </>
  );

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      bloqueado={salvando}
      tamanho="xl"
      titulo="Cadastrar Novo Produto"
      icone="fa-solid fa-box"
      varianteIcone="primario"
      rodape={rodapeModal}
    >
      <AlertaErro mensagem={erroGeral} />

      <form
        id={idFormulario}
        className="dash-produto-grid"
        onSubmit={lidarComEnvio}
        noValidate
      >
        <div className="sgcr-formulario">
          <div className="sgcr-campo">
            <label htmlFor={`${idBase}-nome`} className="sgcr-label">
              Nome do produto
            </label>
            <input
              id={`${idBase}-nome`}
              type="text"
              className={`sgcr-input dash-input-pill${
                errosCampos.nome ? ' sgcr-input--invalido' : ''
              }`}
              placeholder="Ex: Tênis Adidas Runfalcon 3"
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
            <div className="dash-linha-entre">
              <label htmlFor={`${idBase}-descricao`} className="sgcr-label">
                Descrição
              </label>
              <span className="dash-linha-subtitulo">Opcional</span>
            </div>
            <textarea
              id={`${idBase}-descricao`}
              rows={3}
              className={`sgcr-input dash-textarea-suave${
                errosCampos.descricao ? ' sgcr-input--invalido' : ''
              }`}
              placeholder="Detalhes do produto, tamanho, cor ou observações..."
              value={campos.descricao}
              onChange={(e) => atualizarCampo('descricao', e.target.value)}
              maxLength={255}
              disabled={salvando}
            />
            {errosCampos.descricao && (
              <span className="dash-erro-campo">{errosCampos.descricao}</span>
            )}
          </div>

          <div className="dash-grid-dupla">
            <div className="sgcr-campo">
              <label htmlFor={`${idBase}-estoque`} className="sgcr-label">
                Estoque atual
              </label>
              <input
                id={`${idBase}-estoque`}
                type="number"
                min={0}
                step={1}
                className={`sgcr-input dash-input-pill dash-texto-tabular${
                  errosCampos.quantidadeEstoque ? ' sgcr-input--invalido' : ''
                }`}
                value={campos.quantidadeEstoque}
                onChange={(e) => atualizarCampo('quantidadeEstoque', e.target.value)}
                required
                disabled={salvando}
              />
              {errosCampos.quantidadeEstoque && (
                <span className="dash-erro-campo">{errosCampos.quantidadeEstoque}</span>
              )}
            </div>

            <div className="sgcr-campo">
              <label htmlFor={`${idBase}-categoria`} className="sgcr-label">
                Categoria
              </label>
              <select
                id={`${idBase}-categoria`}
                className="sgcr-input dash-input-pill"
                value={campos.categoriaId}
                onChange={(e) => atualizarCampo('categoriaId', e.target.value)}
                disabled={carregandoCategorias || salvando}
              >
                <option value="">Sem categoria</option>
                {categorias.map((categoria) => (
                  <option key={categoria.id} value={String(categoria.id)}>
                    {categoria.nome}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="sgcr-campo">
            <label htmlFor={`${idBase}-preco-venda`} className="sgcr-label">
              Preço de Venda
            </label>
            <div className="dash-input-prefixo-wrapper">
              <span className="dash-input-afixo">R$</span>
              <input
                id={`${idBase}-preco-venda`}
                type="number"
                min="0.01"
                step="0.01"
                className={`sgcr-input dash-input-pill dash-input-com-prefixo dash-texto-tabular${
                  errosCampos.precoUnidade ? ' sgcr-input--invalido' : ''
                }`}
                placeholder="0,00"
                value={campos.precoUnidade}
                onChange={(e) => atualizarCampo('precoUnidade', e.target.value)}
                required
                disabled={salvando}
              />
            </div>
            {errosCampos.precoUnidade && (
              <span className="dash-erro-campo">{errosCampos.precoUnidade}</span>
            )}
          </div>
        </div>

        <aside className="dash-calculadora-card" aria-label="Calculadora de Lucro">
          <div className="dash-calculadora-header">
            <div className="dash-calculadora-icone" aria-hidden="true">
              <i className="fa-solid fa-calculator" />
            </div>
            <div>
              <h3 className="dash-linha-titulo">Calculadora de Lucro</h3>
              <p className="dash-linha-subtitulo">
                Informe o custo e a margem desejada para calcular o preço ideal.
              </p>
            </div>
          </div>

          <div className="sgcr-formulario">
            <div className="sgcr-campo">
              <label htmlFor={`${idBase}-preco-custo`} className="sgcr-label">
                Preço de Custo
              </label>
              <div className="dash-input-prefixo-wrapper">
                <span className="dash-input-afixo">R$</span>
                <input
                  id={`${idBase}-preco-custo`}
                  type="number"
                  min="0"
                  step="0.01"
                  className={`sgcr-input dash-input-branco dash-input-com-prefixo dash-texto-tabular${
                    errosCampos.precoCusto ? ' sgcr-input--invalido' : ''
                  }`}
                  placeholder="0,00"
                  value={campos.precoCusto}
                  onChange={(e) => atualizarCampo('precoCusto', e.target.value)}
                  required
                  disabled={salvando}
                />
              </div>
              {errosCampos.precoCusto && (
                <span className="dash-erro-campo">{errosCampos.precoCusto}</span>
              )}
            </div>

            <div className="sgcr-campo">
              <label htmlFor={`${idBase}-margem`} className="sgcr-label">
                Margem de Lucro (%)
              </label>
              <div className="dash-input-prefixo-wrapper">
                <input
                  id={`${idBase}-margem`}
                  type="number"
                  min="0"
                  step="0.1"
                  className="sgcr-input dash-input-branco dash-input-com-sufixo dash-texto-tabular"
                  value={campos.margemLucro}
                  onChange={(e) => atualizarCampo('margemLucro', e.target.value)}
                  disabled={salvando}
                />
                <span className="dash-input-afixo dash-input-afixo--direita">%</span>
              </div>
            </div>

            <div className="sgcr-campo">
              <span className="sgcr-label">Preço de Venda Ideal</span>
              <div className="dash-preco-ideal dash-texto-tabular">
                {formatarMoedaBRL(precoVendaIdeal)}
              </div>
              <button
                type="button"
                className="dash-btn-aplicar-preco"
                onClick={() => atualizarCampo('precoUnidade', precoVendaIdeal.toFixed(2))}
                disabled={salvando || precoVendaIdeal <= 0}
              >
                <i className="fa-solid fa-wand-magic-sparkles" aria-hidden="true" />
                <span>Aplicar ao Preço de Venda</span>
              </button>
            </div>
          </div>
        </aside>
      </form>
    </Modal>
  );
}
