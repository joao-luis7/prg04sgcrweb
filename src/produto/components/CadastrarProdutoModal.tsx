import { useEffect, useId, useState } from 'react';
import type { FormEvent } from 'react';
import { listarCategoriasAtivas } from '../../categoria/services/categoria-service.ts';
import type { CategoriaResponseDTO } from '../../categoria/types/categoria-types.ts';
import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import { Modal } from '../../infrastructure/components/Modal.tsx';
import {
  extrairMensagemErroApi,
  limparErroCampo,
  mapearErrosCamposApi,
} from '../../infrastructure/utils/formatadores.ts';
import '../assets/css/produto.css';
import {
  atualizarProduto,
  cadastrarProduto,
  calcularMargemInicialProduto,
  calcularPrecoVendaIdeal,
  validarEMontarProdutoRequest,
} from '../services/produto-service.ts';
import type {
  CamposFormularioProduto,
  ProdutoResponseDTO,
} from '../types/produto-types.ts';
import { CalculadoraLucroCard } from './CalculadoraLucroCard.tsx';

export interface CadastrarProdutoModalProps {
  aberto: boolean;
  aoFechar: () => void;
  aoCadastrarSucesso: (produto: ProdutoResponseDTO) => void;
  produtoParaEdicao?: ProdutoResponseDTO | null;
  aoAtualizarSucesso?: (produto: ProdutoResponseDTO) => void;
}

function criarCamposIniciais(
  produto?: ProdutoResponseDTO | null
): CamposFormularioProduto {
  if (!produto) {
    return {
      nome: '',
      descricao: '',
      quantidadeEstoque: '0',
      categoriaId: '',
      precoUnidade: '',
      precoCusto: '',
      margemLucro: '40',
      ativo: 'true',
    };
  }

  return {
    nome: produto.nome,
    descricao: produto.descricao ?? '',
    quantidadeEstoque: String(produto.quantidadeEstoque),
    categoriaId: produto.categoriaId !== null ? String(produto.categoriaId) : '',
    precoUnidade: produto.precoUnidade.toFixed(2),
    precoCusto: produto.precoCusto.toFixed(2),
    margemLucro: calcularMargemInicialProduto(
      produto.precoCusto,
      produto.precoUnidade
    ),
    ativo: produto.ativo ? 'true' : 'false',
  };
}

/**
 * Modal de cadastro e edição de produto em 2 colunas com Calculadora de Lucro em tempo real.
 */
