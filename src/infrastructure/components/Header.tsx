import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export interface HeaderProps {
  title: string;
  subtitle?: string;
  badgeText?: string;
  backTo?: string;
  backLabel?: string;
  logoSrc?: string;
  actions?: ReactNode;
  className?: string;
}

function Header({
  title,
  subtitle = '',
  badgeText = '',
  backTo = '',
  backLabel = 'Voltar para o Dashboard',
  logoSrc = '',
  actions = null,
  className = '',
}: HeaderProps) {
  return (
    <header className={`app-header ${className}`.trim()}>
      <div>
        {backTo && (
          <div className="mb-2">
            <Link
              to={backTo}
              className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-2"
            >
              <i className="fa-solid fa-arrow-left" aria-hidden="true" />
              <span>{backLabel}</span>
            </Link>
          </div>
        )}

        {badgeText && (
          <span className="badge bg-secondary mb-2">{badgeText}</span>
        )}

        <div className="d-flex align-items-center gap-2">
          {logoSrc && (
            <img
              src={logoSrc}
              alt={title}
              width={32}
              height={32}
              style={{ objectFit: 'contain' }}
            />
          )}
          <h1 className="sgcr-headline-lg mb-1">{title}</h1>
        </div>

        {subtitle && (
          <p className="sgcr-subtitle mb-0">{subtitle}</p>
        )}
      </div>

      {actions && (
        <div className="app-header-actions">{actions}</div>
      )}
    </header>
  );
}

export default Header;
