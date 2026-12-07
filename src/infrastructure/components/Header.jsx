import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

function Header({
  title,
  subtitle,
  badgeText,
  backTo,
  backLabel,
  logoSrc,
  actions,
  className,
}) {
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

Header.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  badgeText: PropTypes.string,
  backTo: PropTypes.string,
  backLabel: PropTypes.string,
  logoSrc: PropTypes.string,
  actions: PropTypes.node,
  className: PropTypes.string,
};

Header.defaultProps = {
  subtitle: '',
  badgeText: '',
  backTo: '',
  backLabel: 'Voltar para o Dashboard',
  logoSrc: '',
  actions: null,
  className: '',
};

export default Header;
