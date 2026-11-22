import PropTypes from 'prop-types';

function ColorSwatch({ name, hex, role, isHighlight, hasBorder }) {
  return (
    <div
      className="swatch"
      style={
        isHighlight
          ? { borderColor: '#2E7D32', boxShadow: '0 4px 12px rgba(46, 125, 50, 0.25)' }
          : undefined
      }
    >
      <div
        className="swatch-block"
        style={{
          backgroundColor: hex,
          borderBottom: hasBorder ? '1px solid #D0D0D0' : undefined,
        }}
      />
      <div className="swatch-info">
        <div className="swatch-name">{name}</div>
        <div className="swatch-hex">{hex}</div>
        <div className="swatch-role">{role}</div>
      </div>
    </div>
  );
}

ColorSwatch.propTypes = {
  name: PropTypes.string.isRequired,
  hex: PropTypes.string.isRequired,
  role: PropTypes.string.isRequired,
  isHighlight: PropTypes.bool,
  hasBorder: PropTypes.bool,
};

ColorSwatch.defaultProps = {
  isHighlight: false,
  hasBorder: false,
};

export default ColorSwatch;
