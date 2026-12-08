/**
 * Contrato de resposta de categoria retornado pelo backsgcrweb.
 */
export interface CategoriaResponseDTO {
  id: number;
  nome: string;
  descricao: string | null;
  ativo: boolean;
}
