import { useEffect, useId, useState } from 'react';
import type { FormEvent } from 'react';
import { AlertaErro } from '../../infrastructure/components/AlertaErro.tsx';
import { Modal } from '../../infrastructure/components/Modal.tsx';
import {
  extrairMensagemErroApi,
  limparErroCampo,
  mapearErrosCamposApi,
} from '../../infrastructure/utils/formatadores.ts';
import '../assets/css/categoria.css';
import {
  atualizarCategoria,
  cadastrarCategoria,
  validarEMontarCategoriaRequest,
} from '../services/categoria-service.ts';
import type {
  CamposFormularioCategoria,
  CategoriaResponseDTO,
} from '../types/categoria-types.ts';

export interface CategoriaFormModalProps {
  aberto: boolean;
  categoriaParaEdicao?: CategoriaResponseDTO | null;
  aoFechar: () => void;
  aoSalvarSucesso: (categoria: CategoriaResponseDTO, modoEdicao: boolean) => void;
}

function criarCamposIniciais(
  categoria?: CategoriaResponseDTO | null
): CamposFormularioCategoria {
  if (!categoria) {
    return {
      nome: '',
      descricao: '',
      ativo: 'true',
    };
  }

  return {
    nome: categoria.nome,
    descricao: categoria.descricao ?? '',
    ativo: categoria.ativo ? 'true' : 'false',
  };
}

/**
 * Modal unificado de cadastro e edição de categoria no padrão Prazo Pay.
 */
export function CategoriaFormModal({
  aberto,
  categoriaParaEdicao = null,
  aoFechar,
  aoSalvarSucesso,
}: CategoriaFormModalProps) {
  const idBase = useId();
  const idFormulario = `${idBase}-form-categoria`;
  const modoEdicao = Boolean(categoriaParaEdicao);

  const [campos, setCampos] = useState<CamposFormularioCategoria>(() =>
    criarCamposIniciais(categoriaParaEdicao)
  );
  const [salvando, setSalvando] = useState(false);
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [errosCampos, setErrosCampos] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!aberto) {
      return;
    }

    setCampos(criarCamposIniciais(categoriaParaEdicao));
    setErroGeral(null);
    setErrosCampos({});
  }, [aberto, categoriaParaEdicao]);

  function atualizarCampo(
    campo: keyof CamposFormularioCategoria,
    valor: string
  ): void {
    setCampos((anterior) => ({
      ...anterior,
      [campo]: campo === 'ativo' ? (valor === 'false' ? 'false' : 'true') : valor,
    }));
    setErrosCampos((anterior) => limparErroCampo(anterior, campo));
  }

  async function lidarComEnvio(evento: FormEvent<HTMLFormElement>): Promise<void> {
    evento.preventDefault();
    if (salvando) {
      return;
    }

    setErroGeral(null);
    setErrosCampos({});

    const validacao = validarEMontarCategoriaRequest(campos);
    if (!validacao.valido) {
      setErrosCampos(validacao.errosCampos);
      return;
    }

    setSalvando(true);

    try {
      const categoriaSalva = categoriaParaEdicao
        ? await atualizarCategoria(categoriaParaEdicao.id, validacao.payload)
        : await cadastrarCategoria(validacao.payload);

      aoSalvarSucesso(categoriaSalva, modoEdicao);
      aoFechar();
    } catch (erro: unknown) {
      setErrosCampos(mapearErrosCamposApi(erro));
      setErroGeral(
        extrairMensagemErroApi(
          erro,
          modoEdicao
            ? 'Não foi possível atualizar a categoria. Verifique os dados informados.'
            : 'Não foi possível cadastrar a categoria. Verifique os dados informados.'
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
      tamanho="md"
      titulo={modoEdicao ? 'Editar Categoria' : 'Cadastrar Nova Categoria'}
      icone={modoEdicao ? 'fa-solid fa-pen-to-square' : 'fa-solid fa-tags'}
      varianteIcone="primario"
      rodape={rodapeModal}
    >
      <AlertaErro mensagem={erroGeral} />

      <form
        id={idFormulario}
        className="sgcr-formulario"
        onSubmit={lidarComEnvio}
        noValidate
      >
        <div className="sgcr-campo">
          <label htmlFor={`${idBase}-nome`} className="sgcr-label">
            Nome da categoria
          </label>
          <input
            id={`${idBase}-nome`}
            type="text"
            className={`sgcr-input sgcr-input-pill${
              errosCampos.nome ? ' sgcr-input--invalido' : ''
            }`}
            placeholder="Ex: Calçados Esportivos"
            value={campos.nome}
            onChange={(evento) => atualizarCampo('nome', evento.target.value)}
            required
            minLength={2}
            maxLength={100}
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
            placeholder="Descreva os tipos de produtos incluídos nesta categoria..."
            value={campos.descricao}
            onChange={(evento) => atualizarCampo('descricao', evento.target.value)}
            maxLength={255}
            disabled={salvando}
          />
          {errosCampos.descricao && (
            <span className="sgcr-erro-campo">{errosCampos.descricao}</span>
          )}
        </div>

        <div className="sgcr-campo">
          <label htmlFor={`${idBase}-disponibilidade`} className="sgcr-label">
            Disponibilidade
          </label>
          <select
            id={`${idBase}-disponibilidade`}
            className="sgcr-input sgcr-input-pill"
            value={campos.ativo}
            onChange={(evento) => atualizarCampo('ativo', evento.target.value)}
            disabled={salvando}
          >
            <option value="true">Ativo</option>
            <option value="false">Inativo</option>
          </select>
        </div>
      </form>
    </Modal>
  );
}