export function CadastrarProdutoModal({
  aberto,
  aoFechar,
  aoCadastrarSucesso,
  produtoParaEdicao = null,
  aoAtualizarSucesso,
}: CadastrarProdutoModalProps) {
  const idBase = useId();
  const idFormulario = `${idBase}-form-produto`;
  const modoEdicao = Boolean(produtoParaEdicao);

  const [categorias, setCategorias] = useState<CategoriaResponseDTO[]>([]);
  const [carregandoCategorias, setCarregandoCategorias] = useState(true);
  const [campos, setCampos] = useState<CamposFormularioProduto>(() =>
    criarCamposIniciais(produtoParaEdicao)
  );

  const [salvando, setSalvando] = useState(false);
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [errosCampos, setErrosCampos] = useState<Record<string, string>>({});

  function atualizarCampo(
    campo: keyof CamposFormularioProduto,
    valor: string
  ): void {
    setCampos((anterior) => ({
      ...anterior,
      [campo]: campo === 'ativo' ? (valor === 'false' ? 'false' : 'true') : valor,
    }));
    setErrosCampos((anterior) => limparErroCampo(anterior, campo));
  }

  useEffect(() => {
    if (!aberto) {
      return;
    }

    setCampos(criarCamposIniciais(produtoParaEdicao));
    setErroGeral(null);
    setErrosCampos({});
  }, [aberto, produtoParaEdicao]);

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

  const categoriaVinculadaInativa =
    produtoParaEdicao &&
    produtoParaEdicao.categoriaId !== null &&
    !categorias.some((categoria) => categoria.id === produtoParaEdicao.categoriaId)
      ? {
          id: produtoParaEdicao.categoriaId,
          nome:
            produtoParaEdicao.categoriaNome ??
            `Categoria #${produtoParaEdicao.categoriaId}`,
        }
      : null;

  const precoVendaIdeal = calcularPrecoVendaIdeal(
    campos.precoCusto,
    campos.margemLucro
  );

  async function lidarComEnvio(evento: FormEvent<HTMLFormElement>): Promise<void> {
    evento.preventDefault();
    if (salvando) {
      return;
    }

    setErroGeral(null);
    setErrosCampos({});

    const validacao = validarEMontarProdutoRequest(campos);
    if (!validacao.valido) {
      setErrosCampos(validacao.errosCampos);
      return;
    }

    setSalvando(true);

    try {
      if (produtoParaEdicao) {
        const produtoAtualizado = await atualizarProduto(
          produtoParaEdicao.id,
          validacao.payload
        );
        if (aoAtualizarSucesso) {
          aoAtualizarSucesso(produtoAtualizado);
        } else {
          aoCadastrarSucesso(produtoAtualizado);
        }
      } else {
        const produtoCriado = await cadastrarProduto(validacao.payload);
        aoCadastrarSucesso(produtoCriado);
      }
      aoFechar();
    } catch (erro: unknown) {
      setErrosCampos(mapearErrosCamposApi(erro));
      setErroGeral(
        extrairMensagemErroApi(
          erro,
          modoEdicao
            ? 'Não foi possível atualizar o produto. Verifique os dados informados.'
            : 'Não foi possível cadastrar o produto. Verifique os dados informados.'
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
        {salvando
          ? modoEdicao
            ? 'Atualizando...'
            : 'Salvando...'
          : modoEdicao
            ? 'Atualizar'
            : 'Salvar'}
      </button>
    </>
  );

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      bloqueado={salvando}
      tamanho="xl"
      titulo={modoEdicao ? 'Editar Produto' : 'Cadastrar Novo Produto'}
      icone={modoEdicao ? 'fa-solid fa-pen-to-square' : 'fa-solid fa-box'}
      varianteIcone="primario"
      rodape={rodapeModal}
    >
      <AlertaErro mensagem={erroGeral} />

      <form
        id={idFormulario}
        className="produto-modal-grid"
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
              className={`sgcr-input sgcr-input-pill${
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
            {errosCampos.nome && (
              <span className="sgcr-erro-campo">{errosCampos.nome}</span>
            )}
          </div>

          <div className="sgcr-campo">
            <div className="sgcr-linha-entre">
              <label htmlFor={`${idBase}-descricao`} className="sgcr-label">
                Descrição
              </label>
              <span className="sgcr-linha-subtitulo">Opcional</span>
            </div>
            <textarea
              id={`${idBase}-descricao`}
              rows={3}
              className={`sgcr-input sgcr-textarea-suave${
                errosCampos.descricao ? ' sgcr-input--invalido' : ''
              }`}
              placeholder="Detalhes do produto, tamanho, cor ou observações..."
              value={campos.descricao}
              onChange={(e) => atualizarCampo('descricao', e.target.value)}
              maxLength={255}
              disabled={salvando}
            />
            {errosCampos.descricao && (
              <span className="sgcr-erro-campo">{errosCampos.descricao}</span>
            )}
          </div>

          <div className="sgcr-grid-dupla">
            <div className="sgcr-campo">
              <label htmlFor={`${idBase}-estoque`} className="sgcr-label">
                Estoque atual
              </label>
              <input
                id={`${idBase}-estoque`}
                type="number"
                min={0}
                step={1}
                className={`sgcr-input sgcr-input-pill sgcr-texto-tabular${
                  errosCampos.quantidadeEstoque ? ' sgcr-input--invalido' : ''
                }`}
                value={campos.quantidadeEstoque}
                onChange={(e) =>
                  atualizarCampo('quantidadeEstoque', e.target.value)
                }
                required
                disabled={salvando}
              />
              {errosCampos.quantidadeEstoque && (
                <span className="sgcr-erro-campo">
                  {errosCampos.quantidadeEstoque}
                </span>
              )}
            </div>

            <div className="sgcr-campo">
              <label htmlFor={`${idBase}-categoria`} className="sgcr-label">
                Categoria
              </label>
              <select
                id={`${idBase}-categoria`}
                className="sgcr-input sgcr-input-pill"
                value={campos.categoriaId}
                onChange={(e) => atualizarCampo('categoriaId', e.target.value)}
                disabled={carregandoCategorias || salvando}
              >
                <option value="">Sem categoria</option>
                {categoriaVinculadaInativa && (
                  <option value={String(categoriaVinculadaInativa.id)}>
                    {categoriaVinculadaInativa.nome} (Inativa)
                  </option>
                )}
                {categorias.map((categoria) => (
                  <option key={categoria.id} value={String(categoria.id)}>
                    {categoria.nome}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className={modoEdicao ? 'sgcr-grid-dupla' : undefined}>
            <div className="sgcr-campo">
              <label htmlFor={`${idBase}-preco-venda`} className="sgcr-label">
                Preço de Venda
              </label>
              <div className="produto-input-afixo-wrapper">
                <span className="produto-input-afixo">R$</span>
                <input
                  id={`${idBase}-preco-venda`}
                  type="number"
                  min="0.01"
                  step="0.01"
                  className={`sgcr-input sgcr-input-pill produto-input-com-prefixo sgcr-texto-tabular${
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
                <span className="sgcr-erro-campo">{errosCampos.precoUnidade}</span>
              )}
            </div>

            {modoEdicao && (
              <div className="sgcr-campo">
                <label
                  htmlFor={`${idBase}-disponibilidade`}
                  className="sgcr-label"
                >
                  Disponibilidade
                </label>
                <select
                  id={`${idBase}-disponibilidade`}
                  className="sgcr-input sgcr-input-pill"
                  value={campos.ativo ?? 'true'}
                  onChange={(e) => atualizarCampo('ativo', e.target.value)}
                  disabled={salvando}
                >
                  <option value="true">Ativo</option>
                  <option value="false">Inativo</option>
                </select>
              </div>
            )}
          </div>
        </div>

        <CalculadoraLucroCard
          idBase={idBase}
          precoCusto={campos.precoCusto}
          margemLucro={campos.margemLucro}
          precoVendaIdeal={precoVendaIdeal}
          erroPrecoCusto={errosCampos.precoCusto}
          desabilitado={salvando}
          aoMudarPrecoCusto={(valor) => atualizarCampo('precoCusto', valor)}
          aoMudarMargemLucro={(valor) => atualizarCampo('margemLucro', valor)}
          aoAplicarPrecoIdeal={() =>
            atualizarCampo('precoUnidade', precoVendaIdeal.toFixed(2))
          }
        />
      </form>
    </Modal>
  );
}
