import PropTypes from 'prop-types';

function Footer({ author, year }) {
  return (
    <footer className="mt-auto border-top pt-3 text-center text-lg-start">
      <p className="text-muted small mb-0">
        Criado por {author} {year ? `— ${year}` : ''}
      </p>
    </footer>
  );
}

Footer.propTypes = {
  author: PropTypes.string,
  year: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
};

Footer.defaultProps = {
  author: 'João Luis',
  year: null,
};

export default Footer;
