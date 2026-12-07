import { Link } from 'react-router-dom';
import Header from '../components/Header.tsx';

export interface PlaceholderPageProps {
  title: string;
  description?: string;
  stageLabel?: string;
}

function PlaceholderPage({
  title,
  description = 'Módulo em preparação.',
  stageLabel = 'Próxima etapa',
}: PlaceholderPageProps) {
  return (
    <>
      <Header title={title} subtitle={description} />

      <section className="sgcr-card">
        {stageLabel && (
          <span className="badge text-bg-secondary mb-3">{stageLabel}</span>
        )}
        <p className="mb-3">
          A estrutura base desta rota já está ativa no Layout Shell do SGCR Web.
          O conteúdo funcional será conectado na etapa planejada ({stageLabel}).
        </p>
        <Link
          to="/auth/login"
          className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-2"
        >
          <i className="fa-solid fa-right-to-bracket" aria-hidden="true" />
          <span>Ir para Login</span>
        </Link>
      </section>
    </>
  );
}

export default PlaceholderPage;
