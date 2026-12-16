/**
 * Contrato genérico de resposta paginada do Spring Data (Page<T>).
 */
export interface PaginaResponseDTO<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
  empty?: boolean;
}
