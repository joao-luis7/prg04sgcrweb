import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

function Header({
  title,
  subtitle,
  badgeText,
  backTo,
  backLabel,
  logoSrc,
  className,
}) {
  return (
    <header className={className}>
      {backTo && (
        <div className="mb-2">
          <Link to={backTo} className="btn btn-outline-secondary btn-sm">
            &larr; {backLabel}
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
            style={{ width: '32px', height: '32px', objectFit: 'contain' }}
          />
        )}
        <h1 className="display-6 fw-bold text-dark mb-2 text-start">{title}</h1>
      </div>

      {subtitle && (
        <p className="lead text-secondary text-start mb-0">{subtitle}</p>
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
  className: PropTypes.string,
};

Header.defaultProps = {
  subtitle: '',
  badgeText: '',
  backTo: '',
  backLabel: 'Voltar para a Página Inicial',
  logoSrc: '',
  className: 'mb-4',
};

export default Header;
