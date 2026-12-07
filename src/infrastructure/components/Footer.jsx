import PropTypes from 'prop-types';

function Footer({ author, year, className }) {
  return (
    <footer className={`app-footer ${className}`.trim()}>
      <p className="mb-0">
        SGCR Web — Criado por {author}
        {year ? ` — ${year}` : ''}
      </p>
    </footer>
  );
}

Footer.propTypes = {
  author: PropTypes.string,
  year: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  className: PropTypes.string,
};

Footer.defaultProps = {
  author: 'João Luis',
  year: null,
  className: '',
};

export default Footer;
