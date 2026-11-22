import PropTypes from 'prop-types';

function MediaSection({ title, description, children }) {
  return (
    <section className="secao-midia">
      <h2>{title}</h2>
      <p>{description}</p>
      {children}
    </section>
  );
}

MediaSection.propTypes = {
  title: PropTypes.string.isRequired,
  description: PropTypes.node.isRequired,
  children: PropTypes.node.isRequired,
};

MediaSection.defaultProps = {};

export default MediaSection;
