import PropTypes from 'prop-types';

function FeatureCard({ title, description, colClassName, children }) {
  return (
    <div className={colClassName}>
      <div
        className="card h-100 shadow-sm border-0 rounded-4"
        style={{ backgroundColor: '#E6E6E6' }}
      >
        <div className="card-body p-4 d-flex flex-column">
          <h2 className="h5 fw-bold text-dark mt-0 border-0 pb-0">{title}</h2>
          <p className="card-text text-muted flex-grow-1">{description}</p>
          {children}
        </div>
      </div>
    </div>
  );
}

FeatureCard.propTypes = {
  title: PropTypes.string.isRequired,
  description: PropTypes.string.isRequired,
  colClassName: PropTypes.string,
  children: PropTypes.node,
};

FeatureCard.defaultProps = {
  colClassName: 'col-12 col-md-6 col-xl-4',
  children: null,
};

export default FeatureCard;
